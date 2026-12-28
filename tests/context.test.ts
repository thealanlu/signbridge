import {test} from 'node:test';
import assert from 'node:assert/strict';
import {detect,infer} from '../app/context';
import {extra,nativeLabel} from '../app/native';
import {translatePassage} from '../app/translator';
import {sourceCodes} from '../app/inputLanguages';

test('detection distinguishes supported written languages and regional cues',()=>{
 for(const [t,s] of [['Hello!','en'],['Merci beaucoup','fr'],['你好吗','zh'],['G’day','en-AU'],['Where is the loo?','en-GB'],['I am going to school tomorrow','en'],['Je vais à l’école demain','fr']])assert.equal(detect(t),s,t);
});
test('context model abstains on negations and unknown content',()=>{
 assert.equal(infer('Could you possibly lend me a hand?'),'Can you help me?');
 for(const t of ['I do not appreciate it','I appreciate it tomorrow','I never feel tired','I appreciate it if you pay'])assert.equal(infer(t),undefined);
 for(const lang of ['asl','csl','bsl','lsf','auslan'] as const)assert.match(translatePassage('I really appreciate it','en',lang)[0].guidance??'',/AI interpretation/);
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

test('all 30 directions return the target’s thank-you entry and keep unmatched sentences separate',()=>{
 for(const target of ['asl','csl','bsl','lsf','auslan'] as const){
   const expected=translatePassage('Thank you','en',target)[0].entry!;
   assert.ok(expected);
   for(const source of sourceCodes){
     const input=extra(source)?nativeLabel('Thank you',source)!:source==='zh'?'谢谢':source==='fr'?'Merci':'Thank you';
     const parts=translatePassage(input+'! zzzunknown.',source,target);
     assert.deepEqual(parts[0].entry?.ids,expected.ids);
     assert.equal(parts[1].entry,null);
   }
 }
 for(const [s,t] of [['yue','多謝']])assert.equal(detect(t),s);
});
