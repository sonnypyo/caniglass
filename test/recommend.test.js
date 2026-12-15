import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { compareDevices, listQuestions, getCapability, recommendDevices } from 'caniglass';
import { shortlist } from '../sdk/compare.js';

const needs = listQuestions().filter(q => q.need).map(q => q.id);

test('all single and paired requirements preserve evidence and exclude blockers', () => {
  for (const first of needs) for (const second of needs) {
    const requirements = [...new Set([first, second])];
    const data = recommendDevices(requirements, 10);
    const rows = compareDevices(requirements);
    assert.equal(data.exact, rows.filter(r => r.verdict === 'yes').length);
    assert.equal(data.excluded, rows.filter(r => r.verdict === 'no').length);
    assert.equal(data.exact + data.uncertain + data.excluded, rows.length);
    assert.equal(data.matches.length, Math.min(10, rows.length - data.excluded));
    let previous = Infinity;
    for (const row of data.matches) {
      assert.notEqual(row.verdict, 'no');
      assert.equal(row.verdict, rows.find(d => d.id === row.id).verdict);
      assert.ok(row.supported <= previous);
      previous = row.supported;
      for (const item of row.evidence) {
        const value = getCapability(row.id, item.questionId);
        assert.equal(item.tested, !!value.tested);
        assert.equal(item.answer, value.answer);
        if (item.answer === 'supported') assert.ok(item.sources.length);
      }
    }
  }
});

test('unknowns stay uncertain and the empty shortlist never suggests blocked devices', () => {
  const questions = [{ id: 'motion', need: 'Motion' }];
  const row = (id, answer) => ({ id, questions: { motion: { answer } } });
  const blocked = row('bad', 'unsupported');
  const catalog = { questions, devices: [blocked] };
  assert.deepEqual(shortlist(catalog, ['motion']).matches, []);
  catalog.devices.push(row('a', 'conflicting'), row('z', 'partial'), row('b', 'partial'));
  const result = shortlist(catalog, ['motion']);
  assert.equal(result.exact, 0);
  assert.deepEqual(result.matches.map(d => d.id), ['b', 'z', 'a']);
});

test('invalid limits and requirements fail closed and results are independent', () => {
  for (const limit of [0, 11, 1.5, '2', false, NaN]) assert.throws(() => recommendDevices(['input'], limit), RangeError);
  for (const ids of [[], ['__proto__'], Array(1), ['display_pixels'], ['motion', 'motion']]) {
    assert.throws(() => recommendDevices(ids), RangeError);
  }
  const data = recommendDevices(['input']);
  data.matches[0].evidence[0].sources.length = 0;
  assert.ok(recommendDevices(['input']).matches[0].evidence[0].sources.length);
});

test('per-device endpoint and CLI agree with local recommendations', () => {
  const raw = execFileSync(process.execPath, ['sdk/cli.js', 'recommend', '--display', '--microphone', '--json']);
  assert.deepEqual(JSON.parse(raw), recommendDevices(['display_draw', 'microphone']));
  const snapshot = JSON.parse(readFileSync('dist/api/devices.json'));
  for (const device of snapshot.devices) {
    const endpoint = JSON.parse(readFileSync('dist/api/devices/' + device.id + '.json'));
    assert.deepEqual(endpoint.device, device);
    assert.equal(endpoint.schema_version, snapshot.schema_version);
  }
});
