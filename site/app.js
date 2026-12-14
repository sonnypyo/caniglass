// "What does your app need?" filter.
import { assess } from './compare.js';

const chips = [...document.querySelectorAll('.chip')];
const rows = [...document.querySelectorAll('.matrix tbody tr[data-question]')];
const verdicts = document.getElementById('verdicts');
const table = document.querySelector('.matrix');
const deviceNames = [...table.querySelectorAll('thead strong')].map(node => node.textContent);
const selected = new Set();
const search = document.getElementById('find');
const headers = [...table.querySelectorAll('thead th')].slice(1);
const columns = headers.map((th, i) => [th, ...table.querySelectorAll('td[data-col="' + i + '"]')]);

function filterDevices() {
  const term = search.value.trim().toLowerCase();
  let count = 0;
  columns.forEach(column => {
    const show = column[0].textContent.toLowerCase().includes(term);
    if (show) count++;
    for (const cell of column) cell.hidden = !show;
  });
  table.hidden = !count;
  table.style.setProperty('--columns', String(count));
  for (const group of table.querySelectorAll('tr.group th')) group.setAttribute('colspan', String(count + 1));
  document.getElementById('match-count').textContent = count ? count + ' of ' + columns.length : 'No matches. Try a different name.';
  apply();
}
search.addEventListener('input', filterDevices);
filterDevices();

function apply() {
  table.classList.toggle('filtering', selected.size > 0);
  const picked = rows.filter(row => selected.has(row.dataset.question));
  for (const row of rows) row.classList.toggle('picked', selected.has(row.dataset.question));
  for (const cell of table.querySelectorAll('td[data-col]')) cell.classList.remove('col-blocked');
  verdicts.hidden = selected.size === 0;
  verdicts.replaceChildren();
  if (!selected.size) return;

  deviceNames.forEach((name, col) => {
    if (headers[col].hidden) return;
    const selector = 'td[data-col="' + col + '"]';
    const { verdict, blocked, limited, unclear } = assess(picked.map(row => [
      row.querySelector('th strong').textContent, row.querySelector(selector).dataset.answer,
    ]));
    if (blocked.length) {
      for (const cell of table.querySelectorAll(selector)) cell.classList.add('col-blocked');
    }
    const box = document.createElement('div');
    box.className = 'verdict v-' + verdict;
    const title = document.createElement('strong');
    title.textContent = name;
    const detail = document.createElement('span');
    detail.textContent = [
      blocked.length && 'Blocked by: ' + blocked.join(', '),
      limited.length && 'With limits: ' + limited.join(', '),
      unclear.length && 'Unclear: ' + unclear.join(', '),
    ].filter(Boolean).join('. ') || 'Covers everything you picked';
    box.append(title, detail);
    verdicts.append(box);
  });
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
