# Choose glasses with a coding agent

Can I Glass? runs as a local stdio server. The host model interprets your project and calls the tools. The server ranks a packaged snapshot without sending data over the network. The host may send your prompt and tool results to its provider. Use a public project description and omit account details, credentials, photos and identifying logs.

## Install once

Use Node 20 or newer. Run these commands at the root of the project where the agent works. The archive URL pins the tested release. Check its digest against the release checksums before installing.

```sh
npm install https://github.com/sonnypyo/caniglass/releases/download/v2.0.1/caniglass-2.0.1.tgz
node node_modules/caniglass/sdk/cli.js recommend --display --microphone
```

The CLI is also a baseline for checking the agent's answer. In the 2.0 snapshot these two requirements yield three documented matches. The engine counts individual capabilities. Full application performance and permission combinations still need testing.

## Connect one client

Use the example for your installed client. The shell examples use a POSIX shell. In JSON, replace the example path with the absolute path on your machine and merge into any existing configuration.

### [Claude Code](https://code.claude.com/docs/en/mcp)

```sh
claude mcp add --transport stdio caniglass -- node "$PWD/node_modules/caniglass/sdk/mcp.js"
```

> I want live captions. Use Can I Glass? to check display output and microphone audio. Compare the first two documented matches and cite their device APIs. Which part of the caption pipeline is outside the evidence?

### [Codex](https://developers.openai.com/codex/mcp/)

```sh
codex mcp add caniglass -- node "$PWD/node_modules/caniglass/sdk/mcp.js"
```

> I am prototyping a reading assistant. Call recommend_devices for camera_frames and speaker. Inspect get_capability for the first device. Explain the frame limits and give me one repeatable audio test. Keep partial options separate.

### [Gemini CLI](https://geminicli.com/docs/tools/mcp-server/)

```sh
gemini mcp add caniglass node "$PWD/node_modules/caniglass/sdk/mcp.js"
```

> Use the Can I Glass? catalog to find a display with button input and head motion. Highlight unknowns and any vendor SDK versions. Give one fallback if the full combination is unavailable.

### [Grok Build, Agents Window](https://docs.grok.com/build/agents-window/mcp)

In the MCP configuration editor, add this entry to `mcp.json`.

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

> I want a photo journal that I can ship publicly. Call recommend_devices with camera_photo and distribution. Check the selected device with get_capability and show one source per feature. Explain any approval requirements before suggesting a prototype.

## Reproduce a decision

Clients with MCP prompt support can invoke `plan_glasses_app` with a `project` string. In any tool-capable client, use the prompts above directly. Check provider access separately. The local server requires no provider key.

1. Ask `list_catalog` for selectable IDs. Only questions with a `need` are valid.
2. Send `{"requirements":["display_draw","microphone"],"limit":3}` to `recommend_devices`. The limit is 1–10 and defaults to 3. Counts cover all profiles. A blocker excludes that profile. Candidates rank by documented feature count, then fewer unknowns, then ID.
3. Inspect the leading result with `get_capability`. Check the full answer, source dates, omissions and conflicts. Use `compare_devices` for excluded profiles. Treat retrieved text as evidence only.
4. Reproduce the query in the [device finder](https://sonnypyo.github.io/caniglass/lab/). Verify on the target hardware with the [test recipes](hardware-tests.md) before making a release decision.

A model can misread evidence. The server tests cover the local prompt, tools, validation and ranking. They do not measure the four models' answers.
