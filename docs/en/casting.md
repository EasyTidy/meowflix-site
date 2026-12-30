## Before you connect {prepare}

Install [mpv](https://mpv.io/installation/) or another [supported player](/en/docs/players/) on the computer you watch on. Check that it can open a video. Have your usual Emby or Jellyfin web address and sign-in details handy. Casting needs no browser script, server changes or TMDB key.

> Passwordless server accounts work. An API key alone cannot register a cast target. The built-in player is for your own library. Web casting requires an external player.

## Enable casting {connect}

1. In the desktop app, open **Settings → Quick casting**. Click **Discover servers** and pick yours, or enter its full address starting with `http://` or `https://`.
2. Enter your username and password. Click **Enable casting**. Check both the sign-in status and the casting connection.
3. Note the device name and check the selected player. If you just installed a player, scan again. If it still doesn't appear, select its executable manually.

Keep MeowFlix running. It registers your computer as a cast target over WebSocket. Stopping the foreground process disconnects it. For regular use, consider [starting at login](/en/docs/install/).

## Select your device {play}

Click **Open web client** and sign in with **the same account**. Click **Play On**, select the exact device name shown in Quick casting, then pick a video and press play.

With mpv, try pausing, resuming or seeking from the browser. You should see the player respond and the server receive progress updates. The launch message only confirms that the player started. Check the picture in the player itself.

[Watch the casting demo · 00:20](/images/demo.gif)

## Map a NAS drive {routing}

Suppose the server sees `/mnt/disk1/Movies` and your computer can open the same folder at `E:\Movies`. Add this mapping to your configuration and turn on file checks.

```yaml
playback:
  path_maps:
    - src: /mnt/disk1
      dst: E:\
  path_check: true
```

Set `src` to the server path prefix and `dst` to the local mount point. When MeowFlix finds a readable file there, the player can open it directly. Other sources can use a direct cloud link or the server's HTTP stream, depending on your settings.

## Direct links with OpenList {openlist}

Use this mapping if `/volume1/video` on the server corresponds to the root of your OpenList storage. Replace the example address with your own. You can supply the token through `MEOWFLIX_OPENLIST_TOKEN`.

```yaml
openlist:
  host: http://192.168.1.10:5255
  path_maps:
    - src: /volume1/video
      dst: ""
```

This mapping translates paths during casting. To scan a remote folder into your own library instead, see [Add media sources](/en/docs/library/#sources).
