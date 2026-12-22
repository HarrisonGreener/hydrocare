const n = {
  'the-harvey-project': ['The Harvey project', 'Indoor pool, East Sussex'], 'ballards-pool-cover': ['Ballard’s pool cover', 'Slatted solar cover'],
  'swimming-pool-plant-room-construction-ashdown-forest-east-sussex': ['Ashdown Forest', 'Plant room construction'],
  'swimming-pool-refurbishment-cooden-beach-east-sussex': ['Cooden Beach', 'Refurbishment, East Sussex'],
  'full-swimming-pool-refurbishment-rotherfield-east-sussex': ['Rotherfield', 'Full refurbishment, East Sussex'],
  'new-swimming-pool-construction-east-sussex': ['New pool, East Sussex', 'Construction'],
  'swimming-pool-refurbishment-and-repair-east-sussex': ['Refurbishment and repair', 'East Sussex'],
  'refurbished-fibreglass-pool': ['Fibreglass pool', 'Refurbishment'], 'the-big-reveal': ['Countryside pool', 'Roman steps and stone paving'],
};
export const projectName = p => n[p.slug] || [p.h1, ''];
export const kind = p => (/indoor|harvey/i.test(p.slug) ? 'Indoor' : /refurb|reveal/i.test(p.slug) ? 'Renovation' : /new-/.test(p.slug) ? 'New pool' : 'Covers and plant');

// Who each job was for, taken from the project write-ups. To tie a Google review to a job, add "project": "<project slug>" to it in reviews.json.
const c = {
  'full-swimming-pool-refurbishment-rotherfield-east-sussex': 'They’d bought a house with a pool nobody had touched in years, and wanted a garden they could use again.',
  'the-harvey-project': 'A Brighton customer whose indoor pool had been started by another company. They wanted a warm, relaxed place that families could hire for children’s swimming.',
  'swimming-pool-refurbishment-cooden-beach-east-sussex': 'Their first contractor went into administration halfway through. The pool supplier recommended us to finish the job.',
  'swimming-pool-plant-room-construction-ashdown-forest-east-sussex': 'They had a new pool built by someone else, and needed a plant room and the finishing touches.',
  'swimming-pool-refurbishment-and-repair-east-sussex': 'The owners let their farmhouse on Airbnb. They needed the leaks fixed with no sign that anyone had been.',
  'new-swimming-pool-construction-east-sussex': 'They were building a brand new pool. We advised on the build and did the technical pool work.',
  'refurbished-fibreglass-pool': 'The owners couldn’t believe how blue the water looks in a pool this pale.',
  'the-big-reveal': 'A customer with a home in the country. Their finished pool has become a real conversation piece.',
};
export const customer = p => c[p.slug];
