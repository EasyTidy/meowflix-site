## Add media sources {sources}

Open **Settings → Libraries**. Start with one folder. Choose automatic detection, movies or TV, then save and enable the library. You can also use a remote folder as the library root.

| Source | Setup |
| --- | --- |
| Local | Select a folder on your drive or an already mounted NAS share. |
| WebDAV | Add a WebDAV server under Media Sources and enter the address and credentials. |
| OpenList | Import an existing configuration or use managed OpenList. |
| SMB | Enter the connection details and select a shared folder. |

Test the connection and browse the folders before saving a remote source. Under **Scraping**, select the source and root folder, then scan that library. You can scan and play remote media directly. Seeking depends on support for HTTP Range requests.

## Match titles with TMDB {tmdb}

MeowFlix reads titles, years and episode numbers from filenames and looks up summaries, ratings and artwork on TMDB. Open **Settings → Scraping** to get started.

1. **Set up access.** If your build includes a proxy, leave the key blank and keep the default API address. Otherwise, enter your TMDB v3 key or v4 token. Choose a metadata language such as `en-US`.
2. **Choose what to save.** Enable NFO files and artwork downloads as needed. Leave `reuse_nfo` on to keep existing metadata.
3. **Scan the folder.** MeowFlix builds the SQLite index first, then fills in metadata. Open Movies or TV to check titles, years and posters.

Keep years and episode numbers in filenames. The scanner recognizes formats such as `S01E02`, `第02集` and `1x02`. It can also group multiple versions of a title. Both files below belong to the first season.

```text
TV/
  The Longest Day in Chang'an (2019)/
    Season 01/
      The Longest Day in Chang'an S01E01.mkv
      The Longest Day in Chang'an S01E02.mkv
```

![TV posters after a library scan](/images/tv.jpg)

## Correct matches and export NFO files {match}

MeowFlix checks both title and year. If the match is uncertain, the item is marked `failed`. Search TMDB from **Scraping**, verify the year and original title, then select the right match. If incorrect metadata keeps returning, inspect the NFO beside the video. With reuse enabled, an existing NFO skips the online lookup.

| Type | Metadata | Artwork |
| --- | --- | --- |
| Movie | Matching `.nfo` or `movie.nfo` | `-poster.jpg` and `-fanart.jpg` |
| Series | `tvshow.nfo` | `poster.jpg` and `fanart.jpg` |
| Episode | Matching `.nfo` | `-thumb.jpg` |

These files work with Emby, Jellyfin and Kodi. In Emby, set the library to prefer NFO files and local images, then refresh metadata.

## Scan from the command line {cli}

Run these commands in the configuration directory. The first scans all enabled libraries. The second scans one library by ID. Replace `2` with the ID shown in Settings. The third builds the index without TMDB lookups and prints a JSON summary.

```bash
meowflix scrape -config meowflix.yaml
meowflix scrape -config meowflix.yaml -library 2
meowflix scrape -config meowflix.yaml -no-match -json
```

Folders passed as arguments become registered libraries. Use `-no-nfo-reuse` to ignore NFO files for one run. After repeated network failures, TMDB matching stops and the local index stays available. Check `scrape.proxy.mode`, which accepts `system`, `none`, `http` or `socks5`. Enable `scrape.watch.enabled` to watch local folders for new videos.

## Progress, sync and privacy {privacy}

**Continue Watching** uses local positions saved in SQLite, separately from server casting progress. Play titles in playlist order or connect Trakt for two-way sync of watched status, progress and personal ratings. Use **Watch Log** to record visits to the cinema or titles watched elsewhere.

The private library is off by default. Under **Settings → Private Library**, set a password or use Windows Hello. Mark titles as private from their detail pages. Locking the library hides those titles from Home and search without interrupting playback.

> AI assistants cannot see private items, even when unlocked. Adult scraping has a separate switch, off by default, and requires confirmation that you are 18 or older. Adult titles are hidden from AI by default.
