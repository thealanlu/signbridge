import test from 'node:test';
import assert from 'node:assert/strict';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {Learn} from '../app/learn';
import {BslPlayer} from '../app/bsl-player';
import {bslKey,bslLetters,bslPassage,bslSaved,bslSearch,bslSpell,bslVocabulary,bslWord} from '../app/bsl';
const slugs=(text:string)=>bslPassage(text).map(part=>part.entry?.ids.map(n=>bslWord(n).slug));
test('every BSL entry round-trips in both languages and has official embed references',()=>{
  assert.ok(bslVocabulary.length>=380);
  for(const e of [...bslVocabulary,...bslLetters]){
    assert.ok(e.refs.length>0);
    for(const ref of e.refs)assert.match(ref,/^[a-z0-9]{10}$/);
    assert.strictEqual(bslWord(e.ids[0]),e);
  }
  for(const e of bslVocabulary){
    assert.strictEqual(bslSaved(bslKey(e)),e);
    assert.equal(bslPassage(e.title)[0]?.entry?.ids[0],e.ids[0],e.title);
    assert.equal(bslPassage(e.zh)[0]?.entry?.ids[0],e.ids[0],e.zh);
  }
  assert.equal(bslSaved('csl:21'),undefined);
  assert.equal(bslSaved('Water'),undefined);
});
test('BSL prefers full recordings, preserves negation and flags coverage gaps',()=>{
  assert.deepEqual(slugs('Hello, how are you? I do not understand.'),[['hello','how-are-you'],['i-dont-understand']]);
  assert.deepEqual(slugs('你好，你好嗎？我不明白。'),slugs('Hello, how are you? I don’t understand.'));
  assert.deepEqual(slugs('Can we have food together?'),slugs('我们可以一起吃饭吗？'));
  assert.deepEqual(slugs('Thank you! I love you!'),[['thank-you'],['i-love-you']]);
  assert.deepEqual(slugs('I cannot help'),[undefined]);
  assert.deepEqual(slugs('ASL'),[undefined]);
  assert.deepEqual(bslPassage('water xyz')[0].missing,['xyz']);
  assert.deepEqual(slugs('Water water'),[['water','water']]);
  assert.deepEqual(slugs('英国手语'),[['bsl']]);
  assert.equal(bslSearch(bslVocabulary,-1,'謝謝')[0]?.title,'Thank you');
  const long=bslPassage('water '.repeat(3200));
  assert.equal(long.flatMap(p=>p.entry?.ids).length,3200);
  assert.deepEqual(bslSaved(bslKey(long[0].entry!))?.ids,long[0].entry?.ids);
});
test('British letters, study modes and quiz embeddings stay separate from ASL',()=>{
  assert.equal(bslLetters.map(e=>e.title).join(''),'ABCDEFGHIJKLMNOPQRSTUVWXYZ');
  assert.notDeepEqual(bslSpell('I')?.ids,bslPassage('I')[0].entry?.ids);
  assert.deepEqual(bslSaved(bslKey(bslSpell('Alice')!))?.ids,bslSpell('Alice')?.ids);
  assert.equal(bslSpell('李'),null);
  const learn=renderToStaticMarkup(createElement(Learn,{bsl:true,reviewed:[1,100020],open:()=>{},mark:()=>{}}));
  assert.match(learn,/Learn BSL/);
  assert.match(learn,/bsl\/A.png/);
  assert.ok(learn.includes("0 of "+bslVocabulary.length));
  const quiz=renderToStaticMarkup(createElement(BslPlayer,{entry:bslVocabulary[0],blind:true}));
  assert.match(quiz,/quiz=1/);
  assert.doesNotMatch(quiz,/Hello|你好|aslsignbank|\/clips\//);
});
test('BSL number sequences use the local recording with an online alternative',()=>{
  const html=renderToStaticMarkup(createElement(BslPlayer,{entry:bslPassage('1 2 3')[0].entry!}));
  assert.match(html,/bsl\/one.webm/);
  assert.match(html,/bsl\/two.webm/);
  assert.ok(!html.includes('/three.webm'));
  assert.match(html,/Wikimedia Commons/);
  assert.match(html,/SignBSL Recording/);
});
