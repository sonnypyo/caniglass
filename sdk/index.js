import { readFileSync } from 'node:fs';
import { assess } from './compare.js';

const snapshot = JSON.parse(readFileSync(new URL('../dist/api/devices.json', import.meta.url), 'utf8'));
if (snapshot.schema_version !== 2) throw new Error('Unsupported Can I Glass? snapshot version');
const devices = new Map(snapshot.devices.map(device => [device.id, device]));
const questions = new Map(snapshot.questions.map(question => [question.id, question]));
const needs = new Set(snapshot.questions.filter(question => question.need).map(question => question.id));

export function getMetadata() {
  return {
    schemaVersion: snapshot.schema_version,
    generated: snapshot.generated,
    sourceCheck: { ...snapshot.source_check },
    attribution: 'Data from Can I Glass? (https://github.com/sonnypyo/caniglass), CC BY 4.0.',
  };
}

export function listDevices() {
  return structuredClone(snapshot.devices.map(({ questions, gotchas, ...device }) => device));
}

export function listQuestions() {
  return structuredClone(snapshot.questions);
}

export function getCapability(deviceId, questionId) {
  if (!devices.has(deviceId)) throw new RangeError('Unknown device ID. See listDevices().');
  if (!questions.has(questionId)) throw new RangeError('Unknown question ID. See listQuestions().');
  const device = devices.get(deviceId);
  return structuredClone({
    deviceId, questionId, checked: device.checked,
    ...device.questions[questionId],
  });
}

export function compareDevices(requirements) {
  if (!Array.isArray(requirements) || !requirements.length || requirements.length > needs.size) {
    throw new RangeError('Provide a nonempty list of distinct requirements.');
  }
  const seen = new Set();
  for (const id of requirements) {
    if (!needs.has(id)) throw new RangeError('Expected a question ID with a need. See listQuestions().');
    if (seen.has(id)) throw new RangeError('Duplicate requirement.');
    seen.add(id);
  }
  return snapshot.devices.map(({ id, name, questions }) => ({
    id, name, ...assess(requirements.map(key => [key, questions[key].answer])),
  }));
}
