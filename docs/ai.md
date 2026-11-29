# Use SceneBento in your AI

Open the [AI setup page](https://octopusgarage.github.io/scenebento/ai/). Start by copying a practice prompt or install a package in a compatible AI client.

| Method | Use it when |
| --- | --- |
| Practice prompt | Your assistant can read links and you want to begin immediately. |
| Lightweight Skill | Your client supports Skills and can retrieve the public library. |
| Offline Skill | Your client can read bundled reference files. The ZIP includes a course snapshot. |
| Portable plugin | Your client supports portable plugin manifests. |
| Claude Code plugin | You want the Skill and local MCP together. Unzip it and start Claude Code with `claude --plugin-dir /absolute/path/to/plugin`. |
| Standalone MCP | You want read-only course retrieval from a compatible MCP client. |

## Hosted MCP

Connect a compatible client over Streamable HTTP at `https://scenebento-mcp.octopusgarage.workers.dev/mcp`. The library is public and read-only. The endpoint requires no API key.

## Local MCP

The standalone MCP and Claude Code plugin require Node.js 22 or later. Unzip the standalone MCP package and configure the client to launch its server.mjs by absolute path. For Codex:

    [mcp_servers.scenebento]
    command = "node"
    args = ["/absolute/path/server.mjs"]

The tools list topics, search bilingual lessons, read lesson pages, and find media. The AI client generates exercises and feedback. Actual playback depends on the client's media capabilities.

For Streamable HTTP, run `pnpm mcp:http` after building or launch `node http.mjs` from the extracted package. Connect to `http://127.0.0.1:8787/mcp`. The server listens locally by default. For self-hosting, configure `SCENEBENTO_MCP_HOST`, `SCENEBENTO_MCP_PORT`, and the HTTPS origin `SCENEBENTO_MCP_ORIGIN`.

## Example prompts

- Use Premier League commentary for a three-round vocabulary game. Ask one question at a time.
- You are the product manager. I am a backend engineer. Help me negotiate a smaller release scope.
- Pick a cooking clip with a verified cue, then ask me to explain the steps in English.
