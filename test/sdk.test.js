import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { compareDevices, getCapability, getMetadata, listDevices, listQuestions } from 'caniglass';
import { assess } from '../sdk/compare.js';

const site = JSON.parse(readFileSync(new URL('../dist/api/devices.json', import.meta.url), 'utf8'));

test('all lookups preserve the public API evidence, including gaps and conflicts', () => {
  assert.deepEqual(listQuestions(), site.questions);
  assert.deepEqual(listDevices().map(d => d.id), site.devices.map(d => d.id));
  assert.deepEqual(getMetadata().sourceCheck, site.source_check);
  assert.match(getMetadata().attribution, /CC BY 4.0/);
  for (const device of site.devices) {
    for (const q of site.questions) {
      assert.deepEqual(getCapability(device.id, q.id), {
        deviceId: device.id, questionId: q.id, checked: device.checked, ...device.questions[q.id],
      });
    }
  }
});

test('callers cannot mutate the catalog, quotes or metadata', () => {
  listDevices()[0].name = 'changed';
  listQuestions()[0].label = 'changed';
  getMetadata().sourceCheck.checked = 'changed';
  const first = site.devices[0];
  const q = Object.keys(first.questions).find(id => first.questions[id].facts?.length);
  getCapability(first.id, q).facts[0].quote = 'changed';
  assert.equal(listDevices()[0].name, first.name);
  assert.deepEqual(listQuestions(), site.questions);
  assert.deepEqual(getMetadata().sourceCheck, site.source_check);
  assert.deepEqual(getCapability(first.id, q).facts, first.questions[q].facts);
});

test('blocked, limited and uncertain reasons survive together', () => {
  assert.deepEqual(assess([
    ['a', 'partial'], ['b', 'conflicting'], ['c', 'unsupported'],
    ['d', 'no_hardware'], ['e', 'not_documented'], ['f', 'supported'],
  ]), { verdict: 'no', blocked: ['c', 'd'], limited: ['a'], unclear: ['b', 'e'] });
  assert.equal(assess([['future', 'unknown']]).verdict, 'partly');
  assert.equal(assess([['a', 'supported']]).verdict, 'yes');
});

test('SDK returns one verdict per device and preserves uncertainty', () => {
  const results = compareDevices(['display_draw', 'camera_frames']);
  assert.equal(results.length, site.devices.length);
  for (const d of site.devices) {
    const result = results.find(r => r.id === d.id);
    assert.deepEqual(result, { id: d.id, name: d.name, ...assess([
      ['display_draw', d.questions.display_draw.answer], ['camera_frames', d.questions.camera_frames.answer],
    ]) });
  }
});

test('invalid lookups, sparse or duplicate lists and informational rows fail closed', () => {
  for (const id of ['__proto__', 'constructor', '', null, {}, 'toString']) {
    assert.throws(() => getCapability(id, 'camera_frames'), RangeError);
    assert.throws(() => getCapability(site.devices[0].id, id), RangeError);
  }
  for (const needs of ['input', [], ['input', 'input'], ['display_pixels'], ['__proto__'], null, Array(1)]) {
    assert.throws(() => compareDevices(needs), RangeError);
  }
});
