## Find your settings {location}

You can make changes directly in the desktop app. On Windows, double-click `meowflix.exe` or open Settings from the tray. By default, the executable reads `meowflix.yaml` from its own directory. For Linux and macOS package paths, see [Installation](/en/docs/install/).

| File | What it stores |
| --- | --- |
| `meowflix.yaml` | Default server, players, path mappings, subtitle preferences, interface, logging and updates |
| `meowflix.db` | Library folders, TMDB settings, index, scan history and local playback progress |

> The database normally sits beside the configuration file. On first launch, MeowFlix imports folders, TMDB settings and NFO and artwork preferences from YAML. After that, edit them in the app. YAML still controls the database path (`scrape.db`) and the main scraper switch (`scrape.enabled`).

## Minimal casting setup {server}

This example assumes you have an Emby server and an external player. Replace the address and credentials with your own. For Jellyfin, set `type: jellyfin`. Leave `server.enabled: false` if you only use the local library.

```yaml
server:
  enabled: true
  type: emby
  address: http://192.168.1.10:8096
  username: alice
  password: "your-password"
  device_name: "MeowFlix (Living Room)"
players:
  default: builtin
  cast: auto
```

Include the protocol and omit the trailing slash. Indent with spaces and align keys at the same level. When combining examples, merge duplicate top-level keys. Check the [full YAML template](https://github.com/EasyTidy/MeowFlix/blob/main/configs/meowflix.example.yaml) and adjust drive letters and program paths for your computer.

## Environment variables {env}

These variables override the corresponding YAML fields. Launch MeowFlix from an environment that inherits them. Keep configuration files containing credentials private.

| Variable | Field |
| --- | --- |
| `MEOWFLIX_SERVER_ADDRESS` | `server.address` |
| `MEOWFLIX_USERNAME` | `server.username` |
| `MEOWFLIX_PASSWORD` | `server.password` |
| `MEOWFLIX_API_KEY` | `server.api_key` |
| `MEOWFLIX_OPENLIST_TOKEN` | `openlist.token` |

Casting requires a server account. Supplying just the API key won't register a cast target.

## Interface, logs and updates {ui}

This example selects English and side navigation, masks sensitive log fields and checks for updates daily. Keep `ui.listen` on a loopback address. Open Settings through the app. Typing the address directly into a browser won't start a settings session.

```yaml
ui:
  enabled: true
  listen: 127.0.0.1:18096
  language: en
nav:
  position: side
log:
  level: info
  file: ./meowflix.log
  mask_sensitive: true
update:
  enabled: true
  interval_hours: 24
  auto_install: false
```

Use `nav.position: top` for a top bar. In Windows desktop mode, enable `tray.enabled` to check for updates, reload settings, open logs or quit from the tray. The updater verifies downloads from GitHub Releases and waits for playback to finish before restarting.

![Library, playback and advanced options in Settings](/images/settings.jpg)

## Start and reload {reload}

```bash
meowflix -config meowflix.yaml
```

Saved changes usually take effect within two seconds. Log, interface, tray and update changes leave the casting session intact. Server, player and path changes may rebuild the session after playback ends. If validation fails, the previous configuration stays active. Check the log for details.

Next, try [mapping server paths](/en/docs/casting/#routing), [choosing players by path](/en/docs/players/#select) or [scanning libraries from the CLI](/en/docs/library/#cli).
