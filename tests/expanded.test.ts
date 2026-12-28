import assert from 'node:assert/strict';
import {test} from 'node:test';
import {sourceCodes,translateText,regionalMeaning,type Source,type Target} from '../app/inputLanguages';
import {bslCatalog,bslVocabulary,bslSaved,bslKey,bslWord} from '../app/bsl';
import {localMedia,localSigns} from '../app/localSigns';
import {cslCatalog,cslSaved,cslKey} from '../app/csl';
import {gloss,media} from '../app/catalog';
import {makeTrack} from '../app/sequence';

const targets:Target[]=['asl','bsl','csl','lsf','auslan'];
function complete(text:string,source:Source,target:Target){
  const parts=translateText(text,source,target);
  assert.equal(parts.length,1,text);
  const [part]=parts;
  assert.ok(part.entry&&!part.entry.gap&&!part.missing?.length,target+' / '+text);
  return part.entry.ids;
}

test('polite requests use the selected language across all 45 input/output combinations',()=>{
  const requests:Record<Source,string>={
    ja:'コーヒーをください。',ko:'커피 주세요.',de:'Einen Kaffee bitte.',yue:'唔該一杯咖啡。',
    en:'Could I get a cup of coffee, please?', 'en-GB':'May I have a coffee, please?',
    'en-AU':'Can I get a coffee?', zh:'能給我一杯咖啡嗎？', fr:'Je voudrais une tasse de café, s’il vous plaît.'
  };
  const tracks=new Set<string>();
  for(const target of targets){
    const ids=complete('Coffee, please','en',target);
    tracks.add(ids.join(','));
    for(const source of sourceCodes){
      const text=requests[source];
      assert.deepEqual(complete(text,source,target),ids);
      assert.equal(translateText(text,source,target)[0].text,text);
    }
  }
  assert.equal(tracks.size,5);
});

test('the translator keeps statements, questions and refusals distinct',()=>{
  for(const target of targets){
    const positive=translateText('I’d like a coffee','en',target)[0].entry;
    const negative=translateText('I don’t want any coffee','en',target)[0].entry;
    if(target==='lsf'||target==='auslan'){
      assert.equal(negative,null);
      continue;
    }
    const question=complete('Would you like a coffee?','en',target);
    assert.ok(positive&&negative);
    assert.equal(new Set([positive.ids,negative.ids,question].map(ids=>ids.join('/'))).size,3);
    assert.deepEqual(complete('Je ne veux pas de café','fr',target),negative.ids);
    assert.deepEqual(complete('我不想喝咖啡','zh',target),negative.ids);
    assert.deepEqual(complete('你想喝杯咖啡吗','zh',target),question);
  }
  for(const text of ['I am not worn out','I can’t give you a hand','Could I have coffee without milk?','If I’m tired','Don’t get me a coffee']){
    assert.equal(regionalMeaning(text,'en'),undefined);
  }
});

test('long input keeps unknown clauses and the original text in sequence',()=>{
  const paragraph='Hi there! Could I get a cup of tea, please? Zzxwq. Thanks so much!';
  for(const target of targets){
    const result=translateText(Array(40).fill(paragraph).join(' '),'en',target);
    assert.equal(result.length,160);
    for(let i=0;i<result.length;i+=4){
      assert.equal(result[i+1].text,'Could I get a cup of tea, please?');
      assert.deepEqual(result.slice(i,i+4).map(p=>!!p.entry),[true,true,false,true]);
    }
  }
});

test('new practice lists round-trip through the library, input and saved items',()=>{
  for(const e of bslCatalog.slice(bslVocabulary.length)){
    assert.ok(e.ids.every(id=>bslWord(id)?.refs.length));
    assert.equal(bslSaved(bslKey(e)),e);
    assert.deepEqual(complete(e.title,'en','bsl'),e.ids);
    assert.deepEqual(complete(e.zh!,'zh','bsl'),e.ids);
  }
  for(const e of cslCatalog.filter(e=>e.ids.length>1)){
    assert.equal(cslSaved(cslKey(e)),e);
    assert.deepEqual(translateText(e.title,'en','csl')[0].entry?.ids,e.ids);
    assert.deepEqual(translateText(e.zh!,'zh','csl')[0].entry?.ids,e.ids);
  }
});
test('cross-language words retain their senses, sources and native frame rates',()=>{
  assert.equal(gloss(complete('Garer une voiture','fr','asl')[0]),'PARK');
  assert.equal(translateText('Park','en','asl')[0].entry,null);
  assert.equal(gloss(complete('家庭作業','zh','asl')[0]),'HOMEWORK');
  assert.equal(gloss(complete('Pain','en','asl')[0]),'PAIN');
  assert.deepEqual(complete('Pain','fr','auslan'),complete('Bread','en','auslan'));
  for(const target of targets)assert.deepEqual(complete('Papi','fr',target),complete('Grandfather','en',target));
  assert.equal(localMedia(complete('Poisson','fr','lsf')[0])?.fps,14);
  assert.ok(localSigns.auslan.vocabulary.length>=161&&localSigns.lsf.vocabulary.length>=182);
  assert.equal(Object.keys(media).length,198);
  for(const target of ['asl','auslan','lsf'] as const)assert.ok(makeTrack(complete('Grandmother','en',target)).complete);
});
