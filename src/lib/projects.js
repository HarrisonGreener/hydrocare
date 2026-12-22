const n = {
  'the-harvey-project': ['The Harvey project', 'Indoor pool, East Sussex'], 'ballards-pool-cover': ['Ballard’s pool cover', 'Slatted solar cover'],
  'swimming-pool-plant-room-construction-ashdown-forest-east-sussex': ['Ashdown Forest', 'Plant room construction'],
  'swimming-pool-refurbishment-cooden-beach-east-sussex': ['Cooden Beach', 'Refurbishment, East Sussex'],
  'full-swimming-pool-refurbishment-rotherfield-east-sussex': ['Rotherfield', 'Full refurbishment, East Sussex'],
  'new-swimming-pool-construction-east-sussex': ['New pool, East Sussex', 'Construction'],
  'swimming-pool-refurbishment-and-repair-east-sussex': ['Refurbishment and repair', 'East Sussex'],
  'refurbished-fibreglass-pool': ['Fibreglass pool', 'Refurbishment'], 'the-big-reveal': ['The big reveal', 'Before and after'],
};
export const projectName = p => n[p.slug] || [p.h1, ''];
export const kind = p => (/indoor|harvey/i.test(p.slug) ? 'Indoor' : /refurb|reveal/i.test(p.slug) ? 'Renovation' : /new-/.test(p.slug) ? 'New pool' : 'Covers and plant');
