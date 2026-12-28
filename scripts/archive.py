"""Archive unmodified dictionary videos to a non-latest GitHub release."""
import hashlib, json, subprocess, sys, time, zipfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

TAG = 'video-library-v1'
def read(path):
    return json.loads(Path(path).read_text())

def catalog(lang):
    if lang == 'asl':
        media = read('app/media.json')
        for i, label, _, path in read('public/signbank.json'):
            if str(i) not in media:
                yield (f'asl/{i}.mp4', label, 'https://aslsignbank.com/dictionary/protected_media/glossvideo/ASL/'+path,
                       f'https://aslsignbank.com/dictionary/gloss/{i}.html')
    elif lang == 'lsf':
        for i, path, label, *_ in read('app/lsf-streams.json'):
            yield (f'lsf/{i}.webm', label, 'https://upload.wikimedia.org/wikipedia/commons/'+path,
                   f'https://commons.wikimedia.org/wiki/Special:Redirect/page/{i}')
    elif lang == 'auslan':
        for i, (path, label, *_) in enumerate(read('app/auslan-streams.json')):
            url = 'https://object-store.rc.nectar.org.au/v1/AUTH_92e2f9b70316412697cddc6f3ac0ee4e/staticauslanorgau/'+path
            yield (f'auslan/{400000+i}.mp4', label, url, url)

def get(row):
    import requests
    name, _, url, _ = row
    for attempt in range(3):
        try:
            time.sleep(.45)
            r = requests.get(url, timeout=(8,30), headers={'User-Agent':'SignBridge/1.0 (https://github.com/thealanlu/signbridge)'})
            if r.status_code == 429:
                time.sleep(min(120, int(r.headers.get('Retry-After','30'))))
            r.raise_for_status()
            b = r.content
            if len(b)<512 or (b[:4]!=bytes.fromhex('1a45dfa3') if name.endswith('.webm') else b[4:8]!=b'ftyp' or b'moov' not in b or b'mdat' not in b):
                raise ValueError('unexpected file format')
            return b, None
        except Exception as exc:
            error = str(exc)[:220]
            if '404 Client' in error or '403 Client' in error:
                break
            time.sleep(2**attempt)
    return None, error

def upload(path):
    for i in range(4):
        if subprocess.call(['gh','release','upload',TAG,str(path),'--clobber']) == 0:
            return
        time.sleep(5*(i+1))
    raise RuntimeError(path)

def main(lang):
    rows = list(catalog(lang))
    assert len(rows)=={'lsf':218,'asl':3249,'auslan':4717}[lang]
    results = []
    for start in range(0,len(rows),400):
        path = Path(f'{lang}-{start//400+1:02}.zip')
        batch = rows[start:start+400]
        entries = []
        with zipfile.ZipFile(path,'w') as z, ThreadPoolExecutor(2 if lang=='lsf' else 4) as pool:
            z.write('SOURCES.md')
            for row,(data,error) in zip(batch,pool.map(get,batch)):
                name,label,url,source = row
                entry = dict(file=name,label=label,url=url,source=source,error=error)
                if data:
                    z.writestr(name,data)
                    entry.update(sha256=hashlib.sha256(data).hexdigest(),size=len(data))
                entries.append(entry)
                if len(entries)%50==0:
                    print(lang,start+len(entries),'batch misses',sum(bool(e['error']) for e in entries))
                if len(entries)==20 and all(e['error'] for e in entries):
                    print(entries[0])
                    raise RuntimeError('host unavailable')
            z.writestr('manifest.json',json.dumps(entries,ensure_ascii=False,indent=2))
        with zipfile.ZipFile(path) as z:
            assert z.testzip() is None
        with path.open('rb') as f:
            digest=hashlib.file_digest(f,'sha256').hexdigest()
        upload(path)
        results.append(dict(archive=path.name,sha256=digest,bytes=path.stat().st_size,
                            count=sum(not e['error'] for e in entries),missing=[e for e in entries if e['error']]))
        print(path,results[-1]['count'],digest)
        path.unlink()
        report=Path(lang+'-inventory.json')
        report.write_text(json.dumps(results,indent=2,ensure_ascii=False))
        upload(report)

if __name__=='__main__':
    main(sys.argv[1])
