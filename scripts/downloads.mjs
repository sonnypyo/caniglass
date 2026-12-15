import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { config, ROOT } from './lib.mjs';

const checksums = join(ROOT, 'releases');
const repo = 'https://github.com/' + config.repo;
const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

function loadRelease(filename) {
  const version = filename.replace(/\.sha256$/, '');
  if (!/^\d+\.\d+\.\d+$/.test(version)) throw new Error('Invalid release ' + filename);
  const base = repo + '/releases/download/v' + version + '/';
  const files = new Map();
  for (const line of readFileSync(join(checksums, filename), 'utf8').trim().split(/\r?\n/)) {
    const match = /^([a-f0-9]{64})  (caniglass[.\w-]+)$/.exec(line);
    if (!match || files.has(match[2])) throw new Error('Invalid checksum in ' + filename);
    files.set(match[2], { name: match[2], sha256: match[1], url: base + match[2] });
  }
  const asset = name => {
    if (!files.has(name)) throw new Error('Missing release file ' + name);
    return files.get(name);
  };
  const prefix = 'caniglass-' + version;
  return {
    version, checksums: base + 'SHA256SUMS', assets: [...files.values()],
    wheel: asset(prefix + '-py3-none-any.whl'), npm: asset(prefix + '.tgz'),
    kit: asset('caniglass-offline.zip'), mcp: asset('caniglass.mcpb'), jar: asset(prefix + '.jar'),
  };
}

function writeIndex(dist, releases) {
  const simple = join(dist, 'simple');
  mkdirSync(join(simple, 'caniglass'), { recursive: true });
  const page = links => '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
    '<title>Can I Glass? · Python packages</title></head><body>' + links + '</body></html>\n';
  writeFileSync(join(simple, 'index.html'), page('<a href="caniglass/">caniglass</a>'));
  const links = releases.map(({ wheel }) =>
    '<a data-requires-python="&gt;=3.10" href="' + wheel.url + '#sha256=' + wheel.sha256 + '">' +
    wheel.name + '</a><br>').join('\n');
  writeFileSync(join(simple, 'caniglass/index.html'), page(links));
}

