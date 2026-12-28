import test from 'node:test';
import assert from 'node:assert/strict';
import {translatePassage,labelOf} from '../app/translator';
import {findLinks,makeIndex,providerUrl} from '../app/externalIndex';
import french from '../app/lsf-links.json';
import british from '../app/bsl-links.json';
import {infer} from '../app/context';

test('directory paths are unique, searchable and restricted to dictionary hosts',()=>{
  for(const [lang,raw,host,term] of [
    ['bsl',british,'www.signbsl.com','battery'],
    ['lsf',french,'dico.elix-lsf.fr','bibliothèque']
  ] as const){
    const rows=makeIndex(raw);
    assert.ok(rows.length>(lang==='lsf'?60000:19000));
    assert.equal(new Set(rows.map(r=>r.path)).size,rows.length);
    for(const row of rows){
      const url=new URL(providerUrl(lang,row.path));
      assert.equal(url.host,host);
      assert.equal(url.protocol,'https:');
      assert.ok(url.pathname.startsWith(lang==='lsf'?'/dictionnaire/':'/sign/'));
    }
    assert.equal(findLinks(rows,term)[0].label.toLowerCase(),term);
    assert.ok(!findLinks(rows,'zzzxxxzzxx').length);
  }
  assert.equal(findLinks(makeIndex(french),'bibliotheque')[0].label,'bibliothèque');
});

test('time-first destination practice keeps meanings, direction and negation separate',()=>{
  for(const lang of ['asl','auslan','bsl','csl','lsf'] as const){
    const expected=translatePassage('I am going to school tomorrow','en',lang)[0];
    for(const [text,source] of [['Tomorrow I am going to school','en'],['Demain je vais à l’école','fr'],['明天我去学校','zh']] as const){
      const actual=translatePassage(text,source,lang)[0];
      assert.deepEqual(actual.entry?.ids,expected.entry?.ids);
      assert.match(actual.guidance??'',/Unreviewed practice/);
    }
    for(const text of ['Tomorrow I am going to school today','Tomorrow I am not going to school','Tomorrow I am going to school if it stops raining']){
      assert.doesNotMatch(translatePassage(text,'en',lang)[0].guidance??'',/word order/);
    }
  }
});
test('conversational intent and bilingual lookups preserve source meaning',()=>{
  assert.equal(infer('Would you mind repeating that?'),'Can you repeat that?');
  assert.equal(infer('Would you mind not repeating that?'),undefined);
  const labels=(text:string)=>translatePassage(text,'en','csl')[0].entry?.ids.map(labelOf);
  assert.deepEqual(labels('homework'),['School assignment']);
  assert.ok(labels('at school')?.includes('At a location'));
  assert.ok(!labels('at noon')?.includes('At a location'));
  assert.equal(translatePassage('battery','en','bsl')[0].entry?.title,'Battery');
});
