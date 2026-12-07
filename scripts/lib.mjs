import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import YAML from 'yaml';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const SCHEMA_VERSION = 2;

export const readYaml = (path) => YAML.parse(readFileSync(path, 'utf8'));
export const config = JSON.parse(readFileSync(join(ROOT, 'site.config.json'), 'utf8'));

export function loadQuestions() {
  return readYaml(join(ROOT, 'data/questions.yaml')).questions;
}

/** Device files in the order set in site.config.json, then any others by name. Files starting with "_" are templates. */
export function loadDevices() {
  const dir = join(ROOT, 'data/devices');
  const order = config.deviceOrder ?? [];
  const rank = (d) => (order.includes(d.id) ? order.indexOf(d.id) : order.length);
  return readdirSync(dir)
    .filter((f) => f.endsWith('.yaml') && !f.startsWith('_'))
    .map((f) => ({ file: `data/devices/${f}`, ...readYaml(join(dir, f)) }))
    .sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name));
}

/** Result of the last `npm run check-sources`, if it has ever run. */
export function loadSourceCheck() {
  const path = join(ROOT, 'data/source-check.json');
  return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : { checked: null, quotes: {} };
}

export const ANSWER = {
  supported: { label: 'Yes', emoji: '✅' },
  partial: { label: 'Partly', emoji: '🟡' },
  unsupported: { label: 'No', emoji: '❌' },
  no_hardware: { label: 'No hardware', emoji: '➖' },
  info: { label: 'Info', emoji: 'ℹ️' },
  not_documented: { label: 'Not documented', emoji: '❔' },
  conflicting: { label: 'Sources conflict', emoji: '⚠️' },
};

/** Every quote in a device file, with a stable key, for validation and source checking. */
export function quotesOf(device) {
  const out = [];
  for (const [qid, cell] of Object.entries(device.questions ?? {})) {
    (cell.facts ?? []).forEach((f, i) => out.push({ key: `${device.id}/${qid}/fact${i}`, ...f }));
    (cell.conflicts ?? []).forEach((c, i) => {
      out.push({ key: `${device.id}/${qid}/conflict${i}a`, ...c.a });
      out.push({ key: `${device.id}/${qid}/conflict${i}b`, ...c.b });
    });
  }
  (device.gotchas ?? []).forEach((g, i) => out.push({ key: `${device.id}/gotcha${i}`, quote: g.quote, source: g.source }));
  return out;
}

export const wordCount = (text) => text.trim().split(/\s+/).length;
export const editUrl = (file) => `https://github.com/${config.repo}/edit/${config.branch}/${file}`;
export const newDeviceUrl = () => `https://github.com/${config.repo}/new/${config.branch}/data/devices?filename=your-device-id.yaml`;
