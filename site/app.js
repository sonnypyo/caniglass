// "What does your app need?" filter. Pick needs, see which devices cover them and what blocks the others.
const chips = [...document.querySelectorAll('.chip')];
const rows = [...document.querySelectorAll('.matrix tbody tr[data-question]')];
const verdicts = document.getElementById('verdicts');
const table = document.querySelector('.matrix');
const selected = new Set();

const BLOCKING = ['unsupported', 'no_hardware'];
const UNCLEAR = ['not_documented', 'conflicting'];

function apply() {
  table.classList.toggle('filtering', selected.size > 0);
  for (const row of rows) row.classList.toggle('picked', selected.has(row.dataset.question));
  for (const cell of table.querySelectorAll('td[data-col]')) cell.classList.remove('col-blocked');
  verdicts.hidden = selected.size === 0;
  if (!selected.size) return;

  verdicts.innerHTML = window.DEVICES.map((name, col) => {
    const blocked = [];
    const partly = [];
    const unclear = [];
    for (const row of rows) {
      if (!selected.has(row.dataset.question)) continue;
      const answer = row.querySelector(`td[data-col="${col}"]`).dataset.answer;
      const label = window.LABELS[row.dataset.question];
      if (BLOCKING.includes(answer)) blocked.push(label);
      else if (UNCLEAR.includes(answer)) unclear.push(label);
      else if (answer === 'partial') partly.push(label);
    }
    if (blocked.length) {
      for (const cell of table.querySelectorAll(`td[data-col="${col}"]`)) cell.classList.add('col-blocked');
    }
    const state = blocked.length ? 'no' : partly.length || unclear.length ? 'partly' : 'yes';
    const detail = blocked.length
      ? `Blocked by: ${blocked.join(', ')}`
      : [partly.length ? `With limits: ${partly.join(', ')}` : '', unclear.length ? `Unclear: ${unclear.join(', ')}` : ''].filter(Boolean).join('. ') || 'Covers everything you picked';
    return `<div class="verdict v-${state}"><strong>${name}</strong><span>${detail}</span></div>`;
  }).join('');
}

for (const chip of chips) {
  chip.addEventListener('click', () => {
    const id = chip.dataset.need;
    if (selected.has(id)) selected.delete(id);
    else selected.add(id);
    chip.setAttribute('aria-pressed', String(selected.has(id)));
    apply();
  });
}
