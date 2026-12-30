## Choose where to start {choose}

Download the desktop app for your system from [GitHub Releases](https://github.com/EasyTidy/MeowFlix/releases). For a first install, choose the regular installer. The [installation guide](/en/docs/install/) covers package names and startup options for each platform.

- [**Emby or Jellyfin** Cast from the web](#cast)
- [**Local drive or NAS** Build a library](#local)

## Cast from the web {cast}

1. **Install an external player.** We recommend [mpv](https://mpv.io/installation/) for pause, seeking, volume and subtitle controls from the browser.
2. **Connect your server.** Launch MeowFlix and open **Quick casting**. Select a discovered server or enter its address. Sign in and click **Enable casting**.
3. **Play a video.** Once the connection is ready, sign in to the web client with the same account. Click **Play On**, choose the device shown in Quick casting and start a video.

> You can cast without setting up a library or TMDB. An API key alone cannot register a cast device. If your computer is missing from the list, see [casting troubleshooting](/en/docs/faq/#device).

[Watch the casting demo · 00:20](/images/demo.gif)

## Build your own library {local}

1. Choose **Use local library only** on first launch. You can still connect a server later under **Settings → Quick casting**.
2. Add a movie or TV folder under **Settings → Libraries**. For WebDAV, OpenList or SMB, connect the share under **Media Sources** first, then select a folder as the library root.
3. Open **Settings → Scraping**. Supply a TMDB key if your build has no built-in proxy. Choose whether to save artwork and NFO files, then start a scan.
4. Open a title from Home or TV, check its name and year, then play it in the built-in or an external player. Return to **Continue Watching** to pick up where you left off.

![Recommendations and Continue Watching on the library home screen](/images/home.jpg)

## Next steps {next}

- Already mounted your NAS? [Map server paths to local drives](/en/docs/casting/#routing) for direct file access.
- Wrong poster? [Correct a TMDB match](/en/docs/library/#match).
- Want to search from a script? [Try the CLI and MCP](/en/docs/agent/).
