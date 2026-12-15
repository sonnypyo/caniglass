# Contributing

Most contributions are a few lines in one YAML file. You can do all of it in the browser: open a device page on the [site](https://sonnypyo.github.io/caniglass), press **Fix or verify this device**, edit, and press **Commit changes**. GitHub opens the pull request for you, and a check tells you in plain language if something is missing.

## Focused first tasks

- Pick one [unanswered detail](https://sonnypyo.github.io/caniglass/help-wanted.html) and supply the vendor URL, a matching excerpt and the SDK version. Keep unknown fields unknown when the source is ambiguous.
- Try the [public setup guide](https://sonnypyo.github.io/caniglass/start/) in a fresh environment. If a step fails, include the OS, package manager version, selected asset and the smallest reproducible command. Remove personal paths and credentials.
- With a Mentra Live device, [report the four JPEG capture dimensions](https://github.com/sonnypyo/caniglass/issues/1) using the [hardware protocol](https://github.com/sonnypyo/caniglass/blob/main/docs/hardware-tests.md). Share dimensions and versions only. Keep the photos private.

## The one rule

**A summary may only say what its quotes say.** If you cannot quote the vendor for it, it is not a fact yet. Put it under `unread` (nobody has read the page) or `inferred` (our own conclusion, shown labelled).

## What a cell looks like

```yaml
questions:
  camera_frames:
    answer: supported
    summary: Video frames reach your phone app at up to 720 x 1280 and 30 fps.
    facts:
      - quote: "Valid frameRate values are 2, 7, 15, 24, or 30 FPS."
        source: https://example.com/docs/streaming/
        source_updated: "2026-11-05"      # only if the page prints an updated date
    how: https://example.com/docs/streaming/   # optional, vendor API page or official sample
    inferred:
      - Something we conclude that no quote states.
    unread:
      - A detail where the page exists but has not been read.
    not_found:
      - what: Field of view.
        searched:
          - https://example.com/docs/display/
```

### `answer`

| Value | Use it when |
| --- | --- |
| `supported` | A vendor sentence says it works. A link title or table of contents entry is not enough. |
| `partial` | It works with a real limit, or the vendor only points at it and the detail is unread. |
| `unsupported` | A vendor sentence says no. |
| `no_hardware` | The device lacks the part. |
| `info` | The question is informational, such as display pixels. |
| `not_documented` | You looked and found nothing. Needs `not_found` with the pages you searched. |
| `conflicting` | Two vendor sources disagree. Needs `conflicts` with both quotes. Do not pick a winner. |

### Quotes

- Copy the sentence exactly. Use 25 words or fewer and link to the HTTPS source.
- Vendor sources only: official docs, the vendor's own repositories, or a staff answer in the vendor's official forum.
- Run `npm run check-sources` if you can. It fetches the page and looks for your quote word for word. The same check runs every month.

### When sources disagree

Add both under `conflicts`, set `answer: conflicting` if the disagreement decides the answer, and leave it. A hardware test or a correction from the vendor settles it. A newer date does not.

## Three kinds of contribution

### 1. Close an open detail

The [open details page](https://sonnypyo.github.io/caniglass/help-wanted.html) lists every `not_found` and `unread` line. Find the vendor page that settles it, add the quote under `facts`, adjust the summary, and delete the line you closed.

### 2. Test on real hardware

See [docs/hardware-tests.md](https://github.com/sonnypyo/caniglass/blob/main/docs/hardware-tests.md). You can [report a test without editing YAML](https://github.com/sonnypyo/caniglass/issues/new?template=hardware-test.yml) or add:

```yaml
    tested:
      by: "@your-handle"
      date: "2026-12-20"
      firmware: "v128"
      result: Stream delivered 720 x 1280 at 30 fps for five minutes.
      proof: https://github.com/sonnypyo/caniglass/pull/123
```

`proof` links to the pull request or issue that holds your log, screenshot or video. If your test contradicts the vendor's sentence, say so in `result`. The test wins and the quote stays visible.

### 3. Add a device

Copy `data/devices/_template.yaml` to `data/devices/<device-id>.yaml`. A device is merged when all twelve questions have at least one quoted fact, or `not_documented` with the pages searched. `unread` details are fine. Guesses are not.

Older seed files for other devices are in `data/drafts/v1/`. They are a starting list, not a source.

## Run the checks locally (optional)

```bash
npm ci
npm run validate        # format and rules
npm run check-sources   # every quote against its live page (uses Chrome for JavaScript-only pages)
npm run build           # site into dist/, refreshes the README table
npm test                # SDK, MCP stdio and site filter
npm run serve           # http://localhost:4173
```

## Changing the questions

Editing `data/questions.yaml` affects every device file. Open an issue first, and link the thread where a developer asked the question.

## If you work for a glasses maker

You are welcome here. Say who you work for in the pull request and link to public documentation.

## Keeping the packages aligned

Run `npm run build` after changing data. Include the generated `action/catalog.json`
and both README tables in the same PR. Do not edit generated answers directly.
The [developer guide](https://github.com/sonnypyo/caniglass/blob/main/docs/developer-tools.md#development-checks) covers SDK parity
and the simulator. A simulator trace can reproduce app behavior. Only include a
`tested` field for real hardware with a reproducible procedure and public evidence.
