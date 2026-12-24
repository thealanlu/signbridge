import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { match, gloss, tips, catalog, alternatives, letters, spell, media, categories } from '../app/catalog';
test('all entries resolve, including aliases', () => {
  for (const e of catalog) for (const q of [e.title, ...e.aliases]) assert.equal(match(q), e, q);
  for (const q of ['What is your name?', 'Nice to meet you!', 'Thank you!', 'I am learning ASL.', 'Can you repeat that?']) assert.ok(match(q));
});
test('twelve populated categories', () => {
  assert.equal(categories.length, 12);
  categories.forEach((_, i) => assert.ok(catalog.some(e => e.cat === i)));
});
test('video tracks and cues for every supported sign', () => {
  const ids = new Set([...catalog.flatMap(e => e.ids), ...Object.values(alternatives), ...letters]);
  assert.equal(ids.size, Object.keys(media).length);
  for (const id of ids) {
    const clip = media[id];
    assert.ok(tips[id]);
    assert.ok(clip.fps > 20 && clip.seconds > 0 && clip.count > 0);
    const raw = readFileSync('public/clips/' + clip.file);
    assert.equal(raw.toString('ascii', 4, 8), 'ftyp');
    assert.ok(raw.includes('moov') && raw.includes('mdat'));
  }
});
test('spell all letters, retain repetitions, handle names', () => {
  assert.equal(letters.map(gloss).join(''), 'ABCDEFGHIJKLMNOPQRSTUVWXYZ');
  assert.deepEqual(match('My name is Anna!')!.ids.map(gloss), ['MY', 'NAME', 'A', 'N', 'N', 'A']);
  assert.equal(match('Spell water')!.spell, true);
  assert.equal(spell('A6'), null);
});
test('different intentions retain distinct meanings', () => {
  assert.deepEqual(match('HELLO, how are you?')!.ids.map(gloss), ['HELLO', 'HOW', 'YOU']);
  assert.deepEqual(match('Where is the restroom?')!.ids.map(gloss), ['BATHROOM', 'WHERE']);
  assert.notDeepEqual(match('I need water')!.ids, match('Do you want water?')!.ids);
  assert.deepEqual(match('No thanks!')!.ids, [512, 1198]);
});
test('never translate a partial match or unsupported sentence', () => {
  for (const s of ['I do not need water until tomorrow', 'abc', 'Where is the nurse?', 'no thank you but yes', 'I do not understand your question', 'I want ten apples', 'My name is Anne Marie', '']) assert.equal(match(s), null);
});
