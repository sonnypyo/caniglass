#!/usr/bin/env node
import { recommendDevices, compareDevices, getCapability, listDevices, listQuestions } from './index.js';
import { evidenceSources } from './compare.js';

const usage = `caniglass list [--json]
caniglass get DEVICE QUESTION [--json]
caniglass recommend --display --microphone [--json]
caniglass check --camera --display --microphone [--device ID] [--strict] [--json]
Requirements: ${listQuestions().filter(q => q.need).map(q => '--' + q.id.replaceAll('_', '-')).join(' ')}
Aliases: --camera = --camera-frames, --display = --display-draw.
With --strict, exit 1 if no selected device satisfies every requirement. Invalid input exits 2.`;

function main([command, ...args]) {
  if (!command || command === '--help' || command === 'help') return console.log(usage);
  function flag(name) {
    const i = args.indexOf(name);
    if (i < 0) return false;
    args.splice(i, 1);
    return true;
  }
  const json = flag('--json');
  if (command === 'list' && !args.length) {
    const rows = listDevices();
    return console.log(json ? JSON.stringify(rows) : rows.map(d => d.id + '\t' + d.name).join('\n'));
  }
  if (command === 'get' && args.length === 2) {
    const cell = getCapability(...args);
    return console.log(json ? JSON.stringify(cell) : [cell.answer + ' — ' + cell.summary,
      ...evidenceSources(cell, { includeSearches: true })].join('\n'));
  }
  if (!['check', 'recommend'].includes(command)) throw new RangeError(usage);
  const strict = flag('--strict');
  const index = args.indexOf('--device');
  const id = index < 0 ? null : args.splice(index, 2)[1];
  const aliases = new Map([['--camera', 'camera_frames'], ['--display', 'display_draw']]);
  const needs = args.map(key => {
    if (!/^--[a-z-]+$/.test(key)) throw new RangeError(usage);
    return aliases.get(key) ?? key.slice(2).replaceAll('-', '_');
  });
  if (command === 'recommend') {
    if (strict || id !== null) throw new RangeError(usage);
    const result = recommendDevices(needs);
    if (json) return console.log(JSON.stringify(result));
    console.log(result.exact + ' documented, ' + result.uncertain + ' partial or unclear, ' + result.excluded + ' blocked');
    for (const item of result.matches) {
      console.log(item.name + ' (' + item.verdict + ')');
      for (const detail of item.evidence) {
        console.log('  ' + detail.questionId + ' — ' + detail.answer + '  ' + detail.sources.join(' '));
      }
    }
    return;
  }
  const rows = compareDevices(needs).filter(d => id === null || d.id === id);
  if (!rows.length) throw new RangeError('Expected a device ID from caniglass list.');
  if (strict && !rows.some(d => d.verdict === 'yes')) process.exitCode = 1;
  if (json) return console.log(JSON.stringify(rows));
  for (const row of rows) {
    const reasons = ['blocked', 'limited', 'unclear'].filter(k => row[k].length)
      .map(k => k + '=' + row[k].join(','));
    console.log([row.verdict.padEnd(6), row.id, ...reasons].join('  '));
  }
}

try {
  main(process.argv.slice(2));
} catch (error) {
  if (!(error instanceof RangeError)) throw error;
  console.error(error.message);
  process.exitCode = 2;
}
