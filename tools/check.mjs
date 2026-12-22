// Checks the build: old URLs still resolve, internal links and images exist, one h1 per page, titles and descriptions present.
// Usage: node tools/check.mjs [file with "type url" lines]
import fs from 'node:fs'; import path from 'node:path';
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const pages = walk('dist').filter(f => f.endsWith('.html')); const ok = u => { u = decodeURI(u.split(/[?#]/)[0]); return fs.existsSync('dist' + u + (u.endsWith('/') ? 'index.html' : '')); };
const bad = {}; const titles = {};
for (const f of pages) { const t = fs.readFileSync(f, 'utf8'); if (/http-equiv="refresh"/.test(t)) continue;
  for (const m of t.matchAll(/(?:href|src)="(\/[^"]*)"/g)) if (!ok(m[1])) (bad[m[1]] ||= []).push(f);
  const h = (t.match(/<h1/g) || []).length; if (h !== 1 && !f.includes('book-a-visit')) console.log('h1 x' + h, f); if (!/<meta name="description" content="[^"]+/.test(t)) console.log('no description', f);
  const ti = t.match(/<title>(.*?)<\/title>/)?.[1]; (titles[ti] ||= []).push(f); }
for (const k in titles) if (titles[k].length > 1) console.log('duplicate title', k, titles[k]);
for (const k in bad) console.log('broken', k, bad[k].length, bad[k][0]);
if (process.argv[2]) { const u = fs.readFileSync(process.argv[2], 'utf8').trim().split(/\s*\n/).map(l => new URL(l.split(' ').pop()).pathname); const miss = u.filter(x => !ok(x)); console.log('old URLs', u.length, 'missing', miss); }
console.log('checked', pages.length);
