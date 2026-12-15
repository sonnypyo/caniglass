// Builds the static site into dist/ and refreshes the table inside the READMEs.
// Run with: npm run build
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  ANSWER, ROOT, SCHEMA_VERSION, config, editUrl, loadDevices, loadQuestions, loadSourceCheck, newDeviceUrl, quotesOf,
} from './lib.mjs';

import { buildTargets } from './targets.mjs';
import { buildDownloads } from './downloads.mjs';

const DIST = join(ROOT, 'dist');
const today = new Date().toISOString().slice(0, 10);
const questions = loadQuestions();
const devices = loadDevices();
const sourceCheck = loadSourceCheck();
const repoUrl = `https://github.com/${config.repo}`;

const esc = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const host = (url) => new URL(url).hostname.replace(/^www\./, '');
/** Turns bare URLs inside a sentence into links. */
const linkify = (text) => esc(text).replace(/https?:\/\/[^\s<]+[^\s<.,)]/g, (url) => `<a href="${url}">${host(url)}</a>`);

const allQuotes = devices.flatMap(quotesOf);
const cells = devices.flatMap((d) => questions.map((q) => ({ device: d, question: q, cell: d.questions[q.id] })));
const testedCount = cells.filter((c) => c.cell.tested).length;
const unreadItems = cells.flatMap((c) => (c.cell.unread ?? []).map((text) => ({ ...c, text, kind: 'unread' })));
const gapItems = cells.flatMap((c) => (c.cell.not_found ?? []).map((n) => ({ ...c, text: n.what, searched: n.searched, kind: 'gap' })));
// Open details: pages nobody has read yet, plus things we looked for and did not find.
const openItems = [...unreadItems, ...gapItems];
/** A quote that failed the source check twice in a row is flagged on the site. */
const sourceChanged = (key) => (sourceCheck.quotes?.[key]?.misses ?? 0) >= 2;
const checkLine = sourceCheck.checked
  ? `${sourceCheck.total - sourceCheck.failures} of ${sourceCheck.total} quotes matched on source pages on ${sourceCheck.checked}`
  : 'Quotes have not been checked against the vendor pages yet';

// ---------- shared page chrome ----------

