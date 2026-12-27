import {createHash} from 'node:crypto'
import './review.mjs'
import { spawnSync } from 'node:child_process'
import { existsSync, writeFileSync, readFileSync, copyFileSync } from 'node:fs'
import { strict as assert } from 'node:assert'

const basePath = '/signbridge'
const result = spawnSync(process.execPath, ['node_modules/next/dist/bin/next','build','--webpack'], {
  env: {...process.env, NEXT_PUBLIC_BASE_PATH: basePath}, stdio: 'inherit'
})
if (result.status !== 0) process.exit(result.status || 1)
writeFileSync('out/.nojekyll','')
copyFileSync('SOURCES.md','out/SOURCES.md')
copyFileSync('NOTICE','out/NOTICE')
copyFileSync('LICENSE','out/LICENSE')
const html=readFileSync('out/index.html','utf8')
assert.match(html, /<textarea[^>]*placeholder="Enter a word or sentence…"[^>]*><\/textarea>/)
assert.doesNotMatch(html, /<video\b|<iframe\b|\/hello\.jpg|\/clips\/HELLO-482\.mp4/)
for (const asset of ['signbank.json','hello.jpg','clips/HELLO-482.mp4']) assert.ok(existsSync('out/'+asset),asset)
for(const name of ['/_next/static/', '/favicon.svg', '/favicon-32.png', '/apple-touch-icon.png', '/topics.webp']){
  assert.ok(html.includes(basePath + name), 'Missing base path for '+name)
}
for (const [,p] of html.matchAll(/(?:src|href)="(\/[^"]+)"/g)) {
  assert.ok(p.startsWith(basePath+'/'),p)
  assert.ok(existsSync('out'+p.slice(basePath.length).split('?')[0]),p)
}
for(const item of Object.values(JSON.parse(readFileSync('app/media.json','utf8')))) {
  assert.ok(existsSync('out/clips/'+item.file), item.file)
}
console.log('GitHub Pages paths and clips verified.')
// Confirm each encoded front view has the expected number of samples.
// The encoder produces one silent AVC track per sign, with a fast-start header.
const cslRows=JSON.parse(readFileSync('app/csl-data.json','utf8'))
assert.equal(cslRows.length,6707)
for(const [id,[,,count]] of cslRows.entries()){
  const path='out/csl/'+String(id).padStart(4,'0')+'.mp4'
  const buffer=readFileSync(path)
  const size=buffer.indexOf('stsz')
  assert.ok(size>0 && buffer.indexOf('avc1')>0 && buffer.indexOf('moov')<buffer.indexOf('mdat'),path)
  assert.equal(buffer.readUInt32BE(size+12),count,path)
  const body=buffer.indexOf('mdat'),timing=buffer.indexOf('mdhd')
  assert.ok(body>4 && timing>4,path)
  assert.equal(buffer.readUInt32BE(body-4)+body-4,buffer.length,path)
  assert.equal(buffer.readUInt32BE(timing+20)*5,buffer.readUInt32BE(timing+16)*count,path)
}
console.log('CSL sample counts verified for all',cslRows.length,'recordings.')
assert.ok(existsSync('out/bsl-player.html'))
for (const letter of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') {
  const png=readFileSync('out/bsl/'+letter+'.png')
  assert.equal(png.readUInt32BE(0),0x89504e47)
  assert.equal(png.readUInt32BE(16),250)
}
const bslNumbers=JSON.parse(readFileSync('app/bsl-numbers.json','utf8'))
assert.equal(Object.keys(bslNumbers).length,10)
for(const sign of Object.keys(bslNumbers)){
  const webm=readFileSync('out/bsl/'+sign+'.webm')
  assert.equal(webm.readUInt32BE(0),0x1a45dfa3)
  assert.ok(webm.includes('V_VP8')||webm.includes('V_VP9'))
}
console.log('BSL player, number videos and alphabet images verified.')

for (const lang of ['lsf','auslan']) {
  const rows=JSON.parse(readFileSync('app/'+lang+'-data.json','utf8'))
  assert.equal(new Set(rows.map(row=>row.id)).size,rows.length)
  for(const {id,sha256} of rows){
    const path='out/'+lang+'/'+id+'.mp4'
    const bytes=readFileSync(path)
    assert.ok(bytes.includes('avc1') && bytes.includes('moov'),path)
    assert.equal(createHash('sha256').update(bytes).digest('hex'),sha256,path)
  }
  console.log(lang,rows.length,'recordings verified.')
}
