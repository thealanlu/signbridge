import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {detect,infer} from '../app/context';
import {extra,nativeLabel} from '../app/native';
import {institutional,lessons} from '../app/lessons';
import {translatePassage} from '../app/translator';
import {Player} from '../app/player';
import {localSigns} from '../app/localSigns';
import {sourceCodes} from '../app/inputLanguages';

test('every institutional entry resolves in all eight input settings',()=>{
 for(const lang of institutional){
   const dict=localSigns[lang];
   for(const item of dict.catalog){
     const l=lessons.get(item.ids[0])!;
     assert.equal(l.lang,lang);
     for(const src of sourceCodes){
       const text=extra(src)?nativeLabel(item.title,src)!:src==='zh'?item.zh:src==='fr'?item.fr:item.title;
       const part=translatePassage(text,src,lang)[0];
       assert.deepEqual(part.entry?.ids,item.ids,text);
     }
     const html=renderToStaticMarkup(createElement(Player,{entry:item}));
     assert.ok(html.includes(l.source.replaceAll('&','&amp;')));
     assert.doesNotMatch(html,/youtu/);
     if(l.video)assert.ok(html.includes(l.video));
     assert.equal(dict.saved.get(dict.key(item)),item);
   }
   assert.equal(translatePassage('I do not like you','en',lang)[0].entry,null);
 }
});
test('detection distinguishes supported written languages and regional cues',()=>{
 for(const [t,s] of [['Hello!','en'],['Merci beaucoup','fr'],['你好吗','zh'],['G’day','en-AU'],['Where is the loo?','en-GB'],['I am going to school tomorrow','en'],['Je vais à l’école demain','fr']])assert.equal(detect(t),s,t);
});
test('context model abstains on negations and unknown content',()=>{
 assert.equal(infer('Could you possibly lend me a hand?'),'Can you help me?');
 for(const t of ['I do not appreciate it','I appreciate it tomorrow','I never feel tired','I appreciate it if you pay'])assert.equal(infer(t),undefined);
 for(const lang of [...institutional,'asl','csl','bsl','lsf','auslan'] as const)assert.match(translatePassage('I really appreciate it','en',lang)[0].guidance??'',/AI interpretation/);
});
test('complete destination clauses can be reordered across languages',()=>{
 for(const lang of ['asl','bsl','lsf','csl','auslan'] as const){
   const a=translatePassage('I am going to school tomorrow.','en',lang)[0];
   assert.match(a.guidance??'',/word order/);
   assert.deepEqual(translatePassage('我明天去学校','zh',lang)[0].entry?.ids,a.entry?.ids);
   assert.deepEqual(translatePassage('Je vais à l’école demain','fr',lang)[0].entry?.ids,a.entry?.ids);
   assert.equal(translatePassage('I am not going to school tomorrow','en',lang)[0].guidance,undefined);
 }
});

test('all 56 directions return the target’s thank-you entry and keep unmatched sentences separate',()=>{
 for(const target of [...institutional,'asl','csl','bsl','lsf','auslan'] as const){
   const expected=translatePassage('Thank you','en',target)[0].entry!;
   assert.ok(expected);
   for(const source of sourceCodes){
     const input=extra(source)?nativeLabel('Thank you',source)!:source==='zh'?'谢谢':source==='fr'?'Merci':'Thank you';
     const parts=translatePassage(input+'! zzzunknown.',source,target);
     assert.deepEqual(parts[0].entry?.ids,expected.ids);
     assert.equal(parts[1].entry,null);
   }
 }
 for(const [s,t] of [['ko','감사합니다'],['de','Vielen Dank'],['yue','多謝']])assert.equal(detect(t),s);
});

test('active dictionaries preload only the next distinct clip from the same platform',()=>{
  assert.deepEqual(institutional,['ksl','dgs']);
  assert.equal(sourceCodes.length,8);
  assert.ok(!sourceCodes.some(code=>String(code)==='ja'));
  for(const lang of institutional){
    const [entry,next]=localSigns[lang].catalog;
    const render=(prefetch:number)=>renderToStaticMarkup(createElement(Player,{entry,prefetch}));
    const html=render(next.ids[0]);
    assert.equal(html.match(/<video /g)?.length,2);
    assert.ok(html.includes(lessons.get(next.ids[0])!.video));
    assert.match(html,/preload="auto"/);
    assert.equal(render(entry.ids[0]).match(/<video /g)?.length,1);
    const other=localSigns[lang==='ksl'?'dgs':'ksl'].catalog[0];
    assert.equal(render(other.ids[0]).match(/<video /g)?.length,1);
  }
});
