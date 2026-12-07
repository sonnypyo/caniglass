# Can I Glass?

**Can I build it on these smart glasses?** Answers for developers, quoted from the vendors' own docs.

[![PRs welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)
[![Code: MIT](https://img.shields.io/badge/code-MIT-blue.svg)](LICENSE)
[![Data: CC BY 4.0](https://img.shields.io/badge/data-CC%20BY%204.0-lightgrey.svg)](LICENSE-DATA.md)

[Live table](https://sonnypyo.github.io/caniglass) · [Open details](https://sonnypyo.github.io/caniglass/help-wanted.html) · [한국어](README.ko.md)

Every smart glasses maker opens a different slice of the hardware, and the details that decide your project sit deep in the docs: stream resolution, whether a full-resolution photo is possible, whether your code can run without the phone, whether you can ship to the public at all. Blog round-ups get these wrong and go stale.

This project answers twelve concrete questions for each device. **Every answer stores the vendor's own sentence and a link**, and a script re-checks that each sentence is still on the page.

<!-- matrix:start -->
| | [Meta Ray-Ban Display](https://sonnypyo.github.io/caniglass/devices/meta-ray-ban-display.html) | [Ray-Ban Meta (Gen 2)](https://sonnypyo.github.io/caniglass/devices/ray-ban-meta-gen-2.html) | [Even G2](https://sonnypyo.github.io/caniglass/devices/even-realities-g2.html) | [Mentra Live](https://sonnypyo.github.io/caniglass/devices/mentra-live.html) |
| --- | :-: | :-: | :-: | :-: |
| Draw on the display | ✅ | ➖ | ✅ | ➖ |
| Display pixels | ℹ️ | ➖ | ℹ️ | ➖ |
| Live camera frames | ✅ | ✅ | ➖ | ✅ |
| High-resolution photo | ✅ | ✅ | ➖ | ✅ |
| Microphone audio | ✅ | ✅ | ✅ | ✅ |
| Speaker output | ✅ | ✅ | ➖ | ✅ |
| Head motion | ✅ | 🟡 | ✅ | 🟡 |
| Touch and buttons | ✅ | 🟡 | ✅ | ✅ |
| Runs on the glasses | 🟡 | ❌ | ❌ | ❌ |
| Getting access | 🟡 | 🟡 | ✅ | 🟡 |
| Test without hardware | 🟡 | ✅ | ✅ | 🟡 |
| Ship to users | 🟡 | 🟡 | ✅ | ✅ |

158 vendor quotes · 158 of 158 quotes found word for word on the vendor pages on 2026-12-07 · 0 of 48 answers tested on hardware · 22 open details
<!-- matrix:end -->

✅ yes · 🟡 partly · ❌ no · ➖ the device lacks the hardware · ℹ️ informational · ❔ looked, not documented · ⚠️ vendor sources disagree

The [live table](https://sonnypyo.github.io/caniglass) shows a one-sentence answer in each cell. Click through for the quotes.

## When to use this

- **Before you buy a pair or pick a platform.** Tick what your app needs and see which devices cover it and what blocks the others.
- **When your coding agent invents an API.** Point it at [`llms.txt`](https://sonnypyo.github.io/caniglass/llms.txt). It carries the quotes and links, so the agent can show its evidence.

It is a reference, not a tutorial. Once you have chosen a device, the vendor's docs are the place to be.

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

`npm run check-sources` re-fetches every source page and looks for every quote, word for word. Pages that only render with JavaScript are read through headless Chrome. A quote that goes missing twice in a row is flagged on the site.

A passing check means the vendor page still says this. It does not prove the feature works. Only a hardware test does, and the table says how many answers have one.

## Contribute

You do not need to clone anything. Each device is one YAML file you can edit in the browser.

1. **Close an open detail.** Pick a line from the [open details](https://sonnypyo.github.io/caniglass/help-wanted.html), find the vendor page that settles it, and add the quote.
2. **Test on your own glasses.** Follow a recipe in [docs/hardware-tests.md](docs/hardware-tests.md) and add a `tested` entry with proof. On Meta Ray-Ban Display, the [probe Web App](https://sonnypyo.github.io/caniglass/probe/) does most of it for you.
3. **Add a device.** Copy [`data/devices/_template.yaml`](data/devices/_template.yaml). A new device is merged when all twelve questions have a quoted answer or a `not_found` with the pages searched.

Details are in [CONTRIBUTING.md](CONTRIBUTING.md).

## Use the data

- [`/api/devices.json`](https://sonnypyo.github.io/caniglass/api/devices.json) carries `schema_version`. It only changes when a field is removed or changes meaning.
- [`/llms.txt`](https://sonnypyo.github.io/caniglass/llms.txt) is the same content as plain text for AI agents.

Data is CC BY 4.0. Use it anywhere and link back.

## Run it locally

```bash
npm install
npm run build
npm run check-sources
npm run serve
```

## License and disclaimer

Code is [MIT](LICENSE). Data under `data/` is [CC BY 4.0](LICENSE-DATA.md). This project is not affiliated with any glasses maker. Product names identify the products and nothing more. Quotes are short excerpts from the linked vendor pages and remain their owners' text.
