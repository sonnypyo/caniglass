// Shared by the web filter and SDK. Missing evidence must never become a yes.
export function assess(entries) {
  const blocked = [];
  const limited = [];
  const unclear = [];
  for (const [id, answer] of entries) {
    switch (answer) {
      case 'supported': break;
      case 'unsupported':
      case 'no_hardware': blocked.push(id); break;
      case 'partial': limited.push(id); break;
      default: unclear.push(id);
    }
  }
  const verdict = blocked.length ? 'no' : limited.length || unclear.length ? 'partly' : 'yes';
  return { verdict, blocked, limited, unclear };
}

export function validateNeeds(questions, requirements) {
  const needs = new Set(questions.filter(q => q.need).map(q => q.id));
  if (!Array.isArray(requirements) || !requirements.length || requirements.length > needs.size) {
    throw new RangeError('Choose at least one distinct requirement.');
  }
  const seen = new Set();
  for (const id of requirements) {
    if (!needs.has(id)) throw new RangeError('Expected a question ID with a need.');
    if (seen.has(id)) throw new RangeError('Duplicate requirement.');
    seen.add(id);
  }
}

export function evidenceSources(cell, { includeSearches = false } = {}) {
  const sources = (cell.facts ?? []).map(fact => fact.source);
  for (const conflict of cell.conflicts ?? []) sources.push(conflict.a.source, conflict.b.source);
  if (includeSearches) {
    for (const search of cell.not_found ?? []) sources.push(...search.searched);
  }
  return [...new Set(sources)];
}

function evidenceFor(device, questionId) {
  const cell = device.questions[questionId];
  return {
    questionId, answer: cell.answer, summary: cell.summary,
    sources: evidenceSources(cell), tested: Boolean(cell.tested),
  };
}

export function shortlist(catalog, requirements, limit = 3) {
  validateNeeds(catalog.questions, requirements);
  if (!Number.isInteger(limit) || limit < 1 || limit > 10) throw new RangeError('Limit must be 1 to 10.');
  const matches = [];
  let exact = 0;
  for (const device of catalog.devices) {
    const evidence = requirements.map(id => evidenceFor(device, id));
    const result = assess(evidence.map(item => [item.questionId, item.answer]));
    if (result.blocked.length) continue;
    if (result.verdict === 'yes') exact++;
    const supported = evidence.filter(item => item.answer === 'supported').length;
    matches.push({ id: device.id, name: device.name, checked: device.checked, ...result, supported, evidence });
  }
  // Count documented requirements first. Prefer fewer unknowns on a tie.
  matches.sort((a, b) => b.supported - a.supported || a.unclear.length - b.unclear.length ||
    (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  return {
    requirements: [...requirements], exact, uncertain: matches.length - exact,
    excluded: catalog.devices.length - matches.length, matches: matches.slice(0, limit),
  };
}
