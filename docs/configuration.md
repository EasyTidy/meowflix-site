## 找到配置文件 {location}

桌面版可直接在「设置」里修改。Windows 双击 `meowflix.exe` 或从托盘打开设置，默认读取程序同目录的 `meowflix.yaml`。Linux 和 macOS 系统安装的示例路径见 [安装指南](/docs/install/)。

| 文件 | 保存内容 |
| --- | --- |
| `meowflix.yaml` | 默认服务器、播放器、路径映射、字幕偏好、界面、日志和更新 |
| `meowflix.db` | 媒体库目录、TMDB 设置、索引、扫描历史和本机进度 |

> 默认数据库位于配置文件旁。首次启动会导入 YAML 中的目录、TMDB 参数、NFO 和图片开关，之后请从应用里修改这些设置。数据库路径 `scrape.db` 与刮削总开关 `scrape.enabled` 仍由 YAML 控制。

## 最小投放配置 {server}

以下示例适合已有 Emby 和本机外置播放器的用户。将地址和账号换成实际值。使用 Jellyfin 时，修改为 `type: jellyfin`。仅管理本地媒体库时，保持 `server.enabled: false`。

```yaml
server:
  enabled: true
  type: emby
  address: http://192.168.1.10:8096
  username: alice
  password: "替换为账号密码"
  device_name: "MeowFlix (客厅电脑)"
players:
  default: builtin
  cast: auto
```

地址应包含协议，末尾不加斜杠。用空格缩进，同一层级左侧对齐。合并片段时保留一个同名顶层字段。可对照 [完整 YAML 模板](https://github.com/EasyTidy/MeowFlix/blob/main/configs/meowflix.example.yaml) 检查，模板中的盘符与程序路径需按本机修改。

## 用环境变量提供凭据 {env}

可以用环境变量覆盖以下字段。设置后从继承这些变量的环境启动进程。不要公开包含真实账号或密钥的配置文件。

| 环境变量 | 对应字段 |
| --- | --- |
| `MEOWFLIX_SERVER_ADDRESS` | `server.address` |
| `MEOWFLIX_USERNAME` | `server.username` |
| `MEOWFLIX_PASSWORD` | `server.password` |
| `MEOWFLIX_API_KEY` | `server.api_key` |
| `MEOWFLIX_OPENLIST_TOKEN` | `openlist.token` |

投放使用服务器用户身份登录，单独设置 API Key 无法完成投放。

## 界面、日志与更新 {ui}

以下片段将界面语言设为中文、使用侧边导航，在日志中隐藏敏感字段，并开启定期更新检查。`ui.listen` 仅使用本机回环地址。通过应用打开设置，直接在浏览器输入这个地址无法进入设置会话。

```yaml
ui:
  enabled: true
  listen: 127.0.0.1:18096
  language: zh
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

`nav.position` 也可选 `top`。在 Windows 桌面模式启用 `tray.enabled` 后，可从托盘检查更新、重载配置、查看日志或退出。自动更新从 GitHub Releases 下载并校验文件，播放中会等待结束再重启。

![应用设置中的媒体库、播放和高级选项](/images/settings.jpg)

## 启动与热加载 {reload}

```bash
meowflix -config meowflix.yaml
```

保存配置后约两秒自动生效。日志、界面、托盘与更新调整不会重建投放会话。服务器、播放器与路径变动可能需要重建会话，播放中会等待本次播放结束。新配置校验失败时继续使用旧配置，请查看日志修正。

继续阅读 [投放路径映射](/docs/casting/#routing)、[按路径选播放器](/docs/players/#select) 或 [媒体库扫描参数](/docs/library/#cli)。
