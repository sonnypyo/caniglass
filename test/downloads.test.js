import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseHTML } from 'linkedom';

const read = path => readFileSync(path, 'utf8');
const release = JSON.parse(read('dist/api/release.json'));
const html = path => parseHTML(read('dist/' + path)).document;

test('public rehearsal pins both installers to the published package digests', () => {
  const plan = JSON.parse(read('releases/rehearsal.json'));
  assert.equal(plan.repo, 'sonnypyo/caniglass');
  assert.equal(plan.tag, 'v' + JSON.parse(read('package.json')).version);
  assert.deepEqual(plan.probes.map(probe => probe.runtime).sort(), ['npm', 'python']);
  for (const probe of plan.probes) {
    const asset = release.assets.find(entry => entry.name === probe.asset);
    assert.ok(asset, probe.asset);
    assert.equal(probe.sha256, asset.sha256);
  }
});

test('simple index names a public verified Python wheel and no other packages', () => {
  const root = html('simple/index.html');
  assert.deepEqual([...root.links ?? root.querySelectorAll('a')].map(a => a.textContent), ['caniglass']);
  const page = html('simple/caniglass/index.html');
  const files = [...page.querySelectorAll('a')];
  assert.ok(files.length);
  for (const link of files) {
    const url = new URL(link.href);
    assert.equal(url.origin, 'https://github.com');
    assert.match(url.pathname, /^\/sonnypyo\/caniglass\/releases\/download\/v[0-9.]+\/caniglass-[0-9.]+-py3-none-any\.whl$/);
    assert.equal(link.textContent, url.pathname.split('/').at(-1));
    assert.equal(link.getAttribute('data-requires-python'), '>=3.10');
    assert.match(url.hash, /^#sha256=[0-9a-f]{64}$/);
  }
  const wheel = release.assets.find(asset => asset.name.endsWith('.whl'));
  assert.equal(files[0].href, wheel.url + '#sha256=' + wheel.sha256);
  assert.ok(read('python/SHA256SUMS').includes(wheel.sha256 + '  ' + wheel.name));
});

test('both start pages offer the same commands and published assets', () => {
  const en = html('start/index.html');
  const ko = html('start/ko.html');
  const commands = page => [...page.querySelectorAll('code')].map(node => node.textContent);
  assert.deepEqual(commands(en), commands(ko));
  assert.ok(commands(en).some(line => line.includes('caniglass==' + release.version)));
  for (const key of ['.tgz', '.mcpb', '.whl', '.jar', 'offline.zip']) {
    const file = release.assets.find(asset => asset.name.endsWith(key));
    for (const page of [en, ko]) assert.ok(page.body.innerHTML.includes(file.url));
  }
});

test('browser recommendations read the public catalog with no credentials', async t => {
  const { recommendDevices } = await import('../dist/api/caniglass.js');
  const snapshot = JSON.parse(read('dist/api/devices.json'));
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    assert.match(url.pathname, /api\/devices.json$/);
    assert.equal(init.credentials, 'omit');
    return Response.json(snapshot);
  });
  const { recommendDevices: local } = await import('caniglass');
  const ids = ['microphone', 'display_draw'];
  const result = await recommendDevices(ids);
  assert.deepEqual(result.matches, local(ids).matches);
  await assert.rejects(recommendDevices(['display_pixels']), RangeError);
  globalThis.fetch.mock.mockImplementation(async () => new Response(null, { status: 503 }));
  await assert.rejects(recommendDevices(ids), /503/);
});
