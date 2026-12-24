import { readFileSync } from 'node:fs';
import { Script } from 'node:vm';
import assert from 'node:assert/strict';
const markup = readFileSync('SignBridge.html', 'utf8');
const meta = JSON.parse(readFileSync('app/media.json', 'utf8'));
const scripts = [...markup.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)];
assert.equal(scripts.length, Object.keys(meta).length + 1);
const files = new Map(scripts.slice(0, -1).map(([_, attrs, base64]) => [attrs.match(/id="([^"]+)"/)[1], Buffer.from(base64, 'base64')]));
for (const {
  file
} of Object.values(meta)) assert.ok(files.get(file)?.equals(readFileSync('public/clips/' + file)), file);
const js = scripts.at(-1)[2];
new Script(js);
assert.ok(markup.includes('data:image/svg+xml;base64,' + readFileSync('public/favicon.svg').toString('base64')));
assert.ok(js.includes('data:image/jpeg;base64,'));
assert.ok(markup.includes('data:image/webp;base64,'));
assert.ok(!js.includes('process.env.NEXT_PUBLIC'));
assert.ok(!markup.includes('<script src='));
console.log('Offline bundle verified:', files.size, 'matching videos, compiled JS, embedded poster and category art.');
