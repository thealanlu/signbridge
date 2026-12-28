import {localSigns} from '../app/localSigns';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createElement} from 'react';
import {renderToStaticMarkup as render} from 'react-dom/server';
import {match} from '../app/catalog';
import {cslPassage} from '../app/csl';
import {bslPassage,bslSpell} from '../app/bsl';
import {BslPlayer} from '../app/bsl-player';
import {PhraseVideo,Player} from '../app/player';

const examples=[
  createElement(Player,{entry:match('Hello, how are you?')!,compact:true}),
  createElement(Player,{entry:cslPassage('Hello')[0].entry!,compact:true}),
  createElement(BslPlayer,{entry:bslPassage('One, two, three')[0].entry!}),
  createElement(BslPlayer,{entry:bslPassage('Hello')[0].entry!}),
  createElement(BslPlayer,{entry:bslSpell('Emma')!}),
  ...[localSigns.lsf,localSigns.auslan].map(d=>createElement(Player,{entry:d.vocabulary[0],compact:true}))
];

test('all five sign languages have one stage, timeline, toolbar and sign strip in order',()=>{
  for(const example of examples){
    const html=render(example);
    const parts=['class="film','class="timeline','class="controls','class="gloss','class="sourceRow'];
    let previous=-1;
    for(const part of parts){
      const pos=html.indexOf(part);
      assert.ok(pos>previous,part);
      assert.equal(pos,html.lastIndexOf(part));
      previous=pos;
    }
    for(const label of ['Playback position','Play','Replay','Playback speed','Loop','Mirror','Full screen']){
      assert.ok(html.includes('aria-label="'+label+'"'),label);
    }
    assert.doesNotMatch(html,/<video[^>]* controls/);
  }
});

test('use timing appropriate for each medium without invented word cues',()=>{
  const screens=examples.map(e=>render(e));
  assert.ok(screens[0].includes('Next frame')&&screens[1].includes('Next frame'));
  // Before video metadata arrives, moving between signs is still available.
  assert.ok(screens[2].includes('Next sign'));
  assert.ok(screens[3].includes('Forward 0.1 seconds'));
  assert.ok(screens[3].includes('bsl-player.html#'));
  assert.ok(screens[4].includes('Next letter'));
  const phrase=render(createElement(PhraseVideo,{title:'Example',url:'/reviewed.mp4'}));
  assert.match(phrase,/Playback speed/);
  assert.doesNotMatch(phrase,/ASL Signbank|signStrip|\/clips\//);
});

test('BSL honors shared playback preferences, including hidden labels',()=>{
  const html=render(createElement(BslPlayer,{entry:bslSpell('Emma')!,preferences:{speed:.5,mirror:true,gloss:false}}));
  assert.match(html,/scaleX\(-1\)/);
  assert.match(html,/value="0.5" selected/);
  assert.match(html,/aria-checked="false"/);
  assert.doesNotMatch(html,/signStrip/);
});
