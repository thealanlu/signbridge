import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {translatePassage,spellMissing,planKey,readPlan,pending,labelOf,choose} from '../app/translator';
import {sourceCodes,type Target,type Source,translateText} from '../app/inputLanguages';
import {streams,searchStreams,stream,streamEntry} from '../app/streams';
import {localMedia} from '../app/localSigns';
import {bslWord} from '../app/bsl';
import {cslWord} from '../app/csl';
import {media} from '../app/catalog';
import {Player} from '../app/player';
import {makeTrack} from '../app/sequence';

const targets:Target[]=['asl','bsl','csl','lsf','auslan'];
function owner(id:number){
  if(stream(id))return stream(id)!.lang;
  if(media[id])return 'asl';
  if(localMedia(id))return localMedia(id)!.language.toLowerCase();
  if(bslWord(id))return 'bsl';
  if(cslWord(id))return 'csl';
}

test('a new paragraph works in all 45 directions using only the target recordings',()=>{
  const phrases:Record<Source,string>={
    ja:'こんにちは！明日学校に行きます。ありがとう！',ko:'안녕하세요! 내일 학교에 가요. 감사합니다!',de:'Hallo! Ich gehe morgen zur Schule. Danke!',yue:'你好！我聽日返學。多謝！',
    en:'Hello! I am going to school tomorrow. Thank you!',
    'en-GB':'Hi! I am going to school tomorrow. Thanks!',
    'en-AU':'G’day! I am going to school tomorrow. Thanks heaps!',
    zh:'你好！我明天去学校。谢谢！',
    fr:'Bonjour ! Je vais à l’école demain. Merci !'
  };
  for(const source of sourceCodes)for(const target of targets){
    const parts=translatePassage(phrases[source],source,target);
    assert.equal(parts.length,3);
    for(const {entry,missing} of parts){
      assert.ok(entry&&!pending(entry)&&!missing?.length,source+' '+target);
      assert.ok(entry.ids.every(id=>owner(id)===target));
    }
    assert.equal(parts[1].entry?.ids.length,4);
    assert.equal(parts[1].entry?.plan?.source,source);
  }
});
test('known phrases win and unknown words remain visible in the correct sentence',()=>{
  for(const lang of targets){
    const exact=translateText('Coffee, please','en',lang)[0];
    const parts=translatePassage('Coffee, please. Hello zzxuvw. Thank you!','en',lang);
    assert.equal(parts[0].entry,exact.entry);
    assert.deepEqual(parts[1].missing,['zzxuvw']);
    assert.ok(parts[1].entry?.gap);
    assert.ok(parts[2].entry);
    const unknown=translatePassage('zzxuvw','en',lang);
    assert.equal(unknown[0].entry,null);
  }
});
test('unmatched negatives block affirmative fragments across all inputs',()=>{
  for(const [text,src] of [['I don’t want coffee','en'],['我不想喝咖啡','zh'],['Je ne veux pas de café','fr']] as const){
    for(const lang of ['lsf','auslan'] as const){
      const p=translatePassage(text,src,lang)[0];
      assert.equal(p.entry,null);
      assert.equal(p.blocked,true);
    }
    for(const lang of ['csl','bsl','asl'] as const){
      const p=translatePassage(text,src,lang)[0];
      assert.ok(p.entry?.ids.map(labelOf).some(v=>v.toLowerCase()==='not'));
    }
  }
});
test('external indexes contain unique video URLs and valid references, and render correct credits',()=>{
  assert.equal(streams.auslan.length,4717);
  assert.equal(streams.lsf.length,218);
  assert.equal(streams.asl.length,3249);
  const records=Object.values(streams).flat();
  assert.equal(new Set(records.map(s=>s.id)).size,records.length);
  assert.equal(new Set(records.map(s=>s.url)).size,records.length);
  for(const s of records){
    assert.ok(s.terms.length&&s.label&&s.credit);
    assert.equal(stream(s.id),s);
    assert.ok(!media[s.id]&&!localMedia(s.id)&&!cslWord(s.id)&&!bslWord(s.id));
    assert.match(s.url,/^https:\/\/(?:aslsignbank\.com|object-store\.rc\.nectar\.org\.au|upload\.wikimedia\.org)\/.+\.(mp4|webm)$/);
    assert.doesNotMatch(s.url,/Definition|\.\.\//i);
  }
  for(const [target,word] of [['lsf','With'],['auslan','Dance'],['asl','Library']] as const){
    const e=translatePassage(word,'en',target)[0].entry!;
    assert.ok(e&&!pending(e));
    const record=stream(e.ids[0])!;
    assert.equal(record.lang,target);
    const html=renderToStaticMarkup(createElement(Player,{entry:e,compact:true}));
    assert.ok(html.includes(record.credit)&&html.includes(record.url));
    const found=searchStreams(target,word,10);
    assert.ok(found.some(row=>row.ids[0]===record.id));
    const saved=planKey(streamEntry(record),target,'fr');
    assert.deepEqual(readPlan(saved,target)?.ids,e.ids);
  }
});
test('a mixed local and remote playlist uses real metadata and has a stable saved choice',()=>{
  const e=translatePassage('I love playing soccer with my friends.','en','asl')[0].entry!;
  const index=e.plan!.spans.findIndex(s=>s.text==='soccer');
  const options=e.plan!.spans[index].choices!;
  assert.ok(options.length>1);
  const changed=choose(e,index,options[1]);
  assert.notDeepEqual(e.ids,changed.ids);
  assert.deepEqual(readPlan(planKey(changed,'asl','en'),'asl')?.ids,changed.ids);
  assert.equal(choose(e,index,99999999),e);
  assert.equal(makeTrack(changed.ids).complete,false);
  const durations=Object.fromEntries(changed.ids.filter(stream).map(id=>[id,1.25]));
  assert.ok(makeTrack(changed.ids,{},durations).complete);
  assert.equal(readPlan(planKey(changed,'asl','en'),'lsf'),undefined);
});
test('an unknown name can be fingerspelled in place without losing surrounding signs',()=>{
  const entry=translatePassage('Hello Zorbix, I need help.','en','asl')[0].entry!;
  const index=entry.plan!.spans.findIndex(s=>s.text==='Zorbix');
  const expanded=spellMissing(entry,index);
  assert.equal(expanded.plan!.spans[index].ids.map(labelOf).join(''),'ZORBIX');
  assert.equal(expanded.ids[0],entry.ids[0]);
  assert.equal(expanded.ids.at(-1),entry.ids.at(-1));
  assert.deepEqual(readPlan(planKey(expanded,'asl','en'),'asl')?.ids,expanded.ids);
  assert.equal(translatePassage('Je m’appelle Mia','fr','bsl')[0].entry?.spell,true);
});
test('long dictation preserves repetitions and bounds each sequence',()=>{
  for(const target of targets){
    const parts=translatePassage('water '.repeat(550),'en',target);
    assert.equal(parts.flatMap(p=>p.entry?.ids??[]).length,550);
    assert.ok(parts.every(p=>p.entry&&p.entry.ids.length<=32));
  }
});
