import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {detect,infer} from '../app/context';
import {east,lessons} from '../app/lessons';
import {translatePassage} from '../app/translator';
import {Player} from '../app/player';
import {localSigns} from '../app/localSigns';
import {sourceCodes} from '../app/inputLanguages';

test('each lesson uses the correct target and published video chapter',()=>{
 for(const lang of east){
   const dict=localSigns[lang];
   for(const item of dict.catalog){
     const l=lessons.get(item.ids[0])!;
     assert.equal(l.lang,lang);
     for(const src of sourceCodes){
       const text=src==='zh'?item.zh:src==='fr'?item.fr:item.title;
       const part=translatePassage(text,src,lang)[0];
       assert.deepEqual(part.entry?.ids,item.ids,text);
     }
     const html=renderToStaticMarkup(createElement(Player,{entry:item}));
     assert.ok(html.includes('embed/'+l.video+'?playsinline=1&amp;start='+l.start));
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
 for(const lang of [...east,'asl','csl','bsl','lsf','auslan'] as const)assert.match(translatePassage('I really appreciate it','en',lang)[0].guidance??'',/AI interpretation/);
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
