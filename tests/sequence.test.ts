import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {media,match} from '../app/catalog';
import {sequenceFor, type RecordRow} from '../app/dictionary';
import {makeTrack,bufferWindow} from '../app/sequence';
import {Player} from '../app/player';
const rows=JSON.parse(readFileSync('public/signbank.json','utf8')) as RecordRow[];
test('the screenshot and everyday variants resolve to one timeline',()=>{
  const entry=match("what's in your mind today")!;
  assert.deepEqual(entry.ids,[299,1712,398,1425]);
  assert.equal(match('What’s on your mind today?'),entry);
  assert.equal(match('What are you thinking about today?'),entry);
  const html=renderToStaticMarkup(createElement(Player,{entry,compact:true}));
  assert.match(html,/Play all 4 signs/);
  assert.match(html,/THINK-398.mp4/);
  assert.equal(html.match(/<video /g)?.length,3);
  assert.equal(html.match(/aria-hidden="false"/g)?.length,1);
  const track=makeTrack(entry.ids);
  assert.ok(track.complete);
  assert.ok(track.total<makeTrack(entry.ids,{}, {},false).total);
  assert.equal(track.items[0].start,0);
  for(const item of track.items) {
    assert.ok(item.last>0 && item.last<item.seconds);
    assert.equal(makeTrack([item.id]).total,media[item.id].seconds);
  }
});
test('gap-free window retains a frame on jumps, repeats and loops',()=>{
  assert.deepEqual(bufferWindow(0,0,5,false),[0,1,2]);
  assert.deepEqual(bufferWindow(1,0,5,false),[1,2,3,0]);
  assert.deepEqual(bufferWindow(4,1,5,true),[4,0,1]);
  assert.deepEqual(bufferWindow(0,0,1,true),[0]);
});
test('dictionary playlists preserve repetitions, negatives, missing words and choices',()=>{
  const result=sequenceFor("I don't want pizza pizza xyzzyq",rows);
  assert.deepEqual(result.words.map(w=>w.word),['i','not','want','pizza','pizza']);
  assert.deepEqual(result.missing,['xyzzyq']);
  const {words}=sequenceFor('light apple right',rows);
  assert.ok(words.every(w=>w.ids.length>1));
  const id=words[0].ids[0];
  assert.ok(!media[id]);
  const remote={[id]:{label:'LIGHT',url:'https://example.org/light.mp4'}};
  const sequence=makeTrack([299,id],remote);
  assert.equal(sequence.complete,false);
  assert.equal(makeTrack([299,id],remote,{[id]:2.2}).complete,true);
});
