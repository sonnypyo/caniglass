// Checks every device file against the rules. Run with: npm run validate
import { readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import { ROOT, loadDevices, loadQuestions, quotesOf, wordCount } from './lib.mjs';

const schema = JSON.parse(readFileSync(join(ROOT, 'schema/device.schema.json'), 'utf8'));
const ajv = new Ajv({ allErrors: true });
addFormats(ajv);
const validateSchema = ajv.compile(schema);

const questionIds = loadQuestions().map((q) => q.id);
const today = new Date().toISOString().slice(0, 10);
const NEEDS_FACT = ['supported', 'partial', 'unsupported', 'no_hardware', 'info'];
const MAX_QUOTE_WORDS = 25;
const problems = [];
const seen = new Set();
if (!questionIds.length || new Set(questionIds).size !== questionIds.length) {
  problems.push('data/questions.yaml: supply at least one question and use distinct IDs');
}
for (const id of questionIds) {
  if (typeof id !== 'string' || !/^[a-z][a-z0-9_]*$/.test(id)) {
    problems.push('data/questions.yaml: expected lowercase IDs with letters, digits or underscores');
  }
}

for (const { file, ...device } of loadDevices()) {
  const fail = (message) => problems.push(`${file}: ${message}`);

  if (!validateSchema(device)) {
    for (const err of validateSchema.errors) {
      const extra = err.params?.additionalProperty ? ` "${err.params.additionalProperty}"` : '';
      const allowed = err.params?.allowedValues ? ` (${err.params.allowedValues.join(', ')})` : '';
      fail(`${err.instancePath || '(top level)'} ${err.message}${extra}${allowed}`);
    }
    continue;
  }
  if (device.id !== basename(file, '.yaml')) fail(`id "${device.id}" must match the file name`);
  if (seen.has(device.id)) fail(`duplicate id "${device.id}"`);
  seen.add(device.id);
  if (device.checked > today) fail('checked date is in the future');

  for (const id of questionIds) {
    if (!device.questions[id]) fail(`missing question "${id}". Every device answers every question, even if the answer is not_documented`);
  }
  for (const [id, cell] of Object.entries(device.questions)) {
    const at = `questions.${id}`;
    if (!questionIds.includes(id)) fail(`${at} is not a question in data/questions.yaml`);
    if (NEEDS_FACT.includes(cell.answer) && !cell.facts?.length) fail(`${at} answers "${cell.answer}", so it needs at least one quoted fact`);
    if (cell.answer === 'not_documented' && !cell.not_found?.length) fail(`${at} says not_documented, so list what you looked for and where under not_found`);
    if (cell.answer === 'conflicting' && !cell.conflicts?.length) fail(`${at} says conflicting, so quote both sides under conflicts`);
    if (cell.tested?.date > today) fail(`${at}.tested.date is in the future`);
  }
  for (const q of quotesOf(device)) {
    if (wordCount(q.quote) > MAX_QUOTE_WORDS) fail(`${q.key} quote is ${wordCount(q.quote)} words. Keep quotes to ${MAX_QUOTE_WORDS} words or fewer`);
  }
}

if (problems.length) {
  console.error(`\n${problems.length} problem(s) found:\n`);
  for (const p of problems) console.error(`  ✕ ${p}`);
  console.error('\nSee CONTRIBUTING.md for the file format.\n');
  process.exit(1);
}
console.log(`✓ ${seen.size} device files are valid`);
