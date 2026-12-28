"""Build dictionary links from downloaded public sitemaps and A-Z listings.

Usage: python3 scripts/index-links.py elix dic
Save Elix sitemap-lettre-a.xml through -z.xml as a through z. Save
SignBSL /dictionary/a as a, /dictionary/a/2 as a2, etc.
"""
from pathlib import Path
from urllib.parse import unquote
from string import ascii_lowercase
import json,re,sys,html

def indexes(elix,dic):
    french=set()
    british={}
    for letter in ascii_lowercase:
        xml=(elix/letter).read_text()
        words=re.findall(r'<loc>https://dico.elix-lsf.fr/dictionnaire/([^/<]+)</loc>',xml)
        assert words and '</urlset>' in xml,letter
        for word in words:
            label=unquote(html.unescape(word),errors='strict')
            if label.strip() and label not in ('.','..'):
                french.add(label)
        first=(dic/letter).read_text()
        last=max([1]+[int(n) for n in re.findall('/dictionary/'+letter+r'/(\d+)',first)])
        for n in range(1,last+1):
            page=first if n==1 else (dic/(letter+str(n))).read_text()
            links=re.findall(r'class="word-chip" href="/sign/([^"/]+)">([^<]+)</a>',page)
            assert links,(letter,n)
            for slug,label in links:
                british[slug]=html.unescape(label).strip()
    return {'lsf': sorted(french,key=str.casefold),'bsl': sorted(british.items(),key=lambda r:r[1].casefold())}

if __name__=='__main__':
    for lang,rows in indexes(*map(Path,sys.argv[1:])).items():
        dest=Path(__file__).resolve().parents[1]/'app'/(lang+'-links.json')
        dest.write_text('[\n'+',\n'.join(json.dumps(row,ensure_ascii=False) for row in rows)+'\n]\n')
        print(lang,len(rows))
