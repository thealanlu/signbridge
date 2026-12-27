import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createElement} from 'react';
import {renderToStaticMarkup as render} from 'react-dom/server';
import {localMedia,localSigns} from '../app/localSigns';
import {frenchPassage} from '../app/french';
import {cslPassage} from '../app/csl';
import {bslPassage} from '../app/bsl';
import {passage} from '../app/passage';
import {makeTrack} from '../app/sequence';
import {Player} from '../app/player';
import {Learn} from '../app/learn';

test('French greetings go to five separate dictionaries without losing input or unknown clauses',()=>{
  const first=new Set<number>();
  for(const resolve of [passage,bslPassage,cslPassage,localSigns.lsf.passage,localSigns.auslan.passage]){
    const parts=frenchPassage('Bonjour ! Merci. Je ne veux pas de limonade. Au revoir.',resolve);
    assert.deepEqual(parts.map(p=>p.text),['Bonjour !','Merci.','Je ne veux pas de limonade.','Au revoir.']);
    assert.deepEqual(parts.map(p=>!!p.entry),[true,true,false,true]);
    const refusal=frenchPassage('Je ne veux pas de café.',resolve)[0].entry;
    if(resolve===passage||resolve===cslPassage||resolve===bslPassage){
      assert.deepEqual(refusal!.ids,resolve('I do not want coffee')[0].entry!.ids);
      assert.notDeepEqual(refusal!.ids,resolve('I want coffee')[0].entry!.ids);
    }else assert.equal(refusal,null);
    first.add(parts[0].entry!.ids[0]);
  }
  assert.equal(first.size,5);
});

for(const lang of ['lsf','auslan'] as const){
  const d=localSigns[lang];
  test(lang+' entries round-trip through three input languages, bookmarks, learning and playback',()=>{
    const other=localSigns[lang==='lsf'?'auslan':'lsf'];
    assert.ok(d.vocabulary.length>=50);
    assert.ok(d.catalog.length>d.vocabulary.length);
    for(const e of d.catalog){
      assert.equal(d.passage(e.title)[0].entry,e,e.title);
      assert.equal(d.passage(e.zh)[0].entry,e,e.zh);
      assert.equal(frenchPassage(e.fr,d.passage)[0].entry,e,e.fr);
      assert.equal(d.saved.get(d.key(e)),e);
      assert.equal(other.saved.has(d.key(e)),false);
      const track=makeTrack(e.ids);
      assert.ok(track.complete);
      for(const id of e.ids)assert.ok(localMedia(id)?.file.startsWith(lang+'/'));
    }
    const learn=render(createElement(Learn,{local:lang,reviewed:[],mark:()=>{},open:()=>{}}));
    assert.ok(learn.includes('/'+lang+'/'));
    assert.doesNotMatch(learn,/ASL gloss|Alphabet &amp; fingerspelling/);
  });
  test(lang+' preserves separate recordings and declines incomplete matches',()=>{
    const e=frenchPassage("Un café, s'il vous plaît !",d.passage)[0].entry!;
    assert.equal(e.ids.length,2);
    assert.ok(d.search(d.catalog,-1,'咖啡').includes(e));
    assert.equal(d.passage('I do not want coffee')[0].entry,null);
    assert.equal(d.passage('我不想喝咖啡')[0].entry,null);
    assert.equal(frenchPassage('Je ne veux pas de café',d.passage)[0].entry,null);
    const html=render(createElement(Player,{entry:e}));
    assert.ok(html.includes(localMedia(e.ids[0])!.source));
    assert.doesNotMatch(html,/ASL Signbank|NationalCSL|SignBSL|ASL gloss/);
    assert.ok(html.includes('Next frame'));
  });
}
