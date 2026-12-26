import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {cslCatalog,cslChoices,cslKey,cslSaved,cslSearch,cslWord,cslPassage,cslMedia,cslBase,cslExamples} from '../app/csl';
import {match,media} from '../app/catalog';
import {Player} from '../app/player';
import {makeTrack} from '../app/sequence';

test('CSL recordings have distinct identities and bilingual search',()=>{
  const words=cslCatalog.filter(e=>e.ids.length===1);
  assert.equal(words.length,6707);
  assert.equal(new Set(cslCatalog.map(cslKey)).size,cslCatalog.length);
  for(const e of words) {
    const id=e.ids[0];
    assert.ok(!media[id]&&cslMedia(id)&&e.zh&&e.title);
    assert.equal(cslSaved(cslKey(e)),e);
    assert.equal(cslWord(id),e);
    assert.ok(cslChoices(e.zh!).includes(e));
  }
  assert.equal(cslSearch(cslCatalog,-1,'Shenzhen')[0].zh,'深圳');
  assert.equal(cslSearch(cslCatalog,-1,'咖啡')[0].title,'Coffee');
  assert.ok(cslChoices('水').length>=2);
  assert.equal(cslSaved('Hello'),undefined);
  assert.ok(cslSaved('csl:1325'));
  for(const e of cslExamples){
    for(const text of [e.title,e.zh!])assert.deepEqual(cslPassage(text)[0].entry?.ids,e.ids);
  }
});
test('CSL practice preserves repeats, negation, missing words and Chinese punctuation',()=>{
  const seq=(s:string)=>cslPassage(s).map(p=>p.entry?.ids.map(n=>n-cslBase));
  assert.deepEqual(seq('Hello! Thank you. Goodbye.'),[[1925,2092],[1325],[4046]]);
  assert.deepEqual(seq('你好！谢谢。再见！'),seq('Hello! Thank you. Goodbye.'));
  assert.deepEqual(seq('I love you'),seq('我爱你'));
  assert.deepEqual(seq('I don’t understand'),[[1928,927,1906]]);
  assert.deepEqual(seq('咖啡咖啡'),[[5353,5353]]);
  assert.deepEqual(cslPassage('coffee xyzzyq')[0].missing,['xyzzyq']);
  assert.equal(cslPassage('xyzzyq')[0].entry,null);
  assert.ok(cslPassage('咖啡'.repeat(85)).every(p=>p.entry && p.entry.ids.length<=33));
});
test('CSL playback and timing never fall through to ASL assets',()=>{
  const entry=cslPassage('I am learning Chinese Sign Language')[0].entry!;
  const html=renderToStaticMarkup(createElement(Player,{entry,compact:true}));
  assert.match(html,/\/csl\/1928.mp4/);
  assert.ok(!/aslsignbank|ASL gloss|in ASL|\/clips\//.test(html));
  const track=makeTrack(entry.ids);
  assert.ok(track.complete && track.items.every(t=>t.fps===5 && t.start===0));
  assert.equal(track.items[0].label,'I');
  assert.doesNotMatch(html,/\p{Script=Han}/u);
  assert.ok(match('hello')!.ids.every(i=>i<cslBase));
});
test('everyday questions preserve CSL practice labels and explicit coverage gaps',()=>{
  const question=cslPassage("what's in your mind today")[0].entry!;
  assert.equal(question,cslPassage("今天你在想什么？")[0].entry);
  assert.equal(question.ids.length,4);
  const meal=cslPassage('Can we have food together?')[0];
  assert.ok(meal.missing?.includes('together'));
  assert.equal(cslSaved(cslKey(meal.entry!))?.gap,meal.entry?.gap);
  assert.ok(!cslSaved('csl:0000-9999'));
});
