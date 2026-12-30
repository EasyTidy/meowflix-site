# MeowFlix 网站部署指南

网站在 `site/` 中独立构建。构建无需旁边的产品源码仓库。发布目录为 `dist/`，页面、字体、图片、搜索索引、Markdown 和 LLM 文件均在其中。资源路径从域名根目录开始。

## 本地构建

在 `site/` 目录执行，当前验证环境为 Node.js 22.23.3 和 npm 10.9.9。

```bash
npm ci
npm run build
npm run verify
```

`npm run verify` 使用 Python 3 在本机 4175 端口临时提供静态文件，并通过 Playwright 启动 Chromium。默认可执行文件为 `/usr/bin/chromium`，可用 `CHROMIUM_PATH` 指定其他位置。截图保存在 `../preview/`。验证工具仅用于本地检查，Pages 构建只需运行 `npm run build`。

手动预览时运行 `npm run preview`，浏览器打开 `http://127.0.0.1:4173/` 或 `http://127.0.0.1:4173/en/`。按 Ctrl+C 停止预览。

## Cloudflare Pages 控制台与 Git 集成

1. 在 Workers & Pages 中创建 Pages 项目并连接网站所在的 Git 仓库。选择计划发布的生产分支。
2. 如果仓库包含 `site/`，将根目录设为 `site`。若仓库根目录就是 `package.json` 所在目录，则根目录留空。
3. 框架预设选 None。构建命令填 `npm run build`，输出目录填 `dist`。可设置 `NODE_VERSION=22.23.3` 与本地保持一致。
4. 确认准备发布时再保存并部署。以后由选定分支的提交触发构建。

## Wrangler CLI

以下命令仅供需要发布时使用。在 `site/` 下安装依赖。交互环境可执行 `npx wrangler login`，自动化环境可由密钥管理工具注入 `CLOUDFLARE_API_TOKEN` 和所需的 `CLOUDFLARE_ACCOUNT_ID`。令牌应具备目标账户的 Pages 编辑权限。不要把实际令牌写入仓库。

项目名为 `meowflix-site`。如需新建直接上传项目，可先执行 `npx wrangler pages project create meowflix-site`。已有同名项目时先确认目标账户和项目。

```bash
npm run deploy
```

该脚本先构建，再运行 Wrangler。也可以分步执行以下两条命令。

```bash
npm run build
npx wrangler pages deploy dist --project-name meowflix-site
```

`wrangler.jsonc` 将 `pages_build_output_dir` 设为 `./dist`。发布后可抽查 `/`、`/en/`、`/en/docs/install/`、`/docs/quick-start.md`、`/en/docs/install.md`、`/llms.txt` 和 `/llms-full.txt`。
