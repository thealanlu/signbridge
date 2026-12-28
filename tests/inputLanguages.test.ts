import {test} from 'node:test';
import assert from 'node:assert/strict';
import {inputs,sourceCodes,sourceFor,translateText,inputExamples,regionalMeaning,type Source,type Target} from '../app/inputLanguages';
import {cslMedia} from '../app/csl';
import {bslWord} from '../app/bsl';
import {media} from '../app/catalog';
import {localMedia} from '../app/localSigns';

const targets:Target[]=['asl','auslan','bsl','csl','lsf'];
const greetings:Record<Source,string>={en:'Hello','en-GB':'Hello','en-AU':'G’day!',zh:'你好',fr:'Bonjour',ja:'こんにちは',ko:'안녕하세요',yue:'你好',de:'Hallo'};
test('each input routes a greeting to every sign language using that language’s recordings',()=>{
  assert.equal(sourceCodes.length,9);
  for(const lang of targets){
    const baseline=translateText('Hello','en',lang)[0].entry!.ids;
    for(const id of baseline){
      if(lang==='asl')assert.ok(media[id]);
      else if(lang==='bsl')assert.ok(bslWord(id));
      else if(lang==='csl')assert.ok(cslMedia(id));
      else assert.ok(localMedia(id)?.file.startsWith(lang+'/'));
    }
    for(const code of sourceCodes){
      const parts=translateText(greetings[code],code,lang);
      assert.equal(parts.length,1);
      assert.deepEqual(parts[0].entry?.ids,baseline,code+' to '+lang);
      if(code!=='en'&&code!=='zh')assert.ok(inputExamples(code,lang)!.length>=4);
    }
  }
});
test('source codes, dictation locales and legacy English links round-trip',()=>{
  assert.deepEqual(sourceCodes.map(k=>inputs[k].locale),['en-US','en-GB','en-AU','zh-CN','fr-FR','yue-Hant-HK','ja-JP','ko-KR','de-DE']);
  for(const code of sourceCodes){
    assert.equal(sourceFor(code),code);
    assert.equal(sourceFor(inputs[code].locale),code);
  }
  assert.equal(sourceFor(null),'en');
  assert.equal(sourceFor('unknown'),'en');
});
test('regional phrases retain the original text and do not match inside unrelated input',()=>{
  const text="G'day! Thanks heaps!";
  for(const lang of targets){
    const parts=translateText(text,'en-AU',lang);
    assert.deepEqual(parts.map(p=>p.text),["G'day!",'Thanks heaps!']);
    assert.equal(parts[1].entry,translateText('Thank you','en',lang)[0].entry);
    assert.equal(translateText('Ta!','en-GB',lang)[0].entry,parts[1].entry);
  }
  assert.equal(regionalMeaning("I'm not knackered",'en-GB'),undefined);
  assert.equal(regionalMeaning('Ta','fr'),undefined);
});
test('French to CSL distinguishes requests from negations and pauses on unmatched sentences',()=>{
  const parts=translateText('Je voudrais de l’eau. Inconnu ici. Je ne veux pas d’eau.','fr','csl');
  assert.deepEqual(parts.map(p=>p.entry?.ids),['I want water',null,'I do not want water'].map(q=>q?translateText(q,'en','csl')[0].entry!.ids:undefined));
  assert.notDeepEqual(parts[0].entry?.ids,parts[2].entry?.ids);
});
