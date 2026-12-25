"""Rebuild CSL media from the public Figshare v3 Pics/Participant_02.zip and gloss.csv.
Usage: python3 scripts/import-csl.py PARTICIPANT_ZIP GLOSS_CSV [FFMPEG]
See SOURCES.md for attribution, provenance and timing.
"""
import csv
from concurrent.futures import ThreadPoolExecutor
import hashlib
import json
from pathlib import Path
import re
import subprocess
import sys
import zipfile

archive, labels = map(Path, sys.argv[1:3])
ffmpeg = sys.argv[3] if len(sys.argv)>3 else 'ffmpeg'
def checksum(path):
    digest = hashlib.md5()
    with path.open('rb') as f:
        for chunk in iter(lambda: f.read(1024*1024), b''):
            digest.update(chunk)
    return digest.hexdigest()
if checksum(archive) != '9a003294e1ecb77232b1dc5599150c88':
    raise ValueError('Expected the original Pics/Participant_02.zip (Figshare file 53410649)')
if checksum(labels) != 'b62074e38ad79a2574c9fede9f0cb54d':
    raise ValueError('Expected gloss.csv (Figshare file 53281958)')
rows = list(csv.reader(labels.read_text(encoding='utf-8-sig').splitlines()))[1:]
assert len(rows) == 6707 and all(row[0] == f'{i:04d}' and len(row)==3 for i,row in enumerate(rows))
dest = Path(sys.argv[4] if len(sys.argv)>4 else 'public/csl')
dest.mkdir(exist_ok=True)
with zipfile.ZipFile(archive) as source:
    frames = {code:[] for code,_,_ in rows}
    for path in source.namelist():
        match = re.fullmatch(r'Participant_02/front/([0-9]{4})/[0-9]{5}\.jpg',path)
        if match:
            frames[match[1]].append(path)
    print('Front views',sum(bool(f) for f in frames.values()),'Frame counts',min(map(len,frames.values())),max(map(len,frames.values())),flush=True)
    def encode(batch):
        # Skip blocks only when every expected output has its entire frame count.
        if len(sys.argv)>5 and sys.argv[5]=='resume':
            def finished(code):
                file=dest/(code+'.mp4')
                if not file.exists():
                    return False
                buf=file.read_bytes()
                i=buf.find(b'stsz')
                k=buf.find(b'mdat')
                return i>0 and k>0 and int.from_bytes(buf[i+12:i+16],'big')==len(frames[code]) and int.from_bytes(buf[k-4:k],'big')+k-4==len(buf)
            if all(finished(code) for code,_,_ in batch):
                return [[zh,en,len(frames[code])] for code,zh,en in batch]
        data = bytearray()
        counts = []
        records = []
        for code,zh,en in batch:
            paths = sorted(frames[code])
            assert paths and [int(Path(f).stem) for f in paths] == list(range(1,len(paths)+1)),code
            for path in paths:
                data.extend(source.read(path))
            counts.append(len(paths))
            records.append([zh,en,len(paths)])
        # Each segment starts at the first original frame for that sign.
        cuts = ','.join(str(sum(counts[:i])) for i in range(1,len(counts)))
        keys = ','.join(str(int(n)/5) for n in cuts.split(','))
        subprocess.run([ffmpeg,'-nostdin','-filter_threads','1','-filter_complex_threads','1','-v','error','-y','-threads','1','-f','image2pipe',
            '-framerate','5','-vcodec','mjpeg','-i','pipe:0','-an','-c:v','libx264',
            '-threads','1','-pix_fmt','yuvj420p','-preset','fast','-crf','24',
            '-force_key_frames',keys,'-bf','0','-f','segment','-segment_frames',cuts,
            '-segment_start_number',str(int(batch[0][0])),'-reset_timestamps','1',
            '-segment_format_options','movflags=+faststart',str(dest/'%04d.mp4')],input=data,check=True)
        return records
    with ThreadPoolExecutor(max_workers=1) as pool:
        records = [row for group in pool.map(encode,[rows[i:i+100] for i in range(0,len(rows),100)]) for row in group]
Path('app/csl-data.json').write_text('[\n'+',\n'.join(json.dumps(r,ensure_ascii=False) for r in records)+'\n]\n',encoding='utf-8')
