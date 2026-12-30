# MeowFlix 官网与使用文档

MeowFlix（喵影）的产品介绍网站与使用文档，纯静态构建，面向 Cloudflare Pages 部署。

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

## 部署到 Cloudflare Pages

- 构建命令：`npm run build`
- 输出目录：`dist`
- 框架预设：None
- 根目录：仓库根（本仓库根就是站点源码）

或者用 CLI：`npx wrangler login` 后 `npm run deploy`。详见 [DEPLOY.md](DEPLOY.md)。

## 目录

- `src/` — 构建脚本（`build.mjs`）、模板与样式
- `docs/`、`docs/en/` — 中英文文档正文（Markdown）
- `public/` — 图片、字体等静态资源
- `dist/` — 构建产物（不入库）
