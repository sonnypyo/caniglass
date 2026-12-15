# Using Can I Glass? in a project

[Release files](https://github.com/sonnypyo/caniglass/releases/tag/v2.0.0) ·
[Interactive simulator](https://sonnypyo.github.io/caniglass/simulator/) ·
[Evidence table](https://sonnypyo.github.io/caniglass/)

All release artifacts share an offline snapshot. Each positive answer requires source
evidence. A partial verdict may include both limitations and unanswered questions.
Open the device page to review the scope, source links and any hardware tests.

## Use the release without account setup

[Open the installer guide](https://sonnypyo.github.io/caniglass/start/) or choose the [Korean guide](https://sonnypyo.github.io/caniglass/start/ko.html). The published release files work without an npm or PyPI account. The offline ZIP works without either package manager. A coding agent may have separate sign-in requirements.

For a Python virtual environment, the project hosts a small [Python package index](https://sonnypyo.github.io/caniglass/simple/) linking to verified wheels on GitHub. Limit the index override to this command.

```sh
python3 -m pip install --index-url https://sonnypyo.github.io/caniglass/simple/ caniglass==2.0.0
```

For a browser application, import the public ES module from an HTTPS page. It fetches the latest snapshot without credentials. Use the pinned release files for reproducible builds.

```js
const { recommendDevices } = await import('https://sonnypyo.github.io/caniglass/api/caniglass.js');
const results = await recommendDevices(['display_draw', 'microphone']);
console.log(results.generated, results.matches, results.attribution);
```

The [release manifest](https://sonnypyo.github.io/caniglass/api/release.json) includes each download URL and SHA-256. For a new stable release, verify the uploaded files before copying their SHA256SUMS into `releases/VERSION.sha256`. Keep published manifests for older versions. The site build selects the highest stable version and retains links to previous wheels.

## Device finder and JSON API

[Open the playground](https://sonnypyo.github.io/caniglass/lab/) to change requirements and inspect the raw JSON under **Developer playground**. Try the [coding agent examples](agents.md) or call the same local function from Node.

```js
import { recommendDevices } from 'caniglass';

const result = recommendDevices(['display_draw', 'microphone'], 3);
console.log(result.exact, result.matches.map(d => d.name));
```

Use Python's `caniglass.recommend_devices(["display_draw", "microphone"], limit=3)` for the same result. The JavaScript and Python recommendation functions accept 1–10 results. MCP returns the same fields plus metadata.

- [GET /api/devices.json](https://sonnypyo.github.io/caniglass/api/devices.json) lists the selectable questions and full snapshot.
- [GET /api/devices/mentra-live.json](https://sonnypyo.github.io/caniglass/api/devices/mentra-live.json) returns one profile with schema version, date and attribution. Replace the slug with an ID from the full snapshot. Unknown IDs return 404.

Browser diagnostics report exposed APIs without requesting access. A local JPEG header check shows encoded dimensions, independent of EXIF rotation. Images stay local. An image size alone cannot establish the model or firmware that produced it. Use the physical test form to provide context and redacted evidence.

## Offline kit

[Download the ZIP](https://github.com/sonnypyo/caniglass/releases/download/v2.0.0/caniglass-offline.zip)
and its [checksum](https://github.com/sonnypyo/caniglass/releases/download/v2.0.0/caniglass-offline.zip.sha256).
Verify the file, extract the whole folder and open `index.html` in a modern browser.
The comparison table and simulator work from disk. Links to sources and GitHub need an internet connection.

The following commands run inside the extracted directory, with Node 20+ and Python 3.10+ respectively.

```sh
node sdk/cli.js check --camera --display --microphone
python3 -c "import caniglass as cg; print(cg.get_capability('mentra-live', 'camera_photo'))"
```

Import the JavaScript SDK from `./sdk/index.js`. The complete release includes the Kotlin JAR
and MCP bundle in `extras/`. The individual installation methods below are optional.

To build the core ZIP from a checkout after `npm run build`, run `python3 scripts/offline.py`.
Use `--release PATH` to bundle a verified release directory's JAR and MCPB with matching
entries in SHA256SUMS. Run `python3 -m unittest discover -s test -p test_offline.py` to exercise the archive.

## CLI

```sh
npm install https://github.com/sonnypyo/caniglass/releases/download/v2.0.0/caniglass-2.0.0.tgz
npx caniglass list
npx caniglass check --camera --display --microphone
npx caniglass check --device mentra-live --camera-photo --strict --json
npx caniglass get mentra-live camera_photo --json
```

Use Node 20 or newer. The two shorthand flags select `camera_frames` and `display_draw`.
Run `npx caniglass --help` for the full set. With `--strict`, exit code 1 means
no selected device fully satisfies the requirements. Invalid inputs exit 2.

## GitHub Actions

A composite action compares **one** device offline. Put this in a job with
Bash and Node 20+ available. No hardware, network call by the check, or tokens are required.
For reproducible builds, pin the action to a reviewed commit.

```yaml
- uses: sonnypyo/caniglass@v2.0.0
  id: glasses
  with:
    device: mentra-live
    requirements: camera_frames, microphone
    strict: 'true'
```

The `verdict` output is `yes`, `partly` or `no`. With `strict: 'false'` the
action still rejects invalid inputs and reports the verdict without failing on gaps.

## Python

```sh
python -m pip install https://github.com/sonnypyo/caniglass/releases/download/v2.0.0/caniglass-2.0.0-py3-none-any.whl
```

See [the Python guide](../python/README.md) for examples. No runtime dependencies.

## Kotlin/JVM

Download `caniglass-2.0.0.jar` into the module's `libs/` directory. In a Kotlin
project add `implementation(files("libs/caniglass-2.0.0.jar"))` to the dependencies
block. The JAR uses the Kotlin standard library. It carries IDs and answers only.
Use the JSON API or Python and JS SDKs for the full evidence.

```kotlin
import io.github.sonnypyo.caniglass.CanIGlass

fun main() {
    println(CanIGlass.getAnswer("even-realities-g2", "display_draw"))
    println(CanIGlass.compareDevices(listOf("display_draw", "microphone")))
}
```

## MCP

Import the release's `caniglass.mcpb` with a bundle-capable client, or use the
[stdio setup](../README.md#sdk-and-mcp-server). The bundle includes its JS dependencies.
Check its SHA-256 against `server.json` before opening it. The registry name is
`io.github.sonnypyo/caniglass`. No API keys or account required for queries.

## Simulator

Use the hosted demo, or unzip `caniglass-simulator.zip` and run
`python3 -m http.server 4173 --bind 127.0.0.1` from the extracted directory.
Open http://127.0.0.1:4173/. Select the display, send a message, move the sliders
and try a tap, a double press and a hold. Export saves up to 256 events as local
JSON. Avoid sharing private text in traces. Import validates every event before
replacing the current trace. Replay advances every 320 ms.

Use the same deterministic reducer in a test without a browser.

```js
import { replay } from 'caniglass/simulator';
const state = replay([
  { type: 'preset', value: 'g2' },
  { type: 'text', value: 'Next exit' },
  { type: 'motion', yaw: 15, pitch: -5 },
  { type: 'button', value: 'double' },
]);
console.assert(state.yaw === 0 && state.pitch === 0);
```

The three presets use the documented drawable resolution of
[Even G2](../data/devices/even-realities-g2.yaml),
[Halo](../data/devices/brilliant-labs-halo.yaml) and
[Meta Ray-Ban Display](../data/devices/meta-ray-ban-display.yaml).
Synthetic events only demonstrate application state. SDK support, optical fit,
sensor fidelity, latency and colors need separate device checks.

## Development checks

Edit the YAML once. The build creates the website, action catalog, Python snapshot
and Kotlin catalog. Commit changes to `action/catalog.json` with their source data.
Run these checks in a checkout with Node, Python 3.10+, a JDK and Kotlin installed.

```sh
npm ci
npm run build
npm test
PYTHONPATH=python/src python3 -m unittest discover -s python/tests
kotlinc kotlin/CanIGlass.kt dist/kotlin/Catalog.kt -jvm-target 1.8 -d dist/caniglass.jar
jar uf dist/caniglass.jar LICENSE LICENSE-DATA.md
kotlinc kotlin/Check.kt -cp dist/caniglass.jar -include-runtime -d dist/check.jar
PYTHONPATH=python/src node scripts/parity.mjs dist/caniglass.jar:dist/check.jar
```

On Windows use the platform classpath separator. The parity check compares every
selectable requirement individually and all requirements together, including
blockers, limitations and gaps.

Code under MIT. Data from [Can I Glass?](https://github.com/sonnypyo/caniglass), CC BY 4.0.
