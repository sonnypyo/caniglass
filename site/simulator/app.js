import { presets, replay, eventOf, maxEvents } from './simulator.js';

const $ = id => document.getElementById(id);
const canvas = document.querySelector('canvas');
let events = [];
let timer;
for (const [id, model] of Object.entries(presets)) $('preset').add(new Option(model.name, id));

function draw(state) {
  const { width: w, height: h, ink } = presets[state.preset];
  canvas.width = w;
  canvas.height = h;
  canvas.setAttribute('aria-label', state.visible ? state.text || 'Empty display' : 'Display off');
  if (!state.visible) return;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = ctx.strokeStyle = ink;
  ctx.lineWidth = Math.max(1, w / 260);
  const edge = w * 0.055;
  for (const x of [2, w - 2]) for (const y of [2, h - 2]) {
    ctx.beginPath();
    ctx.moveTo(x, y < h / 2 ? y + edge : y - edge);
    ctx.lineTo(x, y);
    ctx.lineTo(x < w / 2 ? x + edge : x - edge, y);
    ctx.stroke();
  }
  ctx.font = Math.round(w * .034) + 'px monospace';
  ctx.fillText('HUD   /   PREVIEW', edge, h * .15);
  ctx.textAlign = 'right';
  ctx.fillText((state.button ?? 'ready').toUpperCase(), w - edge, h * .15);
  ctx.textAlign = 'center';
  ctx.font = '600 ' + Math.round(w * .071) + 'px system-ui';
  const message = Array.from(state.text);
  const lines = [''];
  for (const char of message) {
    if (ctx.measureText(lines.at(-1) + char).width > w - edge * 2) lines.push('');
    lines[lines.length - 1] += char;
  }
  const spacing = Math.min(w * .088, h * .58 / lines.length);
  ctx.font = '600 ' + Math.floor(spacing * .8) + 'px system-ui';
  lines.forEach((line, i) => ctx.fillText(line, w / 2, h * .52 + (i + .5 - lines.length / 2) * spacing));
  const y = h * .87 - h * .05 * state.pitch / 45;
  for (let i = -8; i <= 8; i++) {
    const x = w * (.5 + i * .05);
    ctx.fillRect(x, y, ctx.lineWidth, h * (i % 4 ? .018 : .04));
  }
  ctx.beginPath();
  ctx.arc(w * (.5 + .4 * state.yaw / 90), y - h * .026, w * .009, 0, Math.PI * 2);
  ctx.fill();
}

function preview(state) {
  const model = presets[state.preset];
  $('model').textContent = model.name;
  $('dimensions').textContent = model.width + ' × ' + model.height;
  $('attitude').textContent = 'Y ' + state.yaw + '°   P ' + state.pitch + '°';
  $('power').textContent = state.visible ? '● On' : '○ Off';
  for (const key of ['yaw', 'pitch']) $(key + 'Value').textContent = state[key] + '°';
  draw(state);
}

function render(syncText = false) {
  const state = replay(events);
  for (const key of ['preset', 'yaw', 'pitch']) $(key).value = state[key];
  if (syncText) $('text').value = state.text;
  preview(state);
  $('count').textContent = events.length + ' / ' + maxEvents;
  $('log').replaceChildren();
  const entries = events.map((e, i) => String(i + 1).padStart(3, '0') + '   ' + e.type + '   ' +
    (e.value ?? ('yaw ' + e.yaw + '°   pitch ' + e.pitch + '°')));
  if (!entries.length) entries.push('No events yet. Send a message or move a slider to start.');
  for (const line of entries.reverse()) {
    const li = document.createElement('li');
    li.textContent = line;
    $('log').append(li);
  }
  $('save').disabled = $('play').disabled = !events.length;
}

function record(event) {
  $('error').textContent = '';
  try {
    if (events.length >= maxEvents) throw new Error('Trace full. Export and reset to start a new trace.');
    events.push(eventOf(event));
  } catch (error) {
    $('error').textContent = error.message;
  }
  render();
}

$('preset').onchange = e => record({ type: 'preset', value: e.target.value });
$('message').onsubmit = e => {
  e.preventDefault();
  record({ type: 'text', value: $('text').value });
};
for (const button of $('buttons').children) {
  button.onclick = () => record({ type: 'button', value: button.dataset.key });
}
const motion = () => ({ type: 'motion', yaw: Number($('yaw').value), pitch: Number($('pitch').value) });
for (const id of ['yaw', 'pitch']) {
  $(id).oninput = () => preview({ ...replay(events), ...motion() });
  $(id).onchange = () => record(motion());
}
$('reset').onclick = () => {
  events = [];
  $('error').textContent = '';
  render(true);
};
$('save').onclick = () => {
  const link = document.createElement('a');
  const url = URL.createObjectURL(new Blob([JSON.stringify(events)], { type: 'application/json' }));
  link.href = url;
  link.download = 'caniglass-trace.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
$('load').onclick = () => $('file').click();
$('file').onchange = async () => {
  const file = $('file').files[0];
  if (!file) return;
  $('file').value = '';
  try {
    if (file.size > 160000) throw new RangeError('File too large.');
    const input = JSON.parse(await file.text());
    replay(input);
    if (timer) return;
    events = input.map(eventOf);
    $('error').textContent = '';
    render(true);
  } catch {
    $('error').textContent = 'Invalid trace. Import a JSON array of up to 256 valid events.';
  }
};
function stop() {
  clearInterval(timer);
  timer = undefined;
  $('play').textContent = 'Replay';
  document.querySelectorAll('button, input, select').forEach(el => { el.disabled = false; });
  render(true);
}
$('play').onclick = () => {
  if (timer) return stop();
  let cursor = 0;
  $('play').textContent = 'Stop';
  document.querySelectorAll('button, input, select').forEach(el => { el.disabled = el !== $('play'); });
  preview(replay([]));
  timer = setInterval(() => {
    preview(replay(events.slice(0, ++cursor)));
    $('count').textContent = cursor + ' / ' + events.length;
    if (cursor === events.length) stop();
  }, 320);
};
render(true);
