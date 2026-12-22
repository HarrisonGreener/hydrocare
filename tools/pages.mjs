// Makes a copy of the build that works from a sub-folder, for the GitHub Pages preview.
// Usage: npm run build, then node tools/pages.mjs   (writes to preview/)
import fs from 'node:fs'; import path from 'node:path';
const BASE = '/hydrocare', HOST = 'https://harrisongreener.github.io', OUT = 'preview';
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
fs.rmSync(OUT, { recursive: true, force: true }); fs.cpSync('dist', OUT, { recursive: true });
for (const f of walk(OUT)) {
  if (!/\.(html|css|js)$/.test(f)) continue;
  let t = fs.readFileSync(f, 'utf8');
  t = t.replace(/url\((["']?)\/(?!\/)/g, `url($1${BASE}/`);
  if (!f.endsWith('.css')) t = t
    .replace(/\b(href|src|action|poster)="\/(?!\/)/g, `$1="${BASE}/`)
    .replace(/(content="\d+;\s*url=)\/(?!\/)/g, `$1${BASE}/`)
    .replace(/((?:&quot;|&#34;)img(?:&quot;|&#34;):(?:&quot;|&#34;))\//g, `$1${BASE}/`)
    .replace(/(href:\s*["'\`])\/(?!\/)/g, `$1${BASE}/`)
    .replace(/(<meta property="og:(?:image|url)" content=")https:\/\/www\.hydrocare\.co\.uk/g, `$1${HOST}${BASE}`);
  fs.writeFileSync(f, t);
}
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
console.log('preview ready', walk(OUT).length, 'files');