function page({ title, description, root = '.', body, script = '' }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="website">
<link rel="stylesheet" href="${root}/style.css">
</head>
<body>
<nav class="topbar">
  <a class="brand" href="${root}/index.html">Can I Glass<span>?</span></a>
  <div class="toplinks">
    <a href="${config.siteUrl}/start/">Get started</a>
    <a href="${root}/lab/">Device finder</a>
    <a href="${root}/simulator/">Simulator</a>
    <a href="${root}/help-wanted.html">Open details <b>${openItems.length}</b></a>
    <a href="${repoUrl}">GitHub</a>
  </div>
</nav>
${body}
<footer class="footer">
  <p>${esc(checkLine)}. A passing check means the vendor page still says this. Only a test on real hardware proves it works.</p>
  <p>Built ${today}. Data is CC BY 4.0, code is MIT. <a href="${repoUrl}#sdk-and-mcp-server">SDK and MCP server</a> · <a href="${root}/api/devices.json">devices.json</a> · <a href="${root}/llms.txt">llms.txt</a></p>
  <p>Not affiliated with any glasses maker. Product names are used only to identify the products. Quotes are short excerpts from the linked vendor pages.</p>
</footer>
${script}
</body>
</html>
`;
}

const badge = (answer) => `<span class="badge a-${answer}">${ANSWER[answer].label}</span>`;

// ---------- index ----------

function indexPage() {
  const head = devices.map((d) => `<th scope="col"><a href="devices/${d.id}.html"><strong>${esc(d.name)}</strong><small>${esc(d.maker)} · ${esc(d.kind)}</small></a></th>`).join('');
  let lastGroup = '';
  const rows = questions.map((q) => {
    const groupRow = q.group === lastGroup ? '' : `<tr class="group"><th colspan="${devices.length + 1}" scope="colgroup">${esc(q.group)}</th></tr>`;
    lastGroup = q.group;
    const tds = devices.map((d, col) => {
      const c = d.questions[q.id];
      const marks = [
        c.tested ? '<span class="mark tested">Tested on hardware</span>' : '',
        c.conflicts?.length ? '<span class="mark conflict">Vendor sources disagree</span>' : '',
        c.unread?.length ? `<span class="mark open">${c.unread.length} detail${c.unread.length > 1 ? 's' : ''} not read yet</span>` : '',
      ].join('');
      return `<td data-col="${col}" data-answer="${c.answer}">${badge(c.answer)}<p>${esc(c.summary)}</p>${marks}<a class="more" href="devices/${d.id}.html#${q.id}" aria-label="Quotes and sources for ${esc(q.label)} on ${esc(d.name)}">Quotes and sources</a></td>`;
    }).join('');
    return `${groupRow}
      <tr data-question="${q.id}"><th scope="row"><strong>${esc(q.label)}</strong><small>${esc(q.question)}</small></th>${tds}</tr>`;
  }).join('');
  const chips = questions.filter((q) => q.need).map((q) =>
    `<button class="chip" type="button" data-need="${q.id}" aria-pressed="false">${esc(q.need)}</button>`).join('');
  const legend = Object.entries(ANSWER).map(([key, a]) => `<li>${badge(key)}</li>`).join('');

  return page({
    title: `${config.name} Smart glasses developer answers, quoted from vendor docs`,
    description: `What third-party developers can build on ${devices.map((d) => d.name).join(', ')}. ${allQuotes.length} vendor quotes, each linked and checked.`,
    script: '<script type="module" src="app.js"></script>',
    body: `
<header class="hero">
  <p class="eyebrow">${devices.length} devices · ${questions.length} questions · ${allQuotes.length} source excerpts</p>
  <h1>Can I build it on <em>these</em> glasses?</h1>
  <p class="lede">Before you buy a pair or pick a platform: what third-party code can actually reach on each device. Inspect linked evidence, hardware tests and gaps in the documentation.</p>
  <ul class="trust">
    <li><b>${allQuotes.length}</b> quotes, re-checked against the live source pages (${sourceCheck.checked ?? 'not yet'})</li>
    <li><b>${testedCount}</b> of ${cells.length} answers confirmed on real hardware so far</li>
    <li><b>${openItems.length}</b> details marked "not found" or "not read yet" instead of guessed</li>
  </ul>
</header>
<main>
  <section class="needs" aria-label="Filter by what your app needs">
    <h2>What does your app need?</h2>
    <div class="chips">${chips}</div>
    <div id="verdicts" class="verdicts" aria-live="polite" hidden></div>
  </section>
  <label class="device-filter">Find a model <input type="search" id="find" placeholder="Try XREAL or Halo"> <span id="match-count" role="status"></span></label>
  <div class="table-wrap">
    <table class="matrix" style="--columns: ${devices.length}">
      <thead><tr><th scope="col">Question</th>${head}</tr></thead>
      <tbody>${rows}
      </tbody>
    </table>
  </div>
  <ul class="legend">${legend}</ul>
  <section class="cards">
    <article><h2>Check the evidence</h2><p>Follow direct quotes to the official documentation and SDK sources. If we conclude something the quote does not say, it is labelled as our reading.</p></article>
    <article><h2>Checked against the source</h2><p>One command re-fetches every page and looks for every quote. When a vendor rewrites a page, the affected answer is flagged.</p></article>
    <article><h2>Honest about gaps</h2><p>"Not read yet" and "looked, not found" are shown as such. When two vendor pages disagree, both are shown and nobody picks a winner.</p></article>
  </section>
  <p class="cta"><a class="btn primary" href="${repoUrl}">Star on GitHub</a> <a class="btn" href="help-wanted.html">Close an open detail</a> <a class="btn" href="${repoUrl}/blob/${config.branch}/CONTRIBUTING.md">Add a device</a></p>
</main>`,
  });
}

// ---------- device page ----------

function factHtml(fact, key) {
  const flags = [
    fact.source_updated ? `page updated ${fact.source_updated}` : '',
    key && sourceChanged(key) ? '<strong class="warn">the page no longer contains this sentence</strong>' : '',
  ].filter(Boolean).join(' · ');
  return `<figure class="quote"><blockquote>“${esc(fact.quote)}”</blockquote><figcaption><a href="${esc(fact.source)}">${esc(host(fact.source))}${esc(new URL(fact.source).pathname.replace(/\/$/, ''))}</a>${flags ? ` · ${flags}` : ''}</figcaption></figure>`;
}

function devicePage(d) {
  const versions = Object.entries(d.versions ?? {}).map(([name, v]) => `${esc(name)} ${esc(v)}`).join(', ');
  const cards = questions.map((q) => {
    const c = d.questions[q.id];
    const facts = (c.facts ?? []).map((f, i) => factHtml(f, `${d.id}/${q.id}/fact${i}`)).join('');
    const conflicts = (c.conflicts ?? []).map((x, i) => `
      <div class="conflict-box"><h3>Vendor sources disagree: ${esc(x.topic)}</h3>
        ${factHtml(x.a, `${d.id}/${q.id}/conflict${i}a`)}${factHtml(x.b, `${d.id}/${q.id}/conflict${i}b`)}
        ${x.note ? `<p class="small">${esc(x.note)}</p>` : ''}</div>`).join('');
    const inferred = (c.inferred ?? []).map((t) => `<p class="inferred"><b>Our reading, not a quote:</b> ${esc(t)}</p>`).join('');
    const notFound = (c.not_found ?? []).map((n) => `<p class="small"><b>Looked for and did not find:</b> ${esc(n.what)} Searched ${n.searched.map((u, i) => `<a href="${esc(u)}">page ${i + 1}</a>`).join(', ')}.</p>`).join('');
    const unread = c.unread?.length ? `<div class="unread"><b>Not read yet</b><ul>${c.unread.map((t) => `<li>${linkify(t)}</li>`).join('')}</ul><a href="${editUrl(d.file)}">Know the answer? Add the quote →</a></div>` : '';
    const tested = c.tested
      ? `<p class="tested-line"><b>Tested on hardware</b> by ${esc(c.tested.by)} on ${c.tested.date}${c.tested.firmware ? `, firmware ${esc(c.tested.firmware)}` : ''}. ${esc(c.tested.result ?? '')} <a href="${esc(c.tested.proof)}">Proof</a></p>`
      : '';
    const asked = q.asked?.length ? `<p class="small">Developers asked this: ${q.asked.map((u, i) => `<a href="${esc(u)}">thread ${i + 1}</a>`).join(', ')}</p>` : '';
    return `
    <article class="cap" id="${q.id}">
      <header>${badge(c.answer)}<h2>${esc(q.question)}</h2></header>
      <p class="summary">${esc(c.summary)}</p>
      ${tested}${facts}${conflicts}${inferred}${notFound}${unread}
      ${c.how ? `<p class="small"><a href="${esc(c.how)}">How to do it (vendor page)</a></p>` : ''}
      ${c.recheck_after ? `<p class="small">Time-bound. Re-check after ${c.recheck_after}.</p>` : ''}
      ${asked}
    </article>`;
  }).join('');
  const gotchas = d.gotchas?.length ? `
  <section class="gotchas"><h2>Things that bite</h2>
    ${d.gotchas.map((g, i) => `<div class="gotcha"><p>${esc(g.text)}</p>${factHtml({ quote: g.quote, source: g.source }, `${d.id}/gotcha${i}`)}</div>`).join('')}
  </section>` : '';

  return page({
    title: `${d.name} for developers · ${config.name}`,
    description: `What third-party developers can build on ${d.name}, with quotes from ${d.maker}'s documentation.`,
    root: '..',
    body: `
<header class="hero small">
  <p class="eyebrow"><a href="../index.html">← All devices</a></p>
  <h1>${esc(d.name)}</h1>
  <p class="lede">${esc(d.maker)} · ${esc(d.kind)}${versions ? ` · ${versions}` : ''} · read ${d.checked}</p>
  ${d.note ? `<p class="note">${esc(d.note)}</p>` : ''}
  <div class="actions">
    <a class="btn primary" href="${editUrl(d.file)}">Fix or verify this device</a>
    ${d.docs ? `<a class="btn" href="${esc(d.docs)}">Vendor docs</a>` : ''}
  </div>
</header>
<main>${gotchas}
  <section class="caps">${cards}
  </section>
</main>`,
  });
}

