import { shortlist } from '../compare.js';

const byId = id => document.getElementById(id);
const presets = [...document.querySelectorAll('[data-needs]')];
function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}
function link(label, url) {
  const node = element('a', label);
  node.href = url;
  return node;
}

function card(device, labels) {
  const article = element('article');
  const header = element('div', '', 'line');
  const title = element('h3');
  title.append(link(device.name + ' ↗', '../devices/' + device.id + '.html'));
  const exact = device.verdict === 'yes';
  const count = device.supported + '/' + device.evidence.length;
  header.append(title, element('span', count + (exact ? ' documented' : ' · Check limits'),
    exact ? 'badge yes' : 'badge'));
  article.append(header);
  for (const item of device.evidence) {
    const row = element('div', '', 'row');
    const refs = element('div', '', 'refs');
    refs.append(element('span', item.tested ? 'Hardware report available' : 'No hardware report'));
    for (const source of item.sources) {
      const url = new URL(source);
      if (url.protocol === 'https:') refs.append(link(url.hostname + ' ↗', source));
    }
    row.append(element('b', labels.get(item.questionId) + ' · ' + item.answer.replaceAll('_', ' ')),
      element('p', item.summary), refs);
    article.append(row);
  }
  return article;
}

function setup(catalog) {
  if (catalog.schema_version !== 2 || !catalog.devices.length) throw new Error('Catalog unavailable');
  const labels = new Map();
  const boxes = [];
  let limit = 3;
  function refresh() {
    const requirements = boxes.filter(box => box.checked).map(box => box.value);
    for (const button of presets) {
      const keys = button.dataset.needs.split(',');
      button.setAttribute('aria-pressed', String(keys.length === requirements.length &&
        keys.every(key => requirements.includes(key))));
    }
    byId('list').replaceChildren();
    byId('more').hidden = true;
    byId('query').textContent = '';
    byId('json').textContent = '';
    if (!requirements.length) {
      byId('status').textContent = 'Choose a project or select at least one requirement.';
      return;
    }
    const data = shortlist(catalog, requirements, limit);
    const strict = byId('strict').checked;
    const matches = data.matches.filter(item => !strict || item.verdict === 'yes');
    const count = data.exact + (strict ? 0 : data.uncertain);
    byId('status').textContent = matches.length
      ? data.exact + ' documented · ' + data.uncertain + ' need review · ' + data.excluded + ' blocked'
      : 'No matches. Try fewer requirements or include partial results.';
    byId('list').replaceChildren(...matches.map(match => card(match, labels)));
    byId('more').hidden = count <= limit || limit === 10;
    if (count > limit && limit === 10) {
      byId('list').append(link('Compare all devices →', '../index.html'));
    }
    byId('query').textContent = 'recommendDevices(' + JSON.stringify(requirements) + ', ' + limit + ')\n' +
      JSON.stringify({ requirements, limit }) + (strict ? '\nShowing exact matches above. Raw result below.' : '');
    byId('json').textContent = JSON.stringify(data, null, 2);
  }
  function choose(keys) {
    for (const box of boxes) box.checked = keys.includes(box.value);
    limit = 3;
    refresh();
  }
  for (const q of catalog.questions.filter(q => q.need)) {
    const label = element('label');
    const box = element('input');
    box.type = 'checkbox';
    box.value = q.id;
    box.addEventListener('change', () => { limit = 3; refresh(); });
    label.append(box, q.need);
    byId('choices').append(label);
    boxes.push(box);
    labels.set(q.id, q.label);
  }
  for (const button of presets) button.onclick = () => choose(button.dataset.needs.split(','));
  byId('more').onclick = () => { limit = 10; refresh(); };
  byId('strict').onchange = refresh;
  byId('clear').onclick = () => { byId('strict').checked = false; choose([]); };
  byId('date').textContent = 'Snapshot ' + catalog.generated;
  choose(presets[0].dataset.needs.split(','));
}

byId('scan').onclick = () => {
  const api = [
    ['Secure context', window.isSecureContext],
    ['Camera and microphone API', !!navigator.mediaDevices?.getUserMedia],
    ['Head motion events', 'DeviceMotionEvent' in window],
    ['WebXR API', !!navigator.xr],
    ['Web Bluetooth API', !!navigator.bluetooth],
  ];
  byId('report').hidden = false;
  byId('report').textContent = api.map(([name, present]) => name + (present ? ' · exposed' : ' · unavailable')).join('\n');
};

byId('photo').onchange = async event => {
  const file = event.target.files[0];
  const status = byId('size');
  if (!file) { status.textContent = 'Choose a local JPEG.'; return; }
  status.textContent = 'Checking the JPEG header…';
  const input = event.target;
  try {
    const bytes = new DataView(await file.slice(0, 1024 * 1024).arrayBuffer());
    if (file !== input.files[0]) return;
    const [width, height] = jpegDimensions(bytes);
    status.textContent = 'Encoded frame · ' + width + ' × ' + height + ' px. Confirm the device and capture mode separately.';
  } catch {
    if (file === input.files[0]) status.textContent = 'No valid frame dimensions in the first MiB. Choose an original JPEG.';
  }
};

// Inspect only frame headers. Do not decode pixels, read location tags or upload files.
function jpegDimensions(view) {
  if (view.getUint16(0) !== 0xffd8) throw new Error('Missing SOI');
  let pos = 2;
  while (pos < view.byteLength) {
    if (view.getUint8(pos++) !== 0xff) break;
    while (view.getUint8(pos) === 0xff) pos++;
    const marker = view.getUint8(pos++);
    if (marker === 0xda || marker === 0xd9) break;
    const length = view.getUint16(pos);
    if (length < 2 || pos + length > view.byteLength) break;
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      if (length < 11 || length !== 8 + 3 * view.getUint8(pos + 7)) break;
      const height = view.getUint16(pos + 3);
      const width = view.getUint16(pos + 5);
      if (height && width) return [width, height];
      break;
    }
    pos += length;
  }
  throw new Error('Missing SOF');
}

byId('proposal').onsubmit = event => {
  event.preventDefault();
  byId('warning').textContent = '';
  try {
    const device = byId('model').value.trim();
    const docs = new URL(byId('docs').value);
    if (!device || docs.protocol !== 'https:' || docs.username || docs.password ||
        docs.search || docs.hash || !docs.hostname.includes('.') ||
        /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(docs.hostname)) {
      throw new Error('Public link required');
    }
    const target = new URL('https://github.com/sonnypyo/caniglass/issues/new');
    target.search = new URLSearchParams({ template: 'device-request.yml', device, docs: docs.href });
    window.location.assign(target);
  } catch {
    byId('warning').textContent = 'Enter a model and a public HTTPS link without private parameters.';
  }
};

async function load() {
  const embedded = byId('snapshot');
  if (embedded) return JSON.parse(embedded.textContent);
  const response = await fetch('../api/devices.json');
  if (!response.ok) throw new Error('Fetch failed');
  return response.json();
}
load().then(setup).catch(() => {
  byId('status').textContent = 'Could not load the catalog. Reload the page or try the offline kit.';
  for (const button of [...presets, byId('clear'), byId('strict')]) button.disabled = true;
});
