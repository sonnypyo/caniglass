// Re-fetches every source page and checks that each stored quote still matches after normalization.
// Run with: npm run check-sources          (add -- --write to record the result in data/source-check.json)
//
// A passing check means the vendor page still says this. It does not prove the claim is true on hardware.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ROOT, loadDevices, loadSourceCheck, quotesOf } from './lib.mjs';

const WRITE = process.argv.includes('--write');
const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium-browser',
  '/usr/bin/chromium',
].filter(Boolean);
const chrome = CHROME_CANDIDATES.find((path) => existsSync(path));

/** Lowercase letters and digits only, so spacing, punctuation, markup and escaping cannot cause a false alarm. */
function normalise(text) {
  let s = text;
  for (let i = 0; i < 4; i += 1) s = s.replaceAll('\\\\', '\\');
  s = s.replace(/\\u([0-9a-fA-F]{4})/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
  s = s.replace(/\\[nrt"/]/g, ' ');
  s = s.replace(/&(amp|lt|gt|quot|#39|#x27|nbsp);/g, ' ').replace(/&#x?[0-9a-fA-F]+;/g, ' ');
  s = s.replace(/<[^>]+>/g, ' ');
  return s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function rawUrl(url) {
  const blob = url.match(/^https:\/\/github\.com\/([^/]+\/[^/]+)\/blob\/(.+)$/);
  return blob ? `https://raw.githubusercontent.com/${blob[1]}/${blob[2]}` : url;
}

async function fetchPlain(url) {
  try {
    const res = await fetch(rawUrl(url), { headers: { 'user-agent': 'Mozilla/5.0 (caniglass source check)' }, redirect: 'follow', signal: AbortSignal.timeout(15_000) });
    return res.ok ? await res.text() : '';
  } catch {
    return '';
  }
}

/** Some vendor docs only render with JavaScript, so fall back to a headless browser. */
function fetchRendered(url) {
  if (!chrome) return '';
  const profile = mkdtempSync(join(tmpdir(), 'caniglass-'));
  try {
    return execFileSync(chrome, [
      '--headless=new', '--disable-gpu', '--lang=en-US',
      '--virtual-time-budget=12000', `--user-data-dir=${profile}`, '--dump-dom', url,
    ], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'], timeout: 60_000 });
  } catch {
    return '';
  } finally {
    rmSync(profile, { recursive: true, force: true });
  }
}

const quotes = loadDevices().flatMap(quotesOf);
const bySource = new Map();
for (const q of quotes) bySource.set(q.source, [...(bySource.get(q.source) ?? []), q]);

const previous = loadSourceCheck().quotes ?? {};
const results = {};
let failures = 0;

for (const [source, list] of bySource) {
  if (new URL(source).protocol !== 'https:') throw new Error('Expected HTTPS source');
  const page = normalise(await fetchPlain(source));
  let missing = list.filter((q) => !page.includes(normalise(q.quote)));
  if (missing.length) {
    const rendered = normalise(fetchRendered(source));
    missing = missing.filter((q) => !rendered.includes(normalise(q.quote)));
  }
  for (const q of list) {
    const ok = !missing.includes(q);
    const misses = ok ? 0 : (previous[q.key]?.misses ?? 0) + 1;
    results[q.key] = { ok, misses };
    if (!ok) {
      failures += 1;
      console.log(`  ✕ ${q.key}\n      "${q.quote}"\n      not found on ${source}`);
    }
  }
  console.log(`${missing.length ? '✕' : '✓'} ${list.length - missing.length}/${list.length}  ${source}`);
}

console.log(`\n${quotes.length - failures}/${quotes.length} quotes matched on ${bySource.size} pages.`);
if (!chrome) console.log('Note: no Chrome found, so pages that need JavaScript could not be read. Set CHROME_PATH.');
if (WRITE) {
  writeFileSync(join(ROOT, 'data/source-check.json'), `${JSON.stringify({ checked: new Date().toISOString().slice(0, 10), total: quotes.length, failures, quotes: results }, null, 2)}\n`);
  console.log('Recorded in data/source-check.json');
}
process.exit(failures ? 1 : 0);
