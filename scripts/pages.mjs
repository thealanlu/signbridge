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
for(const name of ['/_next/static/', '/favicon.svg', '/favicon-32.png', '/apple-touch-icon.png', '/hello.jpg', '/topics.webp', '/signbank.json', '/clips/HELLO-482.mp4']){
  if(name==='/signbank.json'){assert.ok(existsSync('out'+name));continue}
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
