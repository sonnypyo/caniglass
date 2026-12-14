// A deterministic event stream. No device connection or sensor permissions.
export const presets = Object.freeze({
  halo: Object.freeze({ name: 'Halo', width: 256, height: 256, ink: '#acddff' }),
  g2: Object.freeze({ name: 'Even G2', width: 576, height: 288, ink: '#87ffae' }),
  meta: Object.freeze({ name: 'Meta Display', width: 600, height: 600, ink: '#ffd690' }),
});
export const maxEvents = 256;
const buttons = ['tap', 'double', 'hold'];

export function eventOf(event) {
  if (!event || typeof event !== 'object') throw new TypeError('Expected a simulator event.');
  const { type, value, yaw, pitch } = event;
  if (type === 'preset' && typeof value === 'string' && Object.hasOwn(presets, value)) return { type, value };
  if (type === 'text' && typeof value === 'string' && value.length <= 80) return { type, value };
  if (type === 'button' && buttons.includes(value)) return { type, value };
  if (type === 'motion' && Number.isInteger(yaw) && Math.abs(yaw) <= 90 &&
      Number.isInteger(pitch) && Math.abs(pitch) <= 45) return { type, yaw, pitch };
  throw new RangeError('Unsupported event, preset or value outside the simulator range.');
}

export function replay(events) {
  if (!Array.isArray(events) || events.length > maxEvents) throw new RangeError('Expected up to 256 events.');
  const state = { preset: 'g2', text: 'Turn left in 120 m', yaw: 0, pitch: 0, button: null, visible: true };
  for (const raw of events) {
    const event = eventOf(raw);
    switch (event.type) {
      case 'preset': state.preset = event.value; break;
      case 'text': state.text = event.value; break;
      case 'motion': state.yaw = event.yaw; state.pitch = event.pitch; break;
      case 'button':
        state.button = event.value;
        if (event.value === 'hold') state.visible = !state.visible;
        if (event.value === 'double') state.yaw = state.pitch = 0;
        break;
    }
  }
  return state;
}
