import { build } from 'esbuild';
import fs from 'node:fs';
const data = file => fs.readFileSync('public/' + file).toString('base64');
const {
  outputFiles
} = await build({
  stdin: {
    contents: `import {createRoot} from 'react-dom/client';import App from './app/page';createRoot(document.getElementById('root')).render(<App/>);`,
    resolveDir: process.cwd(),
    loader: 'tsx'
  },
  define: {
    'process.env.NEXT_PUBLIC_BASE_PATH': '""',
    'process.env.NEXT_PUBLIC_MEDIA_ROOT': '""',
    'process.env.NODE_ENV': '"production"',
    'process.env.NEXT_PUBLIC_INTEGRATIONS': '"disabled"'
  },
  bundle: true,
  write: false,
  minify: true,
  jsx: 'automatic',
  target: 'es2022'
});
const js = outputFiles[0].text.replaceAll('/topics.webp','data:image/webp;base64,'+data('topics.webp')).replaceAll('/hello.jpg', 'data:image/jpeg;base64,' + data('hello.jpg')).replace(/<\/script/gi, '<\\/script');
const css = fs.readdirSync('out/_next/static/css').map(f => fs.readFileSync('out/_next/static/css/' + f, 'utf8')).join('\n');
const clips = fs.readdirSync('public/clips').filter(f => f.endsWith('.mp4')).map(f => `<script type="application/octet-stream" id="${f}">${data('clips/' + f)}</script>`).join('');
const loader = `window.sbIndex=${fs.readFileSync('public/signbank.json','utf8').replaceAll('<','\\u003c')};const clips=new Map();window.sbMedia=function(name){if(!clips.has(name)){const el=document.getElementById(name);const bytes=Uint8Array.from(atob(el.textContent),c=>c.charCodeAt(0));clips.set(name,URL.createObjectURL(new Blob([bytes],{type:'video/mp4'})));el.remove()}return clips.get(name)};`;
fs.writeFileSync('SignBridge.html', `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>SignBridge | ASL, BSL & Chinese Sign Language</title><link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,${data('favicon.svg')}"><style>${css}</style></head><body><div id="root"></div><noscript>Enable JavaScript to use SignBridge.</noscript>${clips}<script>${loader}${js}</script></body></html>`);
