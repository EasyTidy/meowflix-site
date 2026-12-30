## Why is my computer missing from Play On? {device}

Open **Settings → Quick casting** and check the following in order.

1. MeowFlix is running, you're signed in and the casting connection is ready.
2. Both clients use the same server and user account. An API key alone cannot register your computer.
3. Refresh the web client, reopen **Play On** and look for the exact device name in Quick casting.

For a `401` error, open the configured server address in a browser and verify that you can sign in. The address must start with `http://` or `https://`.

## Why is there no picture after casting? {player}

The launch message confirms that the player started. Rescan in **Quick casting** and check that the path under `players.exe` points to a real executable. The template's Windows paths are examples. An old path takes precedence over detection. Open the player manually and try a video.

Casting requires an external player. If it opens but can't read the file, confirm that your computer can access the translated path. See [Map a NAS drive](/en/docs/casting/#routing).

## Why don't remote controls or progress sync work? {remote}

PotPlayer only supports start and stop and doesn't report progress. For MPC-HC, enable the web interface under **Options**. For full remote control, select mpv and start a new cast. [Compare players](/en/docs/players/#remote).

**Continue Watching** in your local library uses local history. The server stores casting progress separately.

## Why are posters missing after a scan? {poster}

The local index appears before metadata. Wait for the scan to finish, then check match status under **Scraping**.

- For failed matches, check the title, year and episode number. Try a manual TMDB search.
- For repeated request failures, check the TMDB key, API and image addresses, and proxy. Builds without a built-in proxy require your own key.
- Existing NFO files are reused by default. Check [NFO reuse](/en/docs/library/#match) before trying another match.

## Why didn't my YAML changes take effect? {yaml}

Check the path passed to `-config`. In Windows Explorer, show file extensions to rule out `meowflix.yaml.txt`. For a `parse config` error, look for full-width colons, tabs or inconsistent indentation.

Some changes wait until playback finishes. After first launch, edit library folders and TMDB settings in the app because SQLite now stores those values. See [Find your settings](/en/docs/configuration/#location).

## Why can't the CLI or MCP connect? {agent}

Check that the daemon is running, `ui.enabled` is on and the client uses the same configuration path. For `skills_disabled`, enable local AI features in **Settings → AI Access**. Private items stay hidden from these tools even when you unlock them in the app.

If the problem persists, check the log at `log.file`. Include your operating system, version, player and steps to reproduce the issue in [GitHub Issues](https://github.com/EasyTidy/MeowFlix/issues). Remove passwords, tokens, streaming links and private paths first.
