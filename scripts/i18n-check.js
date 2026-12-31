#!/usr/bin/env node

/**
 * i18n key check: every locale must have the same keys as en.json, with no empty values and the
 * same {{placeholders}}.
 *
 * Plural keys (`count_one`, `count_other`, ...) are compared as one key, because each language
 * needs its own set of forms: English has two, Arabic has six.
 *
 * Usage: npm run i18n:check
 */

const fs = require('fs');
const path = require('path');

const LOCALES_DIR = path.resolve(__dirname, '..', 'src', 'i18n', 'locales');
const BASE = 'en';
const PLURAL_SUFFIX = /_(zero|one|two|few|many|other)$/;

function flatten(node, prefix = '') {
  return Object.entries(node).flatMap(([key, value]) => {
    const full = prefix ? `${prefix}.${key}` : key;
    return value !== null && typeof value === 'object' ? flatten(value, full) : [[full, value]];
  });
}

const pluralBase = (key) => key.replace(PLURAL_SUFFIX, '');

function load(locale) {
  const entries = flatten(
    JSON.parse(fs.readFileSync(path.join(LOCALES_DIR, `${locale}.json`), 'utf-8'))
  );
  const values = new Map(entries);
  // `x_one` is a plural only when `x_other` exists, so ordinary keys ending in "_one" are safe.
  const isPlural = (key) => PLURAL_SUFFIX.test(key) && values.has(`${pluralBase(key)}_other`);
  const groups = new Map();
  for (const [key, value] of entries) {
    const name = isPlural(key) ? pluralBase(key) : key;
    groups.set(name, {
      plural: isPlural(key),
      forms: { ...groups.get(name)?.forms, [key]: value },
    });
  }
  return groups;
}

const placeholders = (text) =>
  (String(text).match(/{{\s*[\w.]+/g) ?? []).map((p) => p.slice(2).trim());

function compare(base, other, locale) {
  const problems = [];
  for (const name of base.keys()) if (!other.has(name)) problems.push(`missing: ${name}`);
  for (const [name, { plural, forms }] of other) {
    const reference = base.get(name);
    if (!reference) {
      problems.push(`not in ${BASE}.json: ${name}`);
      continue;
    }
    if (reference.plural !== plural)
      problems.push(`plural forms differ from ${BASE}.json: ${name}`);
    if (plural) {
      for (const form of new Intl.PluralRules(locale).resolvedOptions().pluralCategories) {
        if (!(`${name}_${form}` in forms)) problems.push(`missing plural form: ${name}_${form}`);
      }
    }
    const allowed = new Set(Object.values(reference.forms).flatMap(placeholders));
    const used = new Set(Object.values(forms).flatMap(placeholders));
    for (const p of used) if (!allowed.has(p)) problems.push(`unknown {{${p}}}: ${name}`);
    for (const p of allowed) if (!used.has(p)) problems.push(`{{${p}}} is not used: ${name}`);
    for (const [key, value] of Object.entries(forms)) {
      if (String(value).trim() === '') problems.push(`empty: ${key}`);
    }
  }
  return problems;
}

const base = load(BASE);
const locales = fs
  .readdirSync(LOCALES_DIR)
  .filter((file) => file.endsWith('.json'))
  .map((file) => path.basename(file, '.json'));

let failed = false;
for (const locale of locales) {
  const problems = compare(base, load(locale), locale);
  if (problems.length > 0) failed = true;
  console.log(`${problems.length > 0 ? '✗' : '✓'} ${locale}.json (${problems.length} problems)`);
  problems.forEach((problem) => console.log(`    - ${problem}`));
}
process.exit(failed ? 1 : 0);
