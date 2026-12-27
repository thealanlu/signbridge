import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import Home from '../app/page';
import { Player } from '../app/player';
import { Learn } from '../app/learn';
import { catalog, media, spell } from '../app/catalog';
test('translator opens with a placeholder, empty value and no preset translation', () => {
  const html = renderToStaticMarkup(createElement(Home));
  assert.match(html, /<textarea[^>]*placeholder="Enter a word or sentence…"[^>]*><\/textarea>/);
  assert.match(html, /<button[^>]*disabled[^>]*>Translate /);
  assert.doesNotMatch(html, /Hello, how are you\?|<video\b|<iframe\b|Ready to sign|Ready to translate|Sign breakdown/);
  for (const str of ['Your translation will appear here', '0 / 20,000', 'Learn', 'Saved', 'Try a phrase', 'View library']) assert.ok(html.includes(str), str);
});
test('selecting a phrase provides real media and playback controls', () => {
  const html = renderToStaticMarkup(createElement(Player, { entry: catalog[0], compact: true }));
  for (const str of ['HELLO-482.mp4', 'Sign 1 of 3', 'Previous frame', 'Next frame', 'Loop', 'Replay', 'Mirror', 'Full screen', 'Playback speed']) assert.ok(html.includes(str), str);
  assert.ok(!html.includes('Rotate 3D signer'));
});
test('all catalog players resolve a real first clip, labels and sources', () => {
  for (const entry of catalog) {
    const html = renderToStaticMarkup(createElement(Player, {
      entry
    }));
    assert.ok(html.includes(media[entry.ids[0]].file));
    for (const id of entry.ids) assert.ok(html.includes('/gloss/' + id + '.html'));
  }
});
test('blind practice hides the gloss and manual alphabet is complete', () => {
  const html = renderToStaticMarkup(createElement(Player, {
    entry: spell('TEST')!,
    blind: true
  }));
  assert.ok(!html.includes('ASL gloss'));
  const learn = renderToStaticMarkup(createElement(Learn, {
    reviewed: [],
    mark: () => {},
    open: () => {}
  }));
  assert.ok(learn.includes('LETTER-A-493.mp4'));
  assert.ok(learn.includes('Recognition quiz'));
  assert.ok(learn.includes('>Z</button>'));
});