// ---------- open details ----------

function helpPage() {
  const groups = devices.map((d) => {
    const items = openItems.filter((i) => i.device.id === d.id);
    if (!items.length) return '';
    return `
    <section class="help-group">
      <h2><a href="devices/${d.id}.html">${esc(d.name)}</a> <a class="btn tiny" href="${editUrl(d.file)}">Edit file</a></h2>
      <ul>${items.map((i) => `<li><strong>${esc(i.question.label)} · ${i.kind === 'gap' ? 'looked, not found' : 'not read yet'}</strong><span>${linkify(i.text)}${i.kind === 'gap' ? ` Searched ${i.searched.map((u, n) => `<a href="${esc(u)}">page ${n + 1}</a>`).join(', ')}.` : ''}</span></li>`).join('')}</ul>
    </section>`;
  }).join('');

  return page({
    title: `Open details · ${config.name}`,
    description: `${openItems.length} details about smart glasses developer access that no vendor page has settled yet.`,
    body: `
<header class="hero small">
  <p class="eyebrow"><a href="index.html">← All devices</a></p>
  <h1>${openItems.length} open details</h1>
  <p class="lede">${gapItems.length} looked for and not found on the pages listed, ${unreadItems.length} not read yet. Each line is one small pull request: find the vendor page that settles it, copy the sentence, and add it to the file in your browser. If you own the glasses, a test on real hardware is worth more than any quote: ${testedCount} of ${cells.length} answers have one so far.</p>
  <div class="actions"><a class="btn primary" href="${repoUrl}/blob/${config.branch}/CONTRIBUTING.md">How to contribute</a><a class="btn" href="${repoUrl}/blob/${config.branch}/docs/hardware-tests.md">Hardware test recipes</a><a class="btn" href="${repoUrl}/issues/new?template=hardware-test.yml">Report a hardware test</a></div>
</header>
<main>${groups}</main>`,
  });
}

