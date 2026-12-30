# MeowFlix 网站部署指南

本 GitHub 仓库的根目录就是站点源码目录。构建无需旁边的产品源码仓库。发布目录为 `dist/`，页面、字体、图片、搜索索引、Markdown 和 LLM 文件均在其中。资源路径从域名根目录开始。

## 本地构建

在仓库根目录执行，当前验证环境为 Node.js 22.23.3 和 npm 10.9.9。

```bash
npm ci
npm run build
npm run verify
```

`npm run verify` 使用 Python 3 在本机 4175 端口临时提供静态文件，并通过 Playwright 启动 Chromium。默认可执行文件为 `/usr/bin/chromium`，可用 `CHROMIUM_PATH` 指定其他位置。截图保存在 `../preview/`。验证工具仅用于本地检查，Cloudflare 的构建步骤只需运行 `npm run build`。

手动预览时运行 `npm run preview`，浏览器打开 `http://127.0.0.1:4173/` 或 `http://127.0.0.1:4173/en/`。按 Ctrl+C 停止预览。

## Cloudflare Workers 静态资源

1. 在 Workers & Pages 中连接本 GitHub 仓库，Worker 名称设为 `meowflix-site`，生产分支选 `main`，根目录使用仓库根目录。
2. 构建命令填 `npm run build`，部署命令填 `npx wrangler deploy`。可设置 `NODE_VERSION=22.23.3` 与本地保持一致。
3. `wrangler.jsonc` 中的 `assets.directory` 指向构建产物 `./dist`。站点无需 Worker 脚本。找不到资源时，`404-page` 让 Workers 返回 `dist/404.html`，HTTP 状态码为 404。

在仓库根目录构建后，可在不登录 Cloudflare 的情况下验证部署配置。

```bash
npm run build
npx wrangler deploy --dry-run
```

要通过 CLI 正式发布 Workers，安装依赖并构建后，执行 `npx wrangler login` 和 `npx wrangler deploy`。自动化环境可通过密钥管理工具提供具备 Workers 编辑权限的 `CLOUDFLARE_API_TOKEN` 和所需的 `CLOUDFLARE_ACCOUNT_ID`。不要把令牌写入仓库。

## Cloudflare Pages

使用 Git 集成时，在 Workers & Pages 中选择 Pages 项目并连接本 GitHub 仓库。生产分支选 `main`，根目录使用仓库根目录，框架预设选 None，构建命令填 `npm run build`，输出目录填 `dist`。通过控制台管理 Pages 的构建设置。

若使用名为 `meowflix-site` 的 Pages 直接上传项目，登录 Cloudflare 后运行 `npm run deploy`。该脚本会构建站点并显式将 `dist` 上传到 Pages。Wrangler 可能提示当前配置缺少 `pages_build_output_dir` 并忽略该文件，上传目录由命令参数提供。也可以分步执行以下命令。

```bash
npm run build
npx wrangler pages deploy dist --project-name meowflix-site
```

## 发布后检查

抽查 `/`、`/en/`、`/en/docs/install/`、`/docs/quick-start.md`、`/en/docs/install.md`、`/llms.txt` 和 `/llms-full.txt`，再访问一个不存在的路径，确认站点显示自定义 404 页面并返回 HTTP 404。
