"""Build link indexes from saved DW-DGS index-de.html and KSL signList.do pages.
Usage: python3 scripts/index-dictionaries.py index-de.html pages
Save the Korean pages as CTE1, CTE2, ... and SPE1, SPE2, ... (one-based).
No media or derived video paths are included.
"""
import html
import json
from pathlib import Path
import re
import sys

def clean(value):
    text = re.sub('<[^>]+>', '', value)
    return ' '.join(html.unescape(text).split())

def german(path):
    rows = {}
    for row in path.read_text().split('</tr>'):
        if 'micongrid' not in row:
            continue
        cell = re.search(r'<td[^>]* id="(\d+)">(.*?)</td>', row, re.S)
        if not cell:
            continue
        label = clean(cell[2])
        for ref in re.findall(r'bag(\d+\.html#(?:reading\d+|compounds))"', row):
            if label:
                rows[label, ref] = [label, ref]
    return sorted(rows.values(), key=lambda r:r[0].casefold())

def korean(folder):
    rows = {}
    for category in ['CTE','SPE']:
        pages = sorted(folder.glob(category+'*'), key=lambda p:int(p.name[3:]))
        assert pages, category
        for expected, page in enumerate(pages, 1):
            content = page.read_text()
            number = int(page.name[3:])
            assert number == expected, page
            assert f'name="pageIndex" type="hidden" value="{number}"' in content, page
            assert f'name="top_category" type="hidden" value="{category}"' in content, page
            items = re.findall(r"""<span class="tit">\s*<a href="javascript:fnSearchContentsView\('(\d+)', '\d+'\);">(.*?)</a>""",content,re.S)
            total = int(re.search(r'class="t_orange">([\d,]+)</span>건',content)[1].replace(',',''))
            assert len(items) == min(10,total-10*(number-1)),page
            for ref,name in items:
                label = clean(name)
                assert label and (category,ref) not in rows, (page,ref)
                rows[category,ref] = [label,category+ref]
        assert sum(code==category for code,_ in rows)==total, category
        print(category,len(pages),total)
    return sorted(rows.values())

def write(lang,rows):
    dest = Path(__file__).resolve().parents[1]/'app'/(lang+'-index.json')
    dest.write_text('[\n'+',\n'.join(json.dumps(row,ensure_ascii=False) for row in rows)+'\n]\n')
    print(lang,len(rows),'references',len(set(r[0] for r in rows)),'labels',rows[:2])

write('dgs',german(Path(sys.argv[1])))
write('ksl',korean(Path(sys.argv[2])))
