import { readFileSync } from 'node:fs';
import { assess, shortlist, validateNeeds } from './compare.js';

const snapshot = JSON.parse(readFileSync(new URL('../dist/api/devices.json', import.meta.url), 'utf8'));
if (snapshot.schema_version !== 2) throw new Error('Unsupported Can I Glass? snapshot version');
const devices = new Map(snapshot.devices.map(device => [device.id, device]));
const questions = new Map(snapshot.questions.map(question => [question.id, question]));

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
  validateNeeds(snapshot.questions, requirements);
  return snapshot.devices.map(({ id, name, questions }) => ({
    id, name, ...assess(requirements.map(key => [key, questions[key].answer])),
  }));
}

export function recommendDevices(requirements, limit = 3) {
  return shortlist(snapshot, requirements, limit);
}