function startPage(release, korean) {
  const { version, npm, wheel, kit, mcp, jar, checksums } = release;
  const t = (en, ko) => korean ? ko : en;
  const code = command => '<div class="command"><pre><code>' + escape(command) +
    '</code></pre><button type="button" hidden>' + t('Copy', '복사') + '</button></div>';
  const title = t('Start without an account', '로그인 없이 시작하기');
  const direct = wheel.url + '#sha256=' + wheel.sha256;
  const sections = [
    ['Python', t('Python 3.10+ · Choose one command. The first uses our own package index. The second pins the exact wheel by hash.',
      'Python 3.10 이상에서 두 명령 중 하나를 사용하세요. 첫 번째는 프로젝트 전용 목록을 사용하고 두 번째는 파일 해시까지 고정합니다.'),
      code('python3 -m pip install --index-url ' + config.siteUrl + '/simple/ caniglass==' + version) +
      code('python3 -m pip install --no-index "' + direct + '"') +
      code('python3 -c "import caniglass as cg; print(cg.recommend_devices([\'display_draw\', \'microphone\'])[\'exact\'])"')],
    [t('Node.js and CLI', 'Node.js와 명령줄'), t('Node 20+ · Run once via npm exec or install the SDK in your project. npm downloads public dependencies.',
      'Node 20 이상에서 한 번 실행하거나 프로젝트에 설치하세요. npm이 공개 의존성을 내려받습니다.'),
      code('npm exec --package=' + npm.url + ' -- caniglass recommend --display --microphone') +
      code('npm install --ignore-scripts ' + npm.url)],
    [t('Browser JavaScript', '브라우저 JavaScript'), t('Use this in a browser module or the console on an HTTPS page. Queries the current public snapshot.',
      'HTTPS 페이지의 브라우저 콘솔이나 모듈에서 실행하세요. 공개된 최신 데이터를 사용합니다.'),
      code("const { recommendDevices } = await import('" + config.siteUrl + "/api/caniglass.js');\n" +
        "console.table((await recommendDevices(['display_draw', 'microphone'])).matches);")],
    ['MCP', t('Import the bundle into a compatible client, or run the following in a fresh directory with Node 20+. The stdio server waits for a client. Model providers may require their own accounts.',
      '호환 클라이언트에 번들을 가져오거나 Node 20 이상과 빈 폴더에서 아래 명령을 실행하세요. 서버는 표준 입출력 연결을 기다립니다. AI 서비스 계정은 별도입니다.'),
      '<a href="' + mcp.url + '">caniglass.mcpb ↓</a> · <a href="' + repo + '/blob/v' + version + '/docs/agents.md">' +
      t('Four client examples', 'AI 클라이언트 4종 연결 예제') + '</a>' +
      code('curl -fL "' + mcp.url + '" -o caniglass.mcpb\n' +
        'echo "' + mcp.sha256 + '  caniglass.mcpb" | shasum -a 256 -c - &&\n' +
        'unzip -q caniglass.mcpb -d caniglass-mcp &&\nnode caniglass-mcp/sdk/mcp.js')],
    ['Kotlin / JVM', t('Download the JAR or use this Gradle repository in a Kotlin JVM project.',
      'JAR을 내려받거나 Kotlin JVM 프로젝트의 Gradle에 추가하세요.'),
      '<a href="' + jar.url + '">' + jar.name + ' ↓</a>' +
      code('repositories {\n    ivy {\n        url = uri("' + repo + '/releases/download")\n' +
        '        patternLayout { artifact("v[revision]/[artifact]-[revision].[ext]") }\n' +
        '        metadataSources { artifact() }\n        content { includeModule("io.github.sonnypyo", "caniglass") }\n' +
        '    }\n}\ndependencies { implementation("io.github.sonnypyo:caniglass:' + version + '") }')],
  ];
  return `<!doctype html>
<html lang="${t('en', 'ko')}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} · Can I Glass?</title>
<link rel="stylesheet" href="../style.css">
<link rel="stylesheet" href="start.css">
</head>
<body>
<nav class="topbar">
  <a class="brand" href="../index.html">Can I Glass<span>?</span></a>
  <a href="${t('ko.html', 'index.html')}">${t('한국어', 'English')}</a>
</nav>
<main>
  <header>
    <p class="tag">CAN I GLASS? &nbsp; / &nbsp; V${version}</p>
    <h1>${title}</h1>
    <p>${t('Compare devices now, or download the full kit and open index.html after extracting it.',
      '바로 기기를 비교하거나 오프라인 ZIP을 모두 압축 해제한 뒤 index.html을 여세요.')}</p>
    <div class="actions">
      <a class="primary" href="../lab/">${t('Find a device', '기기 추천 열기')} →</a>
      <a href="${kit.url}">${t('Offline ZIP', '오프라인 ZIP')} ↓</a>
      <a href="../simulator/">${t('Simulator', '시뮬레이터')}</a>
    </div>
    <p class="small">${t('The kit includes local JavaScript and Python SDKs. Use them without a package manager.',
      'ZIP 안에 JavaScript·Python SDK가 들어 있어 npm이나 pip 없이도 사용할 수 있습니다.')}</p>
  </header>
  <h2>${t('Developer options', '개발 환경별 설치 방법')}</h2>
  ${sections.map(([name, info, body]) => '<details><summary>' + name + '</summary><p>' + info + '</p>' + body + '</details>').join('\n  ')}
  <div class="foot">
    <a href="../api/devices.json">JSON API</a> · <a href="../api/release.json">${t('Release files', '배포 파일 목록')}</a> ·
    <a href="${checksums}">SHA-256</a> · <a href="${repo}/releases/tag/v${version}">GitHub</a>
  </div>
</main>
<script src="copy.js" defer></script>
</body>
</html>\n`;
}

export function buildDownloads(dist) {
  const releases = readdirSync(checksums).filter(name => name.endsWith('.sha256'))
    .map(loadRelease).sort((a, b) => b.version.localeCompare(a.version, 'en', { numeric: true }));
  if (!releases.length) throw new Error('Missing public release checksums');
  const current = releases[0];
  writeIndex(dist, releases);
  const { version, assets, checksums: url } = current;
  writeFileSync(join(dist, 'api/release.json'), JSON.stringify({ version, checksums: url, assets }, null, 2));
  writeFileSync(join(dist, 'start/index.html'), startPage(current, false));
  writeFileSync(join(dist, 'start/ko.html'), startPage(current, true));
}
