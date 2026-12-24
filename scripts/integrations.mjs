import fs from 'node:fs';
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
const {
  NEXT_PUBLIC_SUPABASE_URL: url,
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: key,
  SB_MATCH
} = process.env;
const imports = [];
const media = JSON.parse(fs.readFileSync('app/media.json'));
const takes = JSON.parse(fs.readFileSync('integrations/reviewed.json'));
for (const [id, take] of Object.entries(takes)) {
  if (!media[id] || !take.signerReview || !take.linguistReview || !take.license || !take.action || !/^\/takes\/[a-zA-Z0-9_-]+\.glb$/.test(take.path)) throw Error('Incomplete review record ' + id);
  if (createHash('sha256').update(fs.readFileSync('public' + take.path)).digest('hex') !== take.sha256) throw Error('Capture changed after review ' + id);
}
if (Object.keys(takes).length) imports.push("import './integrations/avatar.tsx'");
if (url || key) {
  if (!key?.startsWith('sb_publishable_') || !url?.startsWith('https://')) throw Error('Use HTTPS and the public sb_publishable_ key only');
  imports.push("import './integrations/cloud.ts'");
}
if (!imports.length) throw Error('No integration configured');
await build({
  stdin: {
    contents: imports.join(';') + ";window.dispatchEvent(new Event('sb-ready'))",
    resolveDir: process.cwd()
  },
  define: {
    'process.env.NEXT_PUBLIC_BASE_PATH': JSON.stringify(process.env.NEXT_PUBLIC_BASE_PATH || ''),
    SB_URL: JSON.stringify(url || ''),
    SB_KEY: JSON.stringify(key || ''),
    SB_GENERATE: String(process.env.SB_GENERATE === '1'),
    SB_MATCH: String(SB_MATCH === '1'),
    SB_TAKES: JSON.stringify(takes),
    'process.env.NODE_ENV': '"production"'
  },
  jsx: 'automatic',
  bundle: true,
  minify: true,
  outfile: 'public/integrations.js'
});
