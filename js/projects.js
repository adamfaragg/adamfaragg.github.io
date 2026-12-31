/* The name shown on the site: change it here once. */
globalThis.SITE = { name: 'Adam Farag',
  // Names signed on the ticket go to this Google Form. Leave form empty to switch it off.
  book: { form: 'https://docs.google.com/forms/d/e/1FAIpQLSdPTf5jpWeO7e8dnPKh8CmnEmVkfafBsQ8BXu_LbFfBp5sJMA/formResponse', field: 'entry.542784632' } };

/* Projects after the main one, in order. To hide one everywhere (its card, its page and the links to it), set show: false.
   page: the id of its <main> in index.html. */
globalThis.PROJECTS = [
  { show: true, hash: 'working-drawings', page: 'working', title: 'Working drawings', kind: 'A two-storey building, down to the staircase and door details',
    img: 'img/wd-card.webp', alt: 'Section through a staircase' },
  { show: true, hash: 'eagle-air', page: 'eagle', title: 'Eagle Air', kind: 'Sportswear shop concept, internship project at Talaat Mostafa Group. Image: concept visualisation.',
    img: 'img/eagle-inside.webp', alt: 'Inside the Eagle Air shop' },
  { show: true, hash: 'light-studies', page: 'light', title: 'Light and shadow studies', kind: 'Handmade models, Visual Design 1',
    img: 'img/fold-card.webp', alt: 'A folded paper relief photographed at 9:00, 1:00 and 5:00' },
  { show: true, hash: 'hand-drawings', page: 'hand', title: 'Hand drawings', kind: 'Four sheets in pencil',
    img: 'img/hand-arc.webp', alt: 'Drawing of the Arc de Triomphe' },
].filter(p => p.show);
