import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { gloss,match,catalog } from '../app/catalog';
import { passage,limit } from '../app/passage';
import { findRecords,type RecordRow } from '../app/dictionary';
import { Queue } from '../app/queue';
import { generate } from '../supabase/functions/generate/provider';
test('invitations distinguish the people, meals, day and kind of question',()=>{
  const ids=(s:string)=>match(s)?.ids.map(gloss);
  assert.deepEqual(ids('Can we have food together?'),['WE','CAN','EAT','TOGETHER']);
  assert.deepEqual(ids('Wanna grab some food?'),['YOU','WANT','EAT','WITH','I']);
  assert.ok(ids('Would you like to join me for lunch?')?.includes('LUNCH'));
  assert.ok(ids('Can we eat together tomorrow?')?.includes('TOMORROW'));
  assert.equal(match('Are you free for dinner?'),null);
  assert.equal(match('Can we NOT eat together?'),null);
  assert.notDeepEqual(ids('I need water'),ids('I do not need water'));
  assert.ok(ids('I do not understand')?.includes('NOT'));
  assert.ok(ids('I do not need water')?.includes('NOT'));
});
test('mixed speeches retain all gaps, names and following sentences',()=>{
  const parts=passage('Hello. My name is Alan! Can we have food together?\nMy telescope broke. Thank you!');
  assert.deepEqual(parts.map(p=>!!p.entry),[true,true,true,false,true]);
  assert.equal(parts[3].text,'My telescope broke.');
  assert.ok(parts[1].entry?.spell);
  const markup=renderToStaticMarkup(createElement(Queue,{parts,position:3,select:()=>{}}));
  assert.match(markup,/4 of 5 matched/);
  assert.match(markup,/Unmatched/);
  assert.match(markup,/aria-current="true"/);
  assert.deepEqual(passage('Hello. how are you?').map(x=>!!x.entry),[true,true]);
  assert.equal(passage('Dr. Jones paid $2.25. Hello!').length,2);
  assert.equal(passage('hello i am hungry can we have food together').length,3);
  assert.equal(passage('i need water unless i am hungry')[0].entry,null);
  assert.ok(passage('hello and i am hungry').every(x=>x.entry));
  assert.equal(passage('If I go, I need water.')[0].entry,null);
});
test('full input budget preserves the last sentence',()=>{
  const s='Hello. '.repeat(Math.floor((limit-10)/7))+'Thank you!';
  assert.equal(passage(s).at(-1)?.entry?.title,'Thank you!');
});
test('word index has unique public paths, multiple meanings and no invented fallback',()=>{
  const rows=JSON.parse(readFileSync('public/signbank.json','utf8')) as RecordRow[];
  assert.equal(rows.length,3446);
  assert.equal(new Set(rows.map(r=>r[0])).size,rows.length);
  for(const [id,,,path] of rows) {
    assert.ok(path.endsWith('-'+id+'.mp4'));
    assert.match(path,/^[A-Za-z0-9&=()_.%'-]+\/[A-Za-z0-9&=()_.%'-]+\.mp4$/);
    assert.ok(!path.includes('..'));
  }
  assert.ok(findRecords(rows,'right').length>1);
  assert.equal(findRecords(rows,'unknownwordxyz').length,0);
  assert.equal(findRecords(rows,'together')[0][0],300);
  assert.deepEqual(JSON.parse(readFileSync('supabase/functions/match/titles.json','utf8')),catalog.map(e=>e.title));
});
test('SignStream request contract uses ASL, private token and validated HTTPS delivery',async()=>{
  let calls=0;
  const send: typeof fetch=async(url,opts)=>{
    calls++;
    if(String(url).endsWith('/token')){
      assert.ok(opts?.body instanceof FormData);
      return Response.json({access_token:'test-only'});
    }
    assert.equal(opts?.redirect,'manual');
    const body=JSON.parse(String(opts?.body));
    assert.equal(body.content.data,'Hello');
    assert.equal(body.output.delivery.config.language,'ASL');
    assert.equal(body.output.delivery.config.digitalSigner,'JAY');
    return new Response(null,{status:303,headers:{location:'https://example.org/video.mp4'}});
  };
  assert.equal(await generate('Hello','test','test',send),'https://example.org/video.mp4');
  assert.equal(calls,2);
  await assert.rejects(generate('Hello','test','test',async()=>new Response(null,{status:403})));
});
