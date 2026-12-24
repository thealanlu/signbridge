import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const reviews=JSON.parse(readFileSync('app/reviewed.json','utf8'));
const approved=new Set();
for(const row of reviews){
  assert.ok(row.english.trim() && !approved.has(row.english));
  assert.ok(row.deafReviewer?.trim() && row.linguist?.trim() && row.linguist!==row.deafReviewer);
  assert.ok(row.license?.trim() && row.notes?.trim() && row.credit?.trim());
  assert.ok(/^https:\/\//.test(row.source) && /^\d{4}-\d\d-\d\d$/.test(row.date));
  assert.ok(/^\/reviewed\/[a-z0-9-]+\.mp4$/.test(row.video));
  const video=readFileSync('public'+row.video);
  assert.equal(createHash('sha256').update(video).digest('hex'),row.sha256);
  // Changing the approved wording or signing notes also invalidates review.
  assert.equal(createHash('sha256').update(JSON.stringify([row.english,row.notes,row.sha256])).digest('hex'),row.revision);
  approved.add(row.english);
}
