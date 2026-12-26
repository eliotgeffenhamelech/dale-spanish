import fs from 'fs'; import { torito } from '../js/art.js';
fs.writeFileSync('icons/icon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" rx="44" fill="#1b3fb8"/><g transform="translate(14 18) scale(.86)">${torito().replace(/<svg[^>]*>|<\/svg>/g, '')}</g></svg>`);
