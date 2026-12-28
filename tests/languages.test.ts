import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import Home from '../app/page';
import {catalog,gloss,match,media} from '../app/catalog';
import {chineseForms} from '../app/bilingual';
import {passage} from '../app/passage';
import {bslVocabulary,bslPassage} from '../app/bsl';
import {BslPlayer} from '../app/bsl-player';
import {Learn} from '../app/learn';
import {cslCatalog,cslPassage,cslMedia} from '../app/csl';
import {sequenceFor,findRecords,type RecordRow} from '../app/dictionary';
import {readFileSync} from 'node:fs';
const rows=JSON.parse(readFileSync('public/signbank.json','utf8')) as RecordRow[];

test('the ASL default exposes both independent language selectors',()=>{
  const html=renderToStaticMarkup(createElement(Home));
  assert.doesNotMatch(html,/German Sign Language|Korean Sign Language|🇩🇪|🇰🇷/);
  for (const label of ['Input language','Sign language','Mandarin Chinese','British Sign Language (BSL)','American Sign Language (ASL)','Chinese Sign Language (CSL)'])assert.ok(html.includes(label));
  assert.doesNotMatch(html,/\p{Script=Han}/u);
  for(const label of ['🇺🇸 English (US)','🇬🇧 English (UK)','🇦🇺 English (AU)','🇨🇳 Mandarin Chinese','🇫🇷 French','🇦🇺 Australian Sign Language (Auslan)','🇫🇷 French Sign Language (LSF)','🇺🇸 American Sign Language (ASL)','🇬🇧 British Sign Language (BSL)','🇨🇳 Chinese Sign Language (CSL)']){
    assert.ok(html.includes('>'+label+'</option>'),label);
  }
  assert.match(html,/<option value="auto"[^>]*selected="">Detect language/);
  assert.equal(html.match(/class="languageFlag" aria-hidden="true">🇺🇸/g)?.length,1);
});
test('all ASL catalog items resolve from Chinese without altering recording IDs',()=>{
  for(const entry of catalog){
    const labels=chineseForms(entry.title);
    assert.ok(labels.length,entry.title);
    for(const text of labels)assert.equal(match(text),entry,text);
  }
  assert.equal(match('你今天在想什麼？'),match("What's on your mind today?"));
  assert.equal(match('我們可以一起吃飯嗎？'),match('Can we have food together?'));
  assert.equal(match('我不需要水直到明天'),null);
  assert.equal(match('我叫小明'),null);
  assert.deepEqual(match('我叫 Alan')?.ids.map(gloss),['MY','NAME','A','L','A','N']);
  assert.equal(cslPassage('我叫 Alan')[0].entry,null);
});
test('four routes preserve context and use only target-language media',()=>{
  const pairs=[['Hello','你好'],['Thank you','谢谢'],['I love you','我爱你'],['How are you?','你好吗？'],
    ['I want water','我想喝水'],['Do you need water?','你需要水吗？'],["I don’t need water",'我不需要水'],
    ['I don’t like coffee','我不喜欢咖啡'],['What is your name?','你叫什么名字？'],['Good morning!','早上好！'],
    ['I am learning ASL','我在学美国手语'],['What’s on your mind today?','你今天在想什么？']];
  for(const get of [passage,cslPassage]){
    for(const [en,zh] of pairs){
      const ids=get(zh)[0].entry?.ids;
      assert.ok(ids?.length,zh);
      assert.deepEqual(ids,get(en)[0].entry?.ids,zh);
      assert.ok(ids.every(id=>get===passage?media[id]&&!cslMedia(id):!media[id]&&cslMedia(id)));
    }
    assert.notDeepEqual(get('我不需要水')[0].entry?.ids,get('我需要水')[0].entry?.ids);
    assert.notDeepEqual(get('你需要水吗')[0].entry?.ids,get('我需要水')[0].entry?.ids);
    assert.deepEqual(get('你好！谢谢。再见！').map(p=>p.entry?.ids),get('Hello! Thank you. Goodbye!').map(p=>p.entry?.ids));
  }
});
test('Chinese vocabulary preserves gaps, negatives, repeated words and selectable meanings',()=>{
  const result=sequenceFor('我不喜欢咖啡咖啡 xyzzyq',rows);
  assert.deepEqual(result.words.map(w=>w.word),['i','not','like','coffee','coffee']);
  assert.deepEqual(result.missing,['xyzzyq']);
  assert.ok(findRecords(rows,'苹果').length>1);
  assert.ok(sequenceFor('最近的地铁站在哪里？',rows).missing.includes('subway station'));
});

test('library, player and study labels stay in English while Mandarin lookup works',()=>{
  for (const entry of [...catalog,...cslCatalog,...bslVocabulary]){
    assert.doesNotMatch(entry.title+' '+entry.usage,/\p{Script=Han}/u);
  }
  const entry=bslPassage('谢谢')[0].entry!;
  assert.equal(entry.title,'Thank you');
  const result=renderToStaticMarkup(createElement(BslPlayer,{entry}));
  assert.match(result,/Thank you/);
  assert.doesNotMatch(result,/\p{Script=Han}/u);
  for(const options of [{csl:true},{bsl:true},{}]){
    const learn=renderToStaticMarkup(createElement(Learn,{...options,reviewed:[],mark:()=>{},open:()=>{}}));
    assert.doesNotMatch(learn,/\p{Script=Han}/u);
  }
});
