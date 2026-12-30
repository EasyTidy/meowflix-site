# MeowFlix 官网与使用文档

MeowFlix（喵影）的产品介绍网站与使用文档，支持部署到 Cloudflare Workers 静态资源或 Cloudflare Pages。

- 中文站：`/`、`/docs/`
- English：`/en/`、`/en/docs/`
- 给 LLM 的入口：`/llms.txt`、`/llms-full.txt`、每篇文档的 `.md` 版本

## 本地开发

```bash
npm ci
npm run build     # 输出到 dist/
npm run preview   # http://127.0.0.1:4173/
npm run verify    # Playwright 自检（桌面/手机多视口、链接、交互）
```

## 部署到 Cloudflare

两种接法都使用仓库根目录，构建命令为 `npm run build`，产物位于 `dist/`。

- **Workers 静态资源**使用 `npx wrangler deploy`。`wrangler.jsonc` 已指定静态资源目录 `./dist` 和自定义 404 页面。
- **Pages** 在控制台将框架预设设为 None，输出目录填 `dist`。已有 Pages 直接上传项目也可在登录后运行 `npm run deploy`。

详见 [部署指南](DEPLOY.md)。

## 目录

- `src/` — 构建脚本（`build.mjs`）、模板与样式
- `docs/`、`docs/en/` — 中英文文档正文（Markdown）
- `public/` — 图片、字体等静态资源
- `dist/` — 构建产物（不入库）
