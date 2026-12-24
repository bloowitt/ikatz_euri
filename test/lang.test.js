// Every language has every text, and everything the game asks for exists.
import { readFileSync } from 'node:fs';
import { TEXT, NAMES, pick, setLang, t } from '../src/lang.js';
import { HOUSE } from '../src/house.js';
import * as story from '../src/story.js';

let failed = false;
const check = (ok, text) => { failed ||= !ok; console.log(`${ok ? 'ok  ' : 'FAIL'} ${text}`); };
const keys = Object.keys(TEXT.en), read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
for (const [l, texts] of Object.entries(TEXT)) {
  const missing = keys.filter(k => !texts[k]?.trim()), extra = Object.keys(texts).filter(k => !keys.includes(k));
  check(!missing.length && !extra.length, `${l}: ${keys.length} texts ${missing} ${extra}`);
}
check(Object.keys(NAMES).join() === Object.keys(TEXT).join(), 'every language is in the menu');
const used = [...Object.keys(HOUSE), ...Object.values(story).filter(Array.isArray).flat().flatMap(s => s.think ?? []),
  ...[...read('index.html').matchAll(/data-(?:t|label)="(\w+)"/g)].map(m => m[1]), ...[...read('src/main.js').matchAll(/\bt\('(\w+)'\)/g)].map(m => m[1])];
const unknown = used.filter(k => !keys.includes(k)), idle = keys.filter(k => !used.includes(k));
check(!unknown.length, `every text the game uses exists ${unknown}`);
check(!idle.length, `no leftover texts ${idle}`);
check(pick(['es-MX', 'en']) === 'es' && pick(['ja', 'fr-CA']) === 'fr' && pick(['ja']) === 'en' && pick(['constructor']) === 'en' && pick([]) === 'en', 'picks the first language we have, or English');
setLang('es'); check(HOUSE.kitchen.name === 'Cocina' && t('nothing') === 'nothing', 'rooms change language too');
process.exit(failed ? 1 : 0);
