## 选择安装包 {download}

打开 [GitHub Releases](https://github.com/EasyTidy/MeowFlix/releases)，展开对应版本的 Assets。文件名中的 `amd64` 表示 x64，`arm64` 表示 ARM64。压缩包请完整解压到固定、可写的目录。

| 系统 | 安装包 | 便携压缩包 |
| --- | --- | --- |
| Windows | `windows_…_setup.exe` | `windows_….zip` |
| Linux | `.deb` 或 `.rpm` | `linux_….tar.gz` |
| macOS | `darwin_universal.pkg` | `darwin_….tar.gz` |

> 当前仓库的发布流程中，Windows ARM64 使用系统模拟运行 x64 界面。Linux ARM64 和 Intel Mac 使用内置网页，依赖 Flutter 桌面界面的功能（如内置播放器）会受限。请以下载版本的发布说明为准。

## Windows {windows}

1. 运行对应架构的安装程序，默认装在 `%LOCALAPPDATA%\Programs\MeowFlix`，无需管理员权限。使用 ZIP 时，先右键「全部解压缩」，例如解压到 `C:\meowflix`。
2. 双击 `meowflix.exe`，首次运行会生成配置。要网页投放，请先安装外置播放器，再按 [快速开始](/docs/#cast) 连接。
3. 如需后台运行，在设置里选择登录自启或 Windows 服务。登录自启无需管理员权限。服务可在登录前运行，需要管理员权限，服务模式没有托盘图标。

安装包未签名，SmartScreen 可能提示。请先核对项目来源和发布页的 `SHA256SUMS.txt`。从 MeowFlixEmby 升级时，按用户安装的配置和数据库随安装目录迁移。旧服务需在设置页卸载并重新安装。

## Linux {linux}

Debian / Ubuntu 使用 `.deb`，Fedora 等使用 `.rpm`。在下载目录中按发行版选一条安装命令，文件名请换成下载的实际文件名。

```bash
sudo apt install ./meowflix.deb
```

```bash
sudo dnf install ./meowflix.rpm
```

安装后程序在 `/usr/bin/meowflix`。以普通用户创建配置，按 [配置指南](/docs/configuration/) 修改服务器和播放器路径，删除模板里无效的 Windows 示例路径。已有配置时请保留原文件。

```bash
mkdir -p ~/.config/meowflix
cp -n /usr/share/doc/meowflix/meowflix.example.yaml ~/.config/meowflix/meowflix.yaml
meowflix -config ~/.config/meowflix/meowflix.yaml
```

前台运行正常后，按 Ctrl+C 停止。若希望在登录时启动，发行包已附带用户级 systemd 服务。确认服务里的 DISPLAY 与桌面会话一致，再执行以下命令。

```bash
systemctl --user daemon-reload
systemctl --user enable --now meowflix.service
systemctl --user status meowflix.service
```

使用压缩包时，在解压目录运行 `./meowflix -config meowflix.yaml`。如需自启，参照 [用户服务模板](https://github.com/EasyTidy/MeowFlix/blob/main/deploy/systemd/meowflix.service) 修改程序和配置路径。

## macOS {macos}

通用 `.pkg` 包含 Intel 和 Apple 芯片的守护进程。确认来源后右键选择「打开」，按安装向导操作。程序安装到 `/usr/local/bin/meowflix`。创建用户配置后，按实际安装位置填写外置播放器路径。

```bash
dir="$HOME/Library/Application Support/meowflix"
mkdir -p "$dir"
cp -n /usr/local/share/meowflix/meowflix.example.yaml "$dir/meowflix.yaml"
meowflix -config "$dir/meowflix.yaml"
```

登录自启可用 launchd。将 `/usr/local/share/meowflix/com.easytidy.meowflix.plist` 复制到 `~/Library/LaunchAgents/`，把副本中的 `YOURNAME` 换为自己的用户名。结束前台实例后加载。

```bash
launchctl load ~/Library/LaunchAgents/com.easytidy.meowflix.plist
```

## 升级与无界面版本 {headless}

运行 `meowflix -version` 核对版本。Linux 和 macOS 的系统级安装请用新版安装包升级，应用内更新无法覆盖系统目录。

名称带 `_headless` 的归档适合只需要投放桥接或本机 API 的用户。它没有 Flutter 桌面界面和图形引导，需手动编辑 `meowflix.yaml` 并使用外置播放器。保留 `ui.enabled: true` 和 `ui.shell: web`，以便 CLI、MCP 和本地库串流正常工作。详见 [无桌面壳版说明](https://github.com/EasyTidy/MeowFlix/blob/main/packaging/headless/README.md)。