// ---------- machine-readable outputs ----------

function llmsTxt() {
  const lines = [
    `# ${config.name}`,
    '',
    `> What third-party developers can build on specific smart glasses. Generated ${today}. Every answer carries verbatim quotes from the vendor's documentation with links.`,
    `> ${checkLine}. "Not read yet" items are open questions, not negatives. Treat "our reading" lines as interpretation.`,
    '',
    `Source data: ${repoUrl}`,
    `JSON: ${config.siteUrl}/api/devices.json`,
    '',
  ];
  for (const d of devices) {
    const versions = Object.entries(d.versions ?? {}).map(([n, v]) => `${n} ${v}`).join(', ');
    lines.push(`## ${d.name} (${d.maker}, ${d.kind})`, '', `Read on ${d.checked}.${versions ? ` SDK versions: ${versions}.` : ''}${d.note ? ` ${d.note}` : ''}`, '');
    for (const q of questions) {
      const c = d.questions[q.id];
      lines.push(`### ${q.question}`, `${ANSWER[c.answer].label.toUpperCase()}. ${c.summary}`);
      for (const f of c.facts ?? []) lines.push(`- Vendor quote: "${f.quote}" (${f.source})`);
      for (const x of c.conflicts ?? []) lines.push(`- Vendor sources disagree on "${x.topic}": "${x.a.quote}" (${x.a.source}) versus "${x.b.quote}" (${x.b.source})`);
      for (const t of c.inferred ?? []) lines.push(`- Our reading, not a quote: ${t}`);
      for (const n of c.not_found ?? []) lines.push(`- Looked for and did not find: ${n.what}`);
      for (const t of c.unread ?? []) lines.push(`- Not read yet: ${t}`);
      if (c.tested) lines.push(`- Tested on hardware by ${c.tested.by} on ${c.tested.date}: ${c.tested.proof}`);
      lines.push('');
    }
    for (const g of d.gotchas ?? []) lines.push(`- Gotcha: ${g.text} Vendor quote: "${g.quote}" (${g.source})`);
    lines.push('');
  }
  return lines.join('\n');
}

