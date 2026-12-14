import test from 'node:test';
import assert from 'node:assert/strict';
import { eventOf, replay, maxEvents } from 'caniglass/simulator';

test('trace round trip preserves text, display state and motion', () => {
  const events = [
    { type: 'text', value: '다음 출구' },
    { type: 'preset', value: 'meta' },
    { type: 'button', value: 'hold' },
    { type: 'motion', yaw: 90, pitch: -45 },
  ];
  assert.deepEqual(replay(JSON.parse(JSON.stringify(events))), {
    text: '다음 출구', preset: 'meta', button: 'hold', visible: false, yaw: 90, pitch: -45,
  });
  assert.equal(replay([...events, { type: 'button', value: 'double' }]).yaw, 0);
  assert.equal(replay([]).visible, true);
});

test('invalid traces cannot mutate the simulator', () => {
  for (const event of [{ type: 'preset', value: '__proto__' }, { type: 'button', value: 'exit' },
    { type: 'motion', yaw: 91, pitch: 0 }, { type: 'motion', yaw: 0, pitch: NaN },
    { type: 'text', value: 'x'.repeat(81) }, null, {}]) {
    assert.throws(() => replay([event]));
  }
  assert.throws(() => replay(Array(maxEvents + 1)), RangeError);
  assert.deepEqual(eventOf({ type: 'text', value: '<b>', extra: true }), { type: 'text', value: '<b>' });
});
