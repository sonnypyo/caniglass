import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { listDevices, listQuestions, getCapability, compareDevices } from 'caniglass';

const run = (path, args, env = {}) => spawnSync(process.execPath, [path, ...args], { encoding: 'utf8', env });
const cli = (...args) => run('sdk/cli.js', args);

test('get prints each source once, including both sides of conflicting evidence', () => {
  const args = ['meta-ray-ban-display', 'camera_frames'];
  const cell = getCapability(...args);
  const result = cli('get', ...args);
  assert.equal(result.status, 0);
  const [, ...urls] = result.stdout.trimEnd().split('\n');
  const expected = new Set([
    ...cell.facts.map(f => f.source),
    ...cell.conflicts.flatMap(({ a, b }) => [a.source, b.source]),
    ...cell.not_found.flatMap(n => n.searched),
  ]);
  assert.deepEqual(new Set(urls), expected);
  assert.equal(urls.length, expected.size);
  assert.deepEqual(JSON.parse(cli('get', ...args, '--json').stdout), cell);
});

test('CLI outputs SDK JSON and keeps ambiguous answers out of strict matches', () => {
  assert.deepEqual(JSON.parse(cli('list', '--json').stdout), listDevices());
  assert.deepEqual(JSON.parse(cli('get', 'mentra-live', 'camera_photo', '--json').stdout),
    getCapability('mentra-live', 'camera_photo'));
  assert.deepEqual(JSON.parse(cli('check', '--camera', '--display', '--microphone', '--json').stdout),
    compareDevices(['camera_frames', 'display_draw', 'microphone']));
  assert.equal(cli('check', '--camera', '--strict', '--device', 'mentra-live').status, 0);
  assert.equal(cli('check', '--camera', '--strict', '--device', 'brilliant-labs-halo').status, 1);
  for (const args of [[], ['--camera', '--device'], ['--nope'], ['--camera', '--camera-frames']]) {
    assert.equal(cli('check', ...args).status, 2);
  }
});

test('action catalog tracks every answer and invalid input fails closed', () => {
  const catalog = JSON.parse(readFileSync('action/catalog.json', 'utf8'));
  const questions = listQuestions();
  assert.deepEqual(catalog.needs, questions.filter(q => q.need).map(q => q.id));
  assert.deepEqual(catalog.devices.map(d => d.id), listDevices().map(d => d.id));
  for (const { id, answers } of catalog.devices) {
    for (const q of questions) assert.equal(answers[q.id], getCapability(id, q.id).answer);
  }
  const action = (id, requirements, strict = 'true') =>
    run('action/check.js', [], { DEVICE_ID: id, REQUIREMENTS: requirements, STRICT_MODE: strict });
  assert.equal(action('mentra-live', 'camera_frames, microphone').status, 0);
  assert.equal(action('mentra-live', 'display_draw').status, 1);
  assert.equal(action('mentra-live', 'display_draw', 'false').status, 0);
  assert.equal(action('mentra-live', 'input,input').status, 2);
  assert.equal(action('mentra-live', 'display_pixels').status, 2);
  assert.equal(action('mentra-live\n::warning::', 'input').status, 2);
});
