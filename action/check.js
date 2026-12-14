import { appendFileSync, readFileSync } from 'node:fs';
import { assess } from '../sdk/compare.js';

const catalog = JSON.parse(readFileSync(new URL('catalog.json', import.meta.url), 'utf8'));
const { DEVICE_ID, REQUIREMENTS, STRICT_MODE, GITHUB_OUTPUT } = process.env;
const requirements = (REQUIREMENTS ?? '').split(',').map(s => s.trim());
const device = catalog.devices.find(d => d.id === DEVICE_ID);
if (!device || !['true', 'false'].includes(STRICT_MODE) ||
    new Set(requirements).size !== requirements.length || requirements.some(q => !catalog.needs.includes(q))) {
  console.error('Check the device ID, distinct requirement IDs and boolean strict value.');
  process.exitCode = 2;
} else {
  const report = assess(requirements.map(q => [q, device.answers[q]]));
  console.log(device.id, JSON.stringify(report));
  if (GITHUB_OUTPUT) appendFileSync(GITHUB_OUTPUT, 'verdict=' + report.verdict + '\n');
  if (STRICT_MODE === 'true' && report.verdict !== 'yes') process.exitCode = 1;
}
