// Small index for the site search in the header
import areas from '../data/areas.js'; import { guides } from '../data/guides.js'; import pages from '../data/pages.json'; import posts from '../data/posts.json'; import life from '../data/lifestyle.json'; import projects from '../data/projects.json'; import { shop } from '../lib/content.js'; import { projectName } from '../lib/projects.js';
const own = new Set(areas.map(a => a.slug)); const skip = /^(home|lifestyle|our-shop|swimming-pool-(builders|maintenance)-)/;
export const GET = () => new Response(JSON.stringify([
  ['Book a visit', '/book-a-visit/', 'Page', 'Tell us the job and when suits you.', 'appointment quote contact'], ['Build your pool', '/build-your-pool/', 'Page', 'Try shapes, sizes and finishes in 3D.', 'design planner builder 3d visualiser configurator'], ['What to expect', '/what-to-expect/', 'Page', 'What happens when you book a new pool, and how long it takes.', 'process timeline how long steps stages design build'], ['Shop', '/our-shop/', 'Page', 'Robot cleaners, heat pumps, swim jets, furniture and gifts.', 'buy chemicals'], ['Projects', '/portfolio/', 'Page', 'Pools we’ve built and renovated.', 'gallery portfolio'], ['Help centre', '/help/', 'Page', 'Answers for pool and hot tub owners.', 'advice'], ['Reviews', '/reviews/', 'Page', 'What customers say on Google.', 'testimonials customers'], ['Where we work', '/areas/', 'Page', 'Sussex, Surrey and Kent.', 'areas towns'],
  ...areas.map(a => [a.h1, `/${a.slug}/`, a.kind === 'topic' ? 'Service' : 'Area', a.desc, (a.places || []).join(' ')]),
  ...Object.entries(pages).filter(([s]) => !own.has(s) && (!skip.test(s) || /kent|brighton-hove/.test(s))).map(([s, p]) => [p.h1, `/${s}/`, /policy|terms/.test(s) ? 'Policy' : 'Page', p.desc, s.replace(/-/g, ' ')]),
  ...shop.map(p => [p.name, `/product/${p.slug}/`, 'Shop', p.blurb, p.cat]),
  ...projects.map(p => [projectName(p)[0], `/portfolio/${p.slug}/`, 'Project', projectName(p)[1], p.h1]),
  ...guides.map(g => [g.h1, `/help/${g.slug}/`, 'Guide', g.desc, '']),
  ...[...posts, ...life.map(l => ({ ...l, life: 1 }))].map(p => [p.h1, `/${p.life ? 'lifestyle' : 'news'}/${p.slug}/`, 'Article', p.desc, '']),
]), { headers: { 'Content-Type': 'application/json' } });
