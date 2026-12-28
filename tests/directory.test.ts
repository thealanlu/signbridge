import {test} from 'node:test';
import assert from 'node:assert/strict';
import {destination,lookup,prepare} from '../app/directory';
import german from '../app/dgs-index.json';
import korean from '../app/ksl-index.json';

test('all dictionary links are unique by label and reference and use institutional hosts',()=>{
  for(const [lang,rows,host] of [
    ['ksl',korean,'sldict.korean.go.kr'],
    ['dgs',german,'www.sign-lang.uni-hamburg.de']
  ] as const){
    assert.equal(new Set(rows.map(r=>JSON.stringify(r))).size,rows.length);
    for(const [name,ref] of rows){
      assert.ok(name.trim());
      const url=new URL(destination(lang,ref));
      assert.equal(url.protocol,'https:');
      assert.equal(url.host,host);
    }
  }
  assert.throws(()=>destination('ksl','123&malformed'));
  assert.throws(()=>destination('dgs','../other'));
});
test('German preserves separate senses and ranks exact terms ahead of partial results',()=>{
  const rows=prepare(german);
  assert.equal(lookup(rows,' BABY ')[0].label,'Baby');
  const senses=lookup(rows,'gehen').map(r=>r.label);
  assert.ok(senses.includes('gehen (Fortbewegung)'));
  assert.ok(senses.includes('gehen (funktionieren, klappen)'));
  assert.equal(lookup(rows,'zzzzz12345').length,0);
  assert.deepEqual(lookup(rows,'straße'),lookup(rows,'strasse'));
});
test('Korean everyday aliases and specialist labels route to the correct category',()=>{
  const rows=prepare(korean);
  assert.ok(lookup(rows,'대답').some(r=>r.ref==='CTE23933'));
  assert.ok(lookup(rows,'흑막 정치').some(r=>r.ref==='SPE23822'));
  assert.equal(destination('ksl','SPE23822'),'https://sldict.korean.go.kr/front/sign/signContentsView.do?origin_no=23822&top_category=SPE');
  assert.equal(lookup(rows,'').length,korean.length);
});

import {vocabulary} from '../app/directory';
test('vocabulary suggestions distinguish isolated words from complete phrases',()=>{
  const rows=prepare([['Käse','a'],['Wasser','b'],['흑막 정치','c']]);
  assert.deepEqual(vocabulary(rows,'Käse und Wasser!'),['Käse','Wasser']);
  assert.equal(lookup(rows,'Käse und Wasser!').length,0);
  assert.equal(lookup(rows,'kaese?')[0].ref,'a');
  assert.equal(lookup(rows,'흑막정치')[0].ref,'c');
  assert.deepEqual(lookup(rows,'?'),[]);
});
