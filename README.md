# Can I Glass?

**Can I build it on these smart glasses?** Answers for developers, quoted from the vendors' own docs.

[![PRs welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)
[![Code: MIT](https://img.shields.io/badge/code-MIT-blue.svg)](LICENSE)
[![Data: CC BY 4.0](https://img.shields.io/badge/data-CC%20BY%204.0-lightgrey.svg)](LICENSE-DATA.md)

[**Start without an account**](https://sonnypyo.github.io/caniglass/start/) · [Device finder](https://sonnypyo.github.io/caniglass/lab/) · [Agent setup](https://github.com/sonnypyo/caniglass/blob/main/docs/agents.md) · [Simulator](https://sonnypyo.github.io/caniglass/simulator/) · [Downloads](https://github.com/sonnypyo/caniglass/releases/tag/v2.0.1) · [Live table](https://sonnypyo.github.io/caniglass) · [Open details](https://sonnypyo.github.io/caniglass/help-wanted.html) · [한국어](README.ko.md)

**Building live captions?** Pick the display and microphone requirements. In this snapshot, three profiles document both, fourteen need more investigation and three are blocked. Open a result to inspect the vendor evidence and plan a real test.

[![Device finder showing live caption requirements, supported features and their sources](https://raw.githubusercontent.com/sonnypyo/caniglass/v2.0.1/docs/device-finder.png)](https://sonnypyo.github.io/caniglass/lab/)

[Connect Claude Code, Codex, Gemini CLI or Grok Build](https://github.com/sonnypyo/caniglass/blob/main/docs/agents.md) to run this check in your coding agent. [Propose another model](https://sonnypyo.github.io/caniglass/lab/#contribute) or [report a physical test](https://github.com/sonnypyo/caniglass/blob/main/docs/hardware-tests.md).

### Reproduce the result

The [public installation workflow](https://github.com/sonnypyo/caniglass/actions/workflows/rehearse.yml) uses [Release Rehearsal](https://github.com/sonnypyo/release-rehearsal) to verify downloads and run the same display and microphone query in isolated npm and Python installs. [Inspect the recorded hashes](https://sonnypyo.github.io/release-rehearsal/) or [review the pinned checks](https://github.com/sonnypyo/caniglass/blob/main/releases/rehearsal.json).

The same workflow runs [seven checks on the released MCP server](https://github.com/sonnypyo/caniglass/blob/main/releases/mcp/README.md) with [MCP Inspector Kit](https://github.com/sonnypyo/mcp-inspector-kit). They include an undocumented camera stream and recovery after rejected input. To compare the cost of a client session, use [Agent Cost Replay](https://github.com/sonnypyo/agent-cost-replay#input-formats) locally with your own rates. The MCP checks themselves require no model.

Building a browser prototype? Try [XR Session Lab](https://sonnypyo.github.io/xr-session-lab/) to reproduce a lost pose or a late callback. For physical evidence, [help measure Mentra Live JPEG dimensions](https://github.com/sonnypyo/caniglass/issues/1). [Other ways to contribute](CONTRIBUTING.md#focused-first-tasks) need no hardware.

## Try a project before buying hardware

[Preview a display](https://sonnypyo.github.io/caniglass/simulator/), send button and motion events, and replay a JSON trace. Use this to check application logic. Test on a real device before shipping.

[Download the offline kit](https://github.com/sonnypyo/caniglass/releases/download/v2.0.1/caniglass-offline.zip) · [SHA-256](https://github.com/sonnypyo/caniglass/releases/download/v2.0.1/caniglass-offline.zip.sha256)

Extract the entire archive and open `index.html`. Search, comparison and the simulator work without an account, connection or package install. External references still need a connection.

For the CLI, run this in the extracted directory with Node 20+. See the [tools guide](https://github.com/sonnypyo/caniglass/blob/main/docs/developer-tools.md) for the SDKs and MCP bundle.

```sh
node sdk/cli.js check --camera --display --microphone
```

<!-- matrix:start -->
| | [Meta Ray-Ban Display](https://sonnypyo.github.io/caniglass/devices/meta-ray-ban-display.html) | [Ray-Ban Meta (Gen 2)](https://sonnypyo.github.io/caniglass/devices/ray-ban-meta-gen-2.html) | [Even G2](https://sonnypyo.github.io/caniglass/devices/even-realities-g2.html) | [Mentra Live](https://sonnypyo.github.io/caniglass/devices/mentra-live.html) | [Brilliant Labs Halo](https://sonnypyo.github.io/caniglass/devices/brilliant-labs-halo.html) |
| --- | :-: | :-: | :-: | :-: | :-: |
| Draw on the display | ✅ | ➖ | ✅ | ➖ | ✅ |
| Display pixels | ℹ️ | ➖ | ℹ️ | ➖ | ℹ️ |
| Live camera frames | ✅ | ✅ | ➖ | ✅ | ❔ |
| High-resolution photo | ✅ | ✅ | ➖ | ✅ | 🟡 |
| Microphone audio | ✅ | ✅ | ✅ | ✅ | ✅ |
| Speaker output | ✅ | ✅ | ➖ | ✅ | ✅ |
| Head motion | ✅ | 🟡 | ✅ | 🟡 | ✅ |
| Touch and buttons | ✅ | 🟡 | ✅ | ✅ | ✅ |
| Runs on the glasses | 🟡 | ❌ | ❌ | ❌ | 🟡 |
| Getting access | 🟡 | 🟡 | ✅ | 🟡 | 🟡 |
| Test without hardware | 🟡 | ✅ | ✅ | 🟡 | 🟡 |
| Ship to users | 🟡 | 🟡 | ✅ | ✅ | ✅ |

| | [Even Realities G1](https://sonnypyo.github.io/caniglass/devices/even-realities-g1.html) | [Mentra Display](https://sonnypyo.github.io/caniglass/devices/mentra-display.html) | [NIMO](https://sonnypyo.github.io/caniglass/devices/nimo.html) | [Oakley Meta HSTN](https://sonnypyo.github.io/caniglass/devices/oakley-meta-hstn.html) | [Oakley Meta Vanguard](https://sonnypyo.github.io/caniglass/devices/oakley-meta-vanguard.html) |
| --- | :-: | :-: | :-: | :-: | :-: |
| Draw on the display | 🟡 | ✅ | ✅ | ❔ | ❔ |
| Display pixels | ℹ️ | ℹ️ | ℹ️ | ❔ | ❔ |
| Live camera frames | ❌ | ❌ | ❌ | 🟡 | 🟡 |
| High-resolution photo | ❌ | ❌ | ❌ | 🟡 | 🟡 |
| Microphone audio | 🟡 | 🟡 | 🟡 | 🟡 | 🟡 |
| Speaker output | ❌ | ❌ | ❌ | 🟡 | 🟡 |
| Head motion | 🟡 | 🟡 | 🟡 | 🟡 | 🟡 |
| Touch and buttons | ❔ | ❔ | 🟡 | 🟡 | 🟡 |
| Runs on the glasses | ❌ | ❌ | ❌ | ❌ | ❌ |
| Getting access | 🟡 | 🟡 | 🟡 | 🟡 | 🟡 |
| Test without hardware | 🟡 | 🟡 | 🟡 | 🟡 | 🟡 |
| Ship to users | ✅ | ✅ | ✅ | 🟡 | 🟡 |

| | [Ray-Ban Meta (Gen 1)](https://sonnypyo.github.io/caniglass/devices/ray-ban-meta-gen-1.html) | [Vuzix Z100](https://sonnypyo.github.io/caniglass/devices/vuzix-z100.html) | [XREAL 1S](https://sonnypyo.github.io/caniglass/devices/xreal-1s.html) | [XREAL Air](https://sonnypyo.github.io/caniglass/devices/xreal-air.html) | [XREAL Air 2](https://sonnypyo.github.io/caniglass/devices/xreal-air-2.html) |
| --- | :-: | :-: | :-: | :-: | :-: |
| Draw on the display | ❔ | 🟡 | ✅ | ✅ | ✅ |
| Display pixels | ❔ | ℹ️ | ℹ️ | ℹ️ | ℹ️ |
| Live camera frames | 🟡 | ❌ | 🟡 | ➖ | ➖ |
| High-resolution photo | 🟡 | ❌ | ❔ | ➖ | ➖ |
| Microphone audio | 🟡 | ❌ | 🟡 | 🟡 | 🟡 |
| Speaker output | 🟡 | ❌ | 🟡 | 🟡 | 🟡 |
| Head motion | 🟡 | ❌ | ✅ | ✅ | ✅ |
| Touch and buttons | 🟡 | ❔ | ❔ | ❔ | ❔ |
| Runs on the glasses | ❌ | ❌ | ❌ | ❌ | ❌ |
| Getting access | 🟡 | 🟡 | 🟡 | 🟡 | 🟡 |
| Test without hardware | 🟡 | 🟡 | 🟡 | 🟡 | 🟡 |
| Ship to users | 🟡 | ✅ | ❔ | ❔ | ❔ |

| | [XREAL Air 2 Pro](https://sonnypyo.github.io/caniglass/devices/xreal-air-2-pro.html) | [XREAL Air 2 Ultra](https://sonnypyo.github.io/caniglass/devices/xreal-air-2-ultra.html) | [XREAL Light](https://sonnypyo.github.io/caniglass/devices/xreal-light.html) | [XREAL One](https://sonnypyo.github.io/caniglass/devices/xreal-one.html) | [XREAL One Pro](https://sonnypyo.github.io/caniglass/devices/xreal-one-pro.html) |
| --- | :-: | :-: | :-: | :-: | :-: |
| Draw on the display | ✅ | ✅ | 🟡 | ✅ | ✅ |
| Display pixels | ℹ️ | ℹ️ | ℹ️ | ℹ️ | ℹ️ |
| Live camera frames | ➖ | 🟡 | ❔ | 🟡 | 🟡 |
| High-resolution photo | ➖ | ❔ | ❔ | ❔ | ❔ |
| Microphone audio | 🟡 | 🟡 | 🟡 | 🟡 | 🟡 |
| Speaker output | 🟡 | 🟡 | 🟡 | 🟡 | 🟡 |
| Head motion | ✅ | ✅ | ❔ | ✅ | ✅ |
| Touch and buttons | ❔ | ✅ | ❔ | ❔ | ❔ |
| Runs on the glasses | ❌ | ❌ | ❌ | ❌ | ❌ |
| Getting access | 🟡 | 🟡 | ❔ | 🟡 | 🟡 |
| Test without hardware | 🟡 | 🟡 | ❔ | 🟡 | 🟡 |
| Ship to users | ❔ | ❔ | ❔ | ❔ | ❔ |

455 source excerpts · 455 of 455 quotes matched on source pages on 2026-12-14 · 0 of 240 answers tested on hardware · 54 open details
<!-- matrix:end -->

✅ yes · 🟡 partly · ❌ no · ➖ the device lacks the hardware · ℹ️ informational · ❔ looked, not documented · ⚠️ vendor sources disagree

The [live table](https://sonnypyo.github.io/caniglass) shows a one-sentence answer in each cell. Click through for the quotes.

## When to use this

- **Before you buy a pair or pick a platform.** Tick what your app needs and see which devices cover it and what blocks the others.
- **When your coding agent invents an API.** Point it at [`llms.txt`](https://sonnypyo.github.io/caniglass/llms.txt). It carries the quotes and links, so the agent can show its evidence.

It is a reference, not a tutorial. Once you have chosen a device, the vendor's docs are the place to be.

## SDK and MCP server

Install the [v2.0.1 release](https://github.com/sonnypyo/caniglass/releases/tag/v2.0.1) with Node.js 20+.
Both interfaces read the packaged snapshot locally. The site may have newer data.

```sh
npm install https://github.com/sonnypyo/caniglass/releases/download/v2.0.1/caniglass-2.0.1.tgz
```

### JavaScript and TypeScript

```js
import { listDevices, listQuestions, compareDevices, getCapability, getMetadata } from 'caniglass';

console.log(getMetadata(), listDevices(), listQuestions());
console.table(compareDevices(['display_draw', 'camera_frames']));
console.log(getCapability('brilliant-labs-halo', 'camera_frames'));
```

Use question IDs with a `need` for comparisons. A `no` verdict has a blocker.
A `partly` verdict lists limits or unclear evidence. A `yes` means the selected
capabilities have documented support. Look up individual answers for quotes,
conflicting sources and hardware evidence. Invalid IDs, empty selections and
duplicate requirements throw `RangeError`.

### MCP over stdio

After installation, set the absolute path to the installed entry point in your MCP client.
No API key or network service is needed to run it.

```json
{
  "mcpServers": {
    "caniglass": {
      "command": "node",
      "args": ["/absolute/path/to/project/node_modules/caniglass/sdk/mcp.js"]
    }
  }
}
```

- `list_catalog` takes `{}` and returns devices and questions.
- `recommend_devices` ranks a shortlist with evidence and counts. Use the `plan_glasses_app` prompt to turn a brief into a test plan.
- `compare_devices` accepts `{"requirements":["display_draw","camera_frames"]}`.
- `get_capability` accepts `{"deviceId":"brilliant-labs-halo","questionId":"camera_frames"}`.

All four tools are read-only and return text and structured results with source-check dates and attribution.
The installed CLI is `caniglass-mcp`. In a checkout, run `npm ci && npm run build` first, then use `node sdk/mcp.js`.

## How an answer is built

```yaml
camera_photo:
  answer: supported
  summary: Standalone photo capture up to the native sensor resolution, 4032 x 3024, delivered as JPEG or HEIC.
  facts:
    - quote: "Photo for standalone, high-quality still capture at up to the native sensor resolution."
      source: https://wearables.developer.meta.com/docs/develop/dat/camera-capture/
  unread:
    - Whether the FULL size is available on this model.
```

- **`facts`** are verbatim vendor sentences, 25 words or fewer, each with its link. A summary may only say what its quotes say.
- **`inferred`** holds anything we conclude beyond the quotes. The site labels it "our reading, not a quote".
- **`unread`** means a relevant page exists and nobody has read it yet. It is shown as an open detail, never as a guess.
- **`not_found`** means we looked and found nothing, with the pages we searched. It is listed as an open detail too.
- **`conflicts`** records two vendor sources that disagree. Both are shown. Nobody picks a winner.
- **`tested`** records a check on real hardware, with a link to the proof.

## How it stays honest

`npm run check-sources` re-fetches every source page and looks for each quote after normalizing case, punctuation, markup and whitespace. Pages that only render with JavaScript are read through headless Chrome. A quote that goes missing twice in a row is flagged on the site.

A passing check means the vendor page still says this. It does not prove the feature works. Only a hardware test does, and the table says how many answers have one.

## Contribute

You do not need to clone anything. Each device is one YAML file you can edit in the browser.

1. **Close an open detail.** Pick a line from the [open details](https://sonnypyo.github.io/caniglass/help-wanted.html), find the vendor page that settles it, and add the quote.
2. **Test on your own glasses.** Follow a recipe in [docs/hardware-tests.md](https://github.com/sonnypyo/caniglass/blob/main/docs/hardware-tests.md) and add a `tested` entry with proof. On Meta Ray-Ban Display, the [probe Web App](https://sonnypyo.github.io/caniglass/probe/) does most of it for you.
3. **Add a device.** Copy [`data/devices/_template.yaml`](https://github.com/sonnypyo/caniglass/blob/main/data/devices/_template.yaml). A new device is merged when all twelve questions have a quoted answer or a `not_found` with the pages searched.

Details are in [CONTRIBUTING.md](CONTRIBUTING.md).

## Use the data

- [`/api/devices.json`](https://sonnypyo.github.io/caniglass/api/devices.json) carries `schema_version`. It only changes when a field is removed or changes meaning.
- [`/llms.txt`](https://sonnypyo.github.io/caniglass/llms.txt) is the same content as plain text for AI agents.

Data is CC BY 4.0. Use it anywhere and link back.

## Run it locally

```bash
npm ci
npm run build
npm test
npm run check-sources
npm run serve
```

## License and disclaimer

Code is [MIT](LICENSE). Data under `data/` is [CC BY 4.0](LICENSE-DATA.md). This project is not affiliated with any glasses maker. Product names identify the products and nothing more. Quotes are short excerpts from the linked vendor pages and remain their owners' text.
