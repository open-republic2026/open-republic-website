// Adds the translations filled in scripts/i18n/todo-fr.json and todo-pt.json to public/i18n/fr.json and pt.json.
// A value of "=" keeps that text in English on purpose (names of people and organisations, for example).
// Entries left empty are skipped, so you can merge a partly filled file. See scripts/i18n/README.md.
//
//   node scripts/i18n/merge.mjs
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

for (const lang of ['fr', 'pt']) {
  const todoPath = `scripts/i18n/todo-${lang}.json`;
  if (!existsSync(todoPath)) continue;
  const dictPath = `public/i18n/${lang}.json`;
  const dict = JSON.parse(readFileSync(dictPath, 'utf8'));
  const todo = JSON.parse(readFileSync(todoPath, 'utf8'));
  const same = new Set(dict.__same || []);
  let added = 0;
  let kept = 0;
  for (const [en, value] of Object.entries(todo)) {
    const v = (value || '').trim();
    if (!v) continue;
    if (v === '=') { same.add(en); kept++; } else { dict[en] = v; added++; }
    delete todo[en];
  }
  const out = { __patterns: dict.__patterns || [], __same: [...same].sort() };
  for (const k of Object.keys(dict).filter((k) => !k.startsWith('__')).sort()) out[k] = dict[k];
  // One entry per line, so changes are easy to review
  const lines = Object.entries(out).map(([k, v]) => JSON.stringify(k) + ':' + JSON.stringify(v));
  writeFileSync(dictPath, '{\n' + lines.join(',\n') + '\n}\n');
  writeFileSync(todoPath, JSON.stringify(todo, null, 1) + '\n');
  console.log(`${lang}: ${added} translations added, ${kept} kept in English, ${Object.keys(todo).length} still to do`);
}
