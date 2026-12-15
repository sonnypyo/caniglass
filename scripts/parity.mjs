// Compare all selectable rows, then every requirement together.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { compareDevices, listQuestions, recommendDevices } from '../sdk/index.js';

const ids = listQuestions().filter(q => q.need).map(q => q.id);
const inputs = [...ids.map(id => [id]), ids];
const expected = inputs.flatMap(compareDevices);
const python = execFileSync(process.env.PYTHON || 'python3', ['-c', [
  'import caniglass, json, sys',
  'print(json.dumps([r for keys in json.load(sys.stdin) for r in caniglass.compare_devices(keys)]))',
].join('\n')], { input: JSON.stringify(inputs), encoding: 'utf8' });
assert.deepEqual(JSON.parse(python), expected);
const recommendations = execFileSync(process.env.PYTHON || 'python3', ['-c', [
  'import caniglass, json, sys',
  'print(json.dumps([caniglass.recommend_devices(keys, 10) for keys in json.load(sys.stdin)]))',
].join('\n')], { input: JSON.stringify(inputs), encoding: 'utf8' });
assert.deepEqual(JSON.parse(recommendations), inputs.map(keys => recommendDevices(keys, 10)));
console.log('Matched ' + inputs.length + ' ranked shortlists across JavaScript and Python.');
const kotlin = execFileSync('java', ['-cp', process.argv[2], 'CheckKt'], { encoding: 'utf8' });
const lines = expected.map(d => [d.id, d.verdict, d.blocked, d.limited, d.unclear].join('|'));
assert.deepEqual(kotlin.trim().split(/\r?\n/), lines);
console.log('Matched ' + expected.length + ' comparisons across JavaScript, Python and Kotlin.');