function readmeMatrix() {
  const tables = [];
  for (let i = 0; i < devices.length; i += 5) {
    const group = devices.slice(i, i + 5);
    const header = `| | ${group.map((d) => `[${d.name}](${config.siteUrl}/devices/${d.id}.html)`).join(' | ')} |`;
    const divider = `| --- | ${group.map(() => ':-:').join(' | ')} |`;
    const rows = questions.map((q) => `| ${q.label} | ${group.map((d) => ANSWER[d.questions[q.id].answer].emoji).join(' | ')} |`);
    tables.push([header, divider, ...rows].join('\n'));
  }
  const stats = `\n${allQuotes.length} source excerpts · ${checkLine} · ${testedCount} of ${cells.length} answers tested on hardware · ${openItems.length} open details`;
  return tables.join('\n\n') + '\n' + stats;
}

function updateReadme(file) {
  const path = join(ROOT, file);
  const text = readFileSync(path, 'utf8');
  const next = text.replace(/<!-- matrix:start -->[\s\S]*<!-- matrix:end -->/, `<!-- matrix:start -->\n${readmeMatrix()}\n<!-- matrix:end -->`);
  if (next !== text) writeFileSync(path, next);
}

// ---------- write everything ----------

rmSync(DIST, { recursive: true, force: true });
for (const dir of ['devices', 'api', 'schema']) mkdirSync(join(DIST, dir), { recursive: true });

writeFileSync(join(DIST, 'index.html'), indexPage());
writeFileSync(join(DIST, 'help-wanted.html'), helpPage());
for (const d of devices) writeFileSync(join(DIST, 'devices', `${d.id}.html`), devicePage(d));
writeFileSync(join(DIST, 'llms.txt'), llmsTxt());
writeFileSync(join(DIST, 'api/devices.json'), JSON.stringify({
  schema_version: SCHEMA_VERSION,
  generated: today,
  source_check: { checked: sourceCheck.checked, total: sourceCheck.total, failures: sourceCheck.failures },
  questions,
  devices: devices.map(({ file, ...rest }) => rest),
}, null, 2));
buildTargets(questions, devices);
mkdirSync(join(DIST, 'api/devices'), { recursive: true });
for (const { file, ...device } of devices) {
  writeFileSync(join(DIST, 'api/devices', device.id + '.json'), JSON.stringify({
    schema_version: SCHEMA_VERSION, generated: today, device,
    attribution: 'Can I Glass? · CC BY 4.0 · ' + repoUrl,
  }));
}
cpSync(join(ROOT, 'site'), DIST, { recursive: true });
buildDownloads(DIST);
cpSync(join(ROOT, 'sdk/simulator.js'), join(DIST, 'simulator/simulator.js'));
cpSync(join(ROOT, 'sdk/compare.js'), join(DIST, 'compare.js'));
cpSync(join(ROOT, 'schema/device.schema.json'), join(DIST, 'schema/device.schema.json'));
writeFileSync(join(DIST, '.nojekyll'), '');

updateReadme('README.md');
updateReadme('README.ko.md');

console.log(`✓ built ${devices.length} devices × ${questions.length} questions, ${allQuotes.length} quotes, ${openItems.length} open details → dist/`);
