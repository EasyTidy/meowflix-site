## Choose a package {download}

Open [GitHub Releases](https://github.com/EasyTidy/MeowFlix/releases) and expand **Assets** for the version you want. Look for `amd64` on x64 systems and `arm64` on ARM64. If you choose an archive, extract the entire folder to a permanent location you can write to.

| System | Installer | Archive |
| --- | --- | --- |
| Windows | `windows_…_setup.exe` | `windows_….zip` |
| Linux | `.deb` or `.rpm` | `linux_….tar.gz` |
| macOS | `darwin_universal.pkg` | `darwin_….tar.gz` |

> The release workflow packages the x64 interface for Windows on ARM, which runs it under emulation. Linux ARM64 and Intel Macs use the embedded web interface. Features that require the Flutter desktop app, including the built-in player, are limited on those systems. Check the release notes for your build.

## Windows {windows}

1. Run the installer for your processor. It installs to `%LOCALAPPDATA%\Programs\MeowFlix` without administrator rights. For a ZIP download, right-click it and choose **Extract All**. A folder such as `C:\meowflix` works well.
2. Double-click `meowflix.exe` to generate the initial configuration. To cast, install an external player and follow the [quick start](/en/docs/#cast).
3. For background use, choose either login autostart or the Windows service in Settings. Autostart runs under your account. The service can run before login, requires administrator rights to install and has no tray icon.

The installer is unsigned, so SmartScreen may display a warning. Verify the download source and compare the file checksum with `SHA256SUMS.txt` on the release page. When upgrading from MeowFlixEmby, the installer moves your per-user configuration and database with the app. Uninstall and reinstall any old Windows service from Settings.

## Linux {linux}

Use the Debian package on Debian or Ubuntu and the RPM on Fedora. In your download folder, run the command for your distribution with the actual package filename.

```bash
sudo apt install ./meowflix.deb
```

```bash
sudo dnf install ./meowflix.rpm
```

The package installs `/usr/bin/meowflix`. Create a configuration as your regular user, keeping any existing file. Follow the [configuration guide](/en/docs/configuration/) to set the server and player paths. Remove any sample Windows paths before launching.

```bash
mkdir -p ~/.config/meowflix
cp -n /usr/share/doc/meowflix/meowflix.example.yaml ~/.config/meowflix/meowflix.yaml
meowflix -config ~/.config/meowflix/meowflix.yaml
```

Once the foreground run works, press Ctrl+C to stop it. For login autostart, check that `DISPLAY` in the packaged systemd user service matches your desktop session, then enable it.

```bash
systemctl --user daemon-reload
systemctl --user enable --now meowflix.service
systemctl --user status meowflix.service
```

For a tarball, run `./meowflix -config meowflix.yaml` in the extracted directory. To start at login, adapt the executable and configuration paths in the [user service template](https://github.com/EasyTidy/MeowFlix/blob/main/deploy/systemd/meowflix.service).

## macOS {macos}

The universal `.pkg` includes the daemon for Intel and Apple silicon. Verify the package source, right-click the installer, choose **Open** and follow the prompts. The executable goes in `/usr/local/bin/meowflix`. Create your user configuration and set the path to your external player.

```bash
dir="$HOME/Library/Application Support/meowflix"
mkdir -p "$dir"
cp -n /usr/local/share/meowflix/meowflix.example.yaml "$dir/meowflix.yaml"
meowflix -config "$dir/meowflix.yaml"
```

To start at login with launchd, copy `/usr/local/share/meowflix/com.easytidy.meowflix.plist` to `~/Library/LaunchAgents/`. Replace `YOURNAME` in the copy with your username. Stop the foreground instance before loading the agent.

```bash
launchctl load ~/Library/LaunchAgents/com.easytidy.meowflix.plist
```

## Upgrades and headless builds {headless}

Check the installed version with `meowflix -version`. For system-wide Linux and macOS installs, run the new installer to upgrade. The in-app updater cannot replace files in system directories.

Choose a `_headless` archive if you only need the casting bridge or local API. It omits the Flutter desktop app and setup wizard. Edit `meowflix.yaml` by hand and use an external player. Keep `ui.enabled: true` and `ui.shell: web` for the CLI, MCP and local library streaming. See the [headless guide](https://github.com/EasyTidy/MeowFlix/blob/main/packaging/headless/README.md).
