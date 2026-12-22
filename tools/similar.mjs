// How much copy do pages share? Percent of 5-word runs on each page that also appear on its closest sibling, with town names removed.
import fs from 'node:fs';
const names = /\b(brighton|hove|and hove|east grinstead|haywards heath|horsham|lewes|gatwick|kent|surrey|east sussex|west sussex|sussex|uckfield|crowborough|burgess hill|crawley|eastbourne|tunbridge wells|worthing|sevenoaks)\b/g;
export function table(t) { const g = {}; for (const k in t) { const w = t[k].toLowerCase().replace(/<[^>]+>/g, ' ').replace(/[^a-z ]/g, ' ').replace(names, ' ').split(/\s+/).filter(Boolean); g[k] = new Set(w.map((_, i) => w.slice(i, i + 5).join(' ')).slice(0, -4)); }
  return Object.keys(g).map(k => { let b = [0, '']; for (const j in g) if (j !== k) { let n = 0; for (const x of g[k]) if (g[j].has(x)) n++; const p = Math.round(100 * n / g[k].size); if (p > b[0]) b = [p, j]; } return [k, g[k].size, b[0], b[1]]; }); }
const p = JSON.parse(fs.readFileSync('src/data/pages.json')); const t = {}; for (const k in p) if (/builders|maintenance-|installation-|construction-surrey/.test(k)) t[k] = p[k].sections.map(s => s.html).join(' ');
if (process.argv[2] === 'new') { const A = (await import('../src/data/areas.js')).default; for (const a of A) t[a.slug] = [a.lead, ...a.sections.flat()].join(' '); }
console.table(table(t));
