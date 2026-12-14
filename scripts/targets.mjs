import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './lib.mjs';

export function buildTargets(questions, devices) {
  const needs = questions.filter(q => q.need).map(q => q.id);
  const rows = devices.map(({ id, questions: cells }) => ({
    id, answers: Object.fromEntries(questions.map(q => [q.id, cells[q.id].answer])),
  }));
  const catalog = { needs, devices: rows };
  writeFileSync(join(ROOT, 'action/catalog.json'), JSON.stringify(catalog, null, 2) + '\n');

  const python = join(ROOT, 'python/src/caniglass');
  mkdirSync(python, { recursive: true });
  for (const file of ['dist/api/devices.json', 'LICENSE-DATA.md', 'LICENSE']) {
    copyFileSync(join(ROOT, file), join(python, file.split('/').at(-1)));
  }

  // Only validated slugs and enum values are emitted as Kotlin literals.
  const kotlin = join(ROOT, 'dist/kotlin');
  mkdirSync(kotlin, { recursive: true });
  const entries = rows.map(row => {
    const values = Object.entries(row.answers).map(([key, value]) => `"${key}" to "${value}"`);
    return `    "${row.id}" to mapOf(${values.join(', ')})`;
  });
  writeFileSync(join(kotlin, 'Catalog.kt'), [
    'package io.github.sonnypyo.caniglass',
    'internal val needs = setOf(' + needs.map(q => JSON.stringify(q)).join(', ') + ')',
    'internal val catalog = mapOf(', entries.join(',\n'), ')', '',
  ].join('\n'));
}
