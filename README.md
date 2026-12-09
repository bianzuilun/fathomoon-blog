# 渊水知月 · 博客

Fathomoon 的技术博客。原生 Astro 构建，输出纯静态 HTML。

- 样式取自官网 [www.fathomoon.com](https://www.fathomoon.com)（VitePress）的水色主题与布局
- 中英双语，`astro:i18n` 原生路由，hreflang 自动生成
- 零 JS 运行时，每页都是完整预渲染 HTML

## 快速开始

```bash
npm install
npm run dev        # 本地开发，默认 http://localhost:4321
```

构建与预览：

```bash
npm run build      # 先跑 astro check，再构建到 dist/
npm run preview    # 本地预览构建产物
```

> 本机如果 npm 缓存权限异常（`EPERM`），指定一个可写缓存目录：
> `export npm_config_cache="$PWD/../.npm-cache"`

## 写文章

文章放在 `src/content/posts/<语言>/<slug>.md`，文件名即 URL slug。
中英互译用**同名文件**：

```
src/content/posts/
├── zh/
│   └── hello-astro-blog.md     → /posts/hello-astro-blog/
└── en/
    └── hello-astro-blog.md     → /en/posts/hello-astro-blog/
```

frontmatter 字段（`src/content.config.ts` 里有 zod 校验）：

```yaml
---
title: 文章标题              # 必填，同时作为页面 h1
description: 摘要            # 必填，20–160 字，用于 meta description 与列表页
pubDate: 2026-12-09          # 必填
updatedDate: 2026-12-10      # 可选
tags:                        # 可选，默认 []
  - Astro
cover: /covers/x.png         # 可选，相对站点根
coverAlt: 封面描述            # 可选
draft: false                 # 可选，true 时生产构建排除（开发模式仍可见）
pinned: false                # 可选，置顶
lang: zh                     # 必填，zh 或 en
---
```

**正文从 `##` 开始写，不要写 `#`。** 页面的 h1 由布局用 `title` 渲染，
正文里再写 h1 会导致重复标题 —— `npm run check:seo` 会拦住这个错误。

## 目录结构

```
├── astro.config.mjs          # 站点地址、base、i18n、sitemap、代码高亮
├── src/
│   ├── consts.ts             # 站名、导航、页脚、备案号 —— 改这里同步全站
│   ├── i18n.ts               # 语言工具与界面文案
│   ├── content.config.ts     # 文章集合 schema
│   ├── styles/
│   │   ├── tokens.css        # 设计变量（配色/字体/布局），与官网变量名一致
│   │   └── global.css        # 基础样式、正文排版、按钮与卡片
│   ├── layouts/
│   │   ├── BaseLayout.astro  # 页面骨架
│   │   └── PostLayout.astro  # 文章页 + BlogPosting/BreadcrumbList 结构化数据
│   ├── components/
│   │   ├── BaseHead.astro    # 全站 <head>：canonical/hreflang/OG/Twitter/JSON-LD
│   │   ├── NavBar.astro      # 页眉（复刻官网 VPNav）
│   │   ├── Footer.astro      # 页脚（备案号填在 consts.ts 自动显示）
│   │   ├── PostCard.astro    # 文章卡片
│   │   ├── TagList.astro     # 标签胶囊
│   │   └── TableOfContents.astro
│   ├── pages/                # 路由（zh 无前缀，en 带 /en/）
│   └── utils/posts.ts        # 文章查询、排序、字数与阅读时长
└── scripts/check-seo.mjs     # 构建前 SEO 检查
```

## SEO / GEO

所有 SEO 标签集中在 `src/components/BaseHead.astro`，页面只传 `title` 与 `description`，
其余自动派生：

| 项 | 说明 |
|---|---|
| canonical | 每页自指 |
| hreflang | zh-CN / en / x-default 三套，自动生成 |
| Open Graph | 含 `og:image`（默认 `/og-default.png`，可用 frontmatter `cover` 覆盖） |
| Twitter Card | `summary_large_image` |
| JSON-LD | Organization + WebSite 全站；文章页额外 BlogPosting + BreadcrumbList |
| RSS | `/rss.xml`、`/en/rss.xml` |
| sitemap | `/sitemap-index.xml`，含 hreflang 互链 |
| `/llms.txt` | 给 LLM 的站点索引（规范见 [llmstxt.org](https://llmstxt.org/)） |
| `/robots.txt` | 明确放行搜索引擎与 AI 爬虫 |

### 构建前检查

```bash
npm run check:seo
```

会扫描全部 Markdown，命中以下情况时**以非零退出码中止构建**：

- 缺少必填 frontmatter 字段
- `description` 少于 20 字
- 正文里出现 h1（重复标题）
- 正文里有多个 h1

并对偏短正文（<300 字符）、标题层级跳级、超长 description 给出警告。

这套检查存在的理由：SEO 字段靠人手写一定会退化。官网就是活例子 ——
`og:image` 全站缺失、某篇指南的 `<h1>` 是空的。与其靠 review 发现，不如让 CI 拦住。

## 部署

产物是纯静态文件（`dist/`），可部署到任意静态托管。

### 域名配置

站点地址与 base 在 `astro.config.mjs`，支持环境变量覆盖：

```bash
# 独立子域名
PUBLIC_SITE_URL=https://blog.fathomoon.com npm run build

# 挂在主站子目录（SEO 更优，权重归主域）
PUBLIC_SITE_URL=https://www.fathomoon.com PUBLIC_BASE_PATH=/blog npm run build
```

子目录方案需要在**官网**仓库的 `netlify.toml` 加一条反代：

```toml
[[redirects]]
  from = "/blog/*"
  to = "https://<博客站点>.netlify.app/:splat"
  status = 200
  force = false
```

### DNS

在 DNSPod 为 `fathomoon.com` 添加记录：

| 主机记录 | 类型 | 线路 | 记录值 |
|---|---|---|---|
| `blog` | CNAME | 默认 | `<你的站点>.netlify.app` 或 `<项目>.pages.dev` |

保存后在托管平台把 `blog.fathomoon.com` 加为自定义域名，证书自动签发。
**不要动 `@` 的 A 记录和 `www` 的 CNAME**，那是官网与邮箱的命脉。

### ICP 备案

备案通过后把备案号填进 `src/consts.ts` 的 `icp` / `police` 字段，页脚会自动显示。

## 待办

- [ ] 制作 `public/og-default.png`（1200×630 默认分享图），目前只有占位路径
- [ ] 确认入口方案：`blog.` 子域名 还是 `/blog` 子目录
- [ ] 备案下来后填 `consts.ts` 的 `icp` / `police`
- [ ] 接入统计（注意 `/llms.txt` 之外不要拦 AI 爬虫）

## 许可

本仓库把代码和内容分开授权：

- **源代码**：[Apache License 2.0](LICENSE)。Except as otherwise noted, the source code in this repository is licensed under the Apache License, Version 2.0.
- **文章内容**（`src/content/posts/` 下的文章、配图与文字）：[CC BY-NC 4.0](LICENSE-CONTENT)，即署名-非商业性使用 4.0 国际。转载需署名并保留原文链接，不得用于商业目的。

版权归厦门渊水知月信息科技有限公司所有。公开仓库仅表示源码可见，不代表放弃版权。

## 参考

- [Astro 文档](https://docs.astro.build/)
- [Astro i18n](https://docs.astro.build/en/guides/internationalization/)
- [llms.txt 规范](https://llmstxt.org/)
