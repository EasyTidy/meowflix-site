## Enable local access {enable}

Start MeowFlix and check that you can search the library. Open **Settings → AI Access** and enable Agent Skills. The CLI and local MCP server connect to the running daemon. If you use a custom configuration, pass the same path with `-config`.

> With AI features off, the local CLI returns `skills_disabled` and exits with code 3. Private items are always hidden. Adult titles stay hidden unless you explicitly enable `agent.include_adult`.

## Search and play with the CLI {cli}

Run these commands where the `meowflix` executable and your configuration are available. Check the library overview, search for a local title, then see what's playing. Output defaults to JSON. Add `--table` to display a list as a table.

```bash
meowflix lib overview
meowflix lib search "Chang'an" --source local --limit 5
meowflix lib now-playing
```

Find the source and ID of a playable item in the JSON results. Table output omits IDs. Enable `agent.playback.enabled` for playback and `agent.lan.allow_playback` for control over the LAN. Replace `42` with your local item ID. The second command starts playback. The last two pause and resume it.

```bash
meowflix lib item --source local --id 42
meowflix lib play --source local --id 42
meowflix lib control pause
meowflix lib control resume
```

## Connect an assistant over MCP {mcp}

Add a local server to an MCP client that supports stdio. Use the full path to the executable and pass `mcp`, `-config` and the absolute configuration path as separate arguments. This Linux example uses the `mcpServers` format. Replace the home directory with yours.

```json
{
  "mcpServers": {
    "meowflix": {
      "command": "/usr/bin/meowflix",
      "args": ["mcp", "-config", "/home/alice/.config/meowflix/meowflix.yaml"]
    }
  }
}
```

Try asking, “Find three movies in my library I haven't watched. Show just the titles and years.” Once you've picked one, ask the assistant to play it. Use `list_play_targets` to see available destinations. The `play_item` tool accepts `server` and `device` targets.

## Agent HTTP and LAN access {http}

The local `/api/agent/*` endpoints handle queries, playback controls, stream links and watch log entries. For another device, configure the LAN listener and remote MCP in **AI Access**. Follow the prompts for the address and token. Keep the local settings service (`ui.listen`) on a loopback address.

For a remote CLI, set `MEOWFLIX_AGENT_URL` and `MEOWFLIX_AGENT_TOKEN`. Only enable access on trusted networks. Grant playback, streaming and watch log permissions individually as needed.

## Short-lived stream links {stream}

**Stream links** are off by default. When enabled, links expire after 15 minutes unless you change the lifetime. Set a base URL the receiving device can reach and optionally bind links to a client IP. LAN clients require `allow_stream` separately from remote playback permission.

```bash
meowflix lib play --source local --id 42 --target device
```

Replace the ID with one from your library. The command returns JSON with a signed URL that a phone, TV or local player can stream directly. You can revoke all links from Settings.

> Signed links contain path information that can be decoded. Share them only with trusted devices and leave them out of public logs and screenshots.

## Watch log {watch}

Use **Watch Log** for movies you saw at the cinema or on other platforms. It stores dates, ratings, venues and notes separately from local playback history. Read entries with `meowflix lib watch list`. AI writes are off by default. Enable `agent.watchlog.enabled` to allow them. LAN writes also need `allow_watchlog`.

```bash
meowflix lib watch add --title "Example movie" --venue-kind cinema --rating 8
```

This command creates a record. Replace the title and rating before running it. For all options, see the [CLI implementation](https://github.com/EasyTidy/MeowFlix/blob/main/cmd/meowflix/lib.go).
