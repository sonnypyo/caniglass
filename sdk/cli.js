#!/usr/bin/env node
import { compareDevices, getCapability, listDevices, listQuestions } from './index.js';

const usage = `caniglass list [--json]
caniglass get DEVICE QUESTION [--json]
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
      ...(cell.facts ?? []).map(f => f.source), ...(cell.not_found ?? []).flatMap(n => n.searched)].join('\n'));
  }
  if (command !== 'check') throw new RangeError(usage);
  const strict = flag('--strict');
  const index = args.indexOf('--device');
  const id = index < 0 ? null : args.splice(index, 2)[1];
  const aliases = new Map([['--camera', 'camera_frames'], ['--display', 'display_draw']]);
  const needs = args.map(key => {
    if (!/^--[a-z-]+$/.test(key)) throw new RangeError(usage);
    return aliases.get(key) ?? key.slice(2).replaceAll('-', '_');
  });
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
