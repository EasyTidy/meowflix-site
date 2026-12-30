## 先启用本机接入 {enable}

先启动 MeowFlix 并确认媒体库能正常搜索。在「设置 → AI 接入」开启连接 AI 助手的功能（Agent Skills）。CLI 和本机 MCP 都会连接已运行的守护进程。使用不同配置文件时，传入同一个 `-config` 路径。

> 本机 CLI 在 AI 功能关闭时返回 `skills_disabled`，退出码为 3。私密条目始终不可见，成人条目默认隐藏，仅显式启用 `agent.include_adult` 才可见。

## 用 CLI 搜索与播放 {cli}

在能找到 `meowflix` 和配置文件的目录里，先查询片库概况，再搜索本地剧集。默认输出 JSON，列表可加 `--table` 方便阅读。

```bash
meowflix lib overview
meowflix lib search "长安" --source local --limit 5
meowflix lib now-playing
```

从 JSON 结果中确认来源和可播放条目 ID。表格模式不显示 ID。播放前请启用 `agent.playback.enabled`，局域网控制还需要 `agent.lan.allow_playback`。下面以本地条目 `42` 为例，第二条会实际启动播放，请使用自己的 ID。最后两条演示暂停和恢复。

```bash
meowflix lib item --source local --id 42
meowflix lib play --source local --id 42
meowflix lib control pause
meowflix lib control resume
```

## 通过 MCP 连接助手 {mcp}

在支持 stdio 的 MCP 客户端中添加本地服务器。命令填 `meowflix` 的完整可执行路径，参数填 `mcp`、`-config` 和配置文件的绝对路径。以下为使用 `mcpServers` 格式的 Linux 示例，请替换用户目录。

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

连接后，先请助手「在我的媒体库中找三部没看过的电影，只列片名和年份」。确认候选项后再让助手播放指定影片。`list_play_targets` 可查询播放目标，`play_item` 支持 `server` 与 `device`。

## Agent HTTP 与局域网 {http}

本机接口位于 `/api/agent/*`，提供查询、播放控制、串流链接签发与观影记录管理。需要其他设备接入时，在「AI 接入」配置局域网监听和远程 MCP，按页面提示设置地址与令牌。保持本机设置服务 `ui.listen` 只监听回环地址。

远程 CLI 可用 `MEOWFLIX_AGENT_URL` 和 `MEOWFLIX_AGENT_TOKEN` 指定服务和令牌。只在可信网络中开放，按需授予播放、串流或记录写入权限。

## 限时串流链接 {stream}

「播放串流链接」默认关闭。开启后可设置有效期、外部设备可达的基础地址和客户端 IP 绑定。默认有效期为 15 分钟。局域网客户端还需单独允许 `allow_stream`，与远程播放权限分开。

```bash
meowflix lib play --source local --id 42 --target device
```

将 ID 换为实际条目后，命令返回带签名链接的 JSON，供手机、电视或本地播放器直接拉流。可在设置页吊销全部链接。

> 签名链接包含可解码的路径信息，请只交给受信任的设备，避免贴到公开日志或截图中。

## 观影记录 {watch}

「观影记录」可单独记录在影院或其他平台看过的影片。列表与本地播放历史分开，支持日期、评分、场所和备注。读取可用 `meowflix lib watch list`。AI 写入默认关闭，需启用 `agent.watchlog.enabled`，局域网写入还需 `allow_watchlog`。

```bash
meowflix lib watch add --title "示例电影" --venue-kind cinema --rating 8
```

上例会新增记录，请先替换片名和评分。完整命令参数可对照 [CLI 实现](https://github.com/EasyTidy/MeowFlix/blob/main/cmd/meowflix/lib.go)。
