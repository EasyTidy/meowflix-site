## Web remote controls {remote}

| Player | Web controls | Notes |
| --- | --- | --- |
| **mpv** | Pause, seek, volume, mute, subtitles, audio tracks and auto-next | Recommended for progress sync |
| VLC | Pause, seek, volume, tracks and stop | Uses the HTTP interface |
| MPC-HC | Pause, seek, volume, mute, stop, previous and next | Enable the web interface in Options |
| PotPlayer | Start and stop | No progress reports |
| Generic | Start and stop | Set `exe.generic` manually |

Use the built-in desktop player for your own library. To control playback from the server's web client, install one of the external players above. We recommend mpv.

## Select a player for each workflow {select}

`players.default` sets the default player. `players.cast` applies only to new casts from the web client. This example uses the built-in player for library playback and looks for an external player when you cast.

```yaml
players:
  default: builtin
  cast: auto
  fullscreen: false
  by_path:
    - player: vlc
      match: [".iso", "__bdmv"]
```

- Path rules in `by_path` take precedence. This example sends paths containing `.iso` to VLC. Remove the rule if you don't have VLC.
- New desktop installations try mpv, VLC, MPC-HC and PotPlayer in that order. If an older configuration omits `cast`, MeowFlix uses the default player, falling back to external mpv for `builtin`.
- Configured executable paths take priority over detection. Clear or fix obsolete paths before scanning in **Settings → Playback**. If a manually selected player is missing, MeowFlix won't silently switch to another one.

## Built-in player and subtitles {builtin}

Choose the built-in player under **Settings → Players** and open a video from your library. Use the playback window to switch audio tracks, jump to a chapter or skip intros and credits. Choose embedded subtitles, use a matching sidecar file or load a local file manually.

For example, place `Movie.en.srt` next to `Movie.mkv`. Adjust timing, font size, outline and position in the subtitle panel, or preserve the original ASS styling. If text looks garbled, check that the encoding is UTF-8, UTF-16, GB18030 or Big5.

When casting, you can rank subtitle and video versions by keyword. Put the preferred keywords first.

```yaml
subtitle:
  priority: ["eng", "en", "ass", "srt"]
version:
  prefer: ["remux", "2160", "1080"]
```

## Cinema mode and auto-next {cinema}

**Settings → Playback → Cinema mode** is off by default. Turn it on to play random trailers or featurettes when starting a local movie from the beginning in the built-in player. By default, one or two clips play. You can skip them, and they don't count toward the movie's progress.

Scans collect clips from folders such as `trailers`, `featurettes` and `extras`. You can also specify another folder. If there are no clips, the movie starts immediately. Resuming, using an external player or casting from the web skips the trailers.

Use `playback.auto_next` to start the next episode automatically in the built-in player. Turn on `playback.skip.auto_intro` and `playback.skip.auto_outro` to skip detected intros and credits.
