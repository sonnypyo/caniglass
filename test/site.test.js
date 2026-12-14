import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseHTML } from 'linkedom';
import { compareDevices, listQuestions } from 'caniglass';

test('each generated filter matches the SDK and toggles back to the unfiltered table', async t => {
  const { document } = parseHTML(readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8'));
  globalThis.document = document;
  t.after(() => { delete globalThis.document; });
  assert.ok(document.querySelector('script[type="module"][src="app.js"]'));
  await import('../dist/app.js');
  const output = document.getElementById('verdicts');
  const chips = [...document.querySelectorAll('.chip')];
  assert.deepEqual(chips.map(c => c.dataset.need), listQuestions().filter(q => q.need).map(q => q.id));
  const selected = new Set();
  for (const chip of [...chips, ...chips]) {
    const id = chip.dataset.need;
    if (selected.has(id)) selected.delete(id);
    else selected.add(id);
    chip.click();
    assert.equal(chip.getAttribute('aria-pressed'), String(selected.has(id)));
    assert.equal(output.hidden, !selected.size);
    assert.equal(document.querySelectorAll('tr.picked').length, selected.size);
    const expected = selected.size ? compareDevices([...selected]) : [];
    assert.equal(output.children.length, expected.length);
    expected.forEach((device, i) => {
      const box = output.children[i];
      assert.equal(box.querySelector('strong').textContent, device.name);
      assert.ok(box.classList.contains('v-' + device.verdict));
      assert.equal(document.querySelector('td[data-col="' + i + '"]').classList.contains('col-blocked'), !!device.blocked.length);
    });
  }
  assert.equal(document.querySelectorAll('.col-blocked').length, 0);
  const search = document.getElementById('find');
  function find(term) {
    search.value = term;
    search.dispatchEvent(new document.defaultView.Event('input'));
  }
  chips[0].click();
  find('Halo');
  assert.equal(output.children.length, 1);
  assert.equal(document.querySelector('.matrix').style.getPropertyValue('--columns'), '1');
  find('unknown-model-id');
  assert.equal(output.children.length, 0);
  assert.equal(document.querySelector('.matrix').hidden, true);
  find('');
  assert.equal(output.children.length, compareDevices(['display_draw']).length);
});
