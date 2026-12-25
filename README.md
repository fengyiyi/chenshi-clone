# 陈石 · 法与AI — Next.js 复刻版

基于 https://chenshi.ai/ 的个人博客 **Next.js 复刻实现**（静态导出，适配 Cloudflare Pages）。

> 说明：初始内容为原站内容快照，仅作本地学习/初始内容使用。原站仓库（`CSlawyer1985/blog`）未声明 LICENSE，公开部署前请替换自有内容或取得授权。

## 技术栈

- Next.js 16（App Router，`output: 'export'` 静态导出）
- React 19 + TypeScript
-marked 渲染文章 markdown；gray-matter 解析 frontmatter
- 内容层：Markdown 文件（git CMS 友好）+ JSON 配置

## 本地开发

```bash
pnpm install        # 或 npm install
pnpm dev            # 同步内容并启动开发服务器
pnpm build          # 生成 out/ 静态产物
pnpm preview        # 本地预览 out/（http://localhost:4173）
```

## 内容结构

```
content/
  articles/*.md     # 文章（frontmatter: title/date/category/excerpt/readTime/cover）
  categories.json   # 分类定义
  site.config.json  # 站点/站长默认配置
  home/home-body.html
  about/about-body.html
public/
  articles/         # 文章封面与正文图片
  desktop/         # macOS 桌面版资源
  js/ data/ seasonal/ assets/
```

### 写文章

新增 `content/articles/<slug>.md`，frontmatter 示例：

```yaml
---
title: 文章标题
date: 2026-01-01
category: ai-law
excerpt: 摘要
readTime: 8
cover: /articles/<slug>/cover.png
---
正文（支持 markdown、SVG、代码块、表格）
```

然后 `pnpm build` 重新生成 `public/data/articles.json`、`atom.xml`、`sitemap.xml` 等。

## 站点配置（环境变量覆盖）

默认值在 `content/site.config.json`；构建期可用环境变量覆盖（Cloudflare Pages → Settings → Environment variables）：

| 变量 | 说明 |
| --- | --- |
| `SITE_URL` | 站点域名（同时覆盖 canonical 与 base_url） |
| `SITE_NAME` | 站名 |
| `SITE_DESCRIPTION` | 站描述 |
| `SITE_OG_IMAGE` | 默认 OG 图 |
| `SITE_LOCALE` | locale |
| `SITE_RSS_PATH` | RSS 路径 |
| `SITE_GITHUB` | GitHub 链接 |
| `SITE_EMAIL` | 邮箱 |
| `SITE_AUTHOR` | 作者名 |
| `AUTHOR_NAME` | 站长姓名 |
| `AUTHOR_TITLE` | 站长头衔 |
| `AUTHOR_DEPARTMENT` | 部门 |
| `AUTHOR_LOCATION` | 所在地 |
| `AUTHOR_BIO_SHORT` | 简介 |
| `AUTHOR_BIO_FULL` | 完整简介 |
| `AUTHOR_AVATAR` | 头像 |
| `AUTHOR_COMPANY` | 公司 |

## Cloudflare Pages 部署

- Build command：`pnpm build`（或 `npm run build`）
- Output directory：`out`
- 环境变量：按上表填写 `SITE_*` / `AUTHOR_*`

## git CMS（可选）

`public/admin/` 已预留，可接入 Decap CMS 等基于 git 的 CMS：

```bash
npx degit decap-cms/decap-cms-git-gateway public/admin
```

配置好 GitHub OAuth App 与 git gateway 后，通过 `/admin/` 界面即可在线写文章。

> AI生成
