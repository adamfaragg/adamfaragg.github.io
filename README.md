Portfolio site, plain files, no build step. Open index.html through any static web host.

Two versions
- index.html is the journey, formal/index.html is the formal version. The buttons and the link at the top switch between them.
- Add ?to=Farida to either address for a personal "Welcome, Farida". The name is shown as text only and is never stored or sent.

Where things are
- Name on the site: js/projects.js (SITE.name). Browser title: <title> in both index.html files.
- Projects: PROJECTS in js/projects.js, one entry each, with a <main> page in index.html. To hide one, set show: false there.
- Software line on the ADLAA page: see the comment above the facts in index.html.
- Arabic: js/ar.js, one line for each sentence, English => Arabic. js/lang.js puts them in place.
- The building on the home page: js/building.js, with the pictures in reels/ (each .csv is a strip of pictures).
- The eight places to walk through: ROOMS in js/journey.js.
- The dive through the five worlds: js/deep.js, with js/pieces.js for the stones and img/rk-, world- and ink- for the pictures.
- Names signed on the ticket: the form's address is in js/projects.js (SITE.book). Leave form empty to switch it off.
- The puzzles: js/sand.js, js/cut.js, js/dusk.js, js/light.js, js/step.js. The ticket: js/ticket.js.

Free and openly licensed: three.js r160 (MIT), and the fonts Marcellus, Amiri, Instrument Sans and IBM Plex Sans Arabic (SIL Open Font License). Licence texts are in lib/licenses.txt.
City around ADLAA: map data © OpenStreetMap contributors (ODbL). Heights are estimated.
