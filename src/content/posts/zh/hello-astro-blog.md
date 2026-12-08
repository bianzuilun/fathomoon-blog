---
title: 为什么我把博客从 VitePress 换成了 Astro
description: 官网用 VitePress 没问题，但博客需要文章列表、标签、RSS 和原生 i18n。这篇记录我做技术选型时的判断依据和最终取舍。
pubDate: 2026-12-09
tags:
  - Astro
  - 静态博客
  - 技术选型
lang: zh
pinned: true
---
官网一直用 VitePress，跑得挺稳。但轮到博客的时候，我发现有几个需求它接不住。

## VitePress 的定位是文档站

VitePress 为「文档」设计：侧边栏、目录、代码高亮、搜索，这些它做得很好。博客需要的却是另一套东西：

- 文章列表与分页
- 标签聚合
- RSS 订阅
- 草稿机制
- 日期排序与置顶

这些 VitePress 都没有原生支持，得自己写。而 Astro 的官方 blog 模板开局就带。

## 真正的决定因素是 i18n

我要做中英双语。VitePress 的多语言要手写 `locales` 配置和 hreflang，官网就是这么做的，能跑但容易漏。

Astro 把 i18n 做成了路由层的一等公民：

```js
i18n: {
  defaultLocale: 'zh',
  locales: ['zh', 'en'],
  routing: { prefixDefaultLocale: false },
}
```

配置完，hreflang 自动生成，不需要人肉维护。对 SEO 来说，这意味着不会出现「英文页忘了加 hreflang」这种静默错误。

## SEO 层不用靠人肉

官网的教训是：**靠作者每篇手写 SEO 字段，一定会退化。**

我实测过官网：`og:image` 全站缺失，`twitter:card` 没有，某个指南页的 `<h1>` 是空的。这些都不是框架的错，是流程的错。

所以在这个博客里，我把 SEO 收拢到一个 `BaseHead.astro` 组件，页面只传标题和摘要，其余的（canonical、hreflang、OG、JSON-LD、RSS 链接）全部自动生成。另外加了一个构建前检查脚本，缺 h1 或 description 直接让构建失败。

## 体积差距有多大

| | VitePress | Astro |
|---|---|---|
| 每页 JS | 约 57 KB | 0 |
| 每页 CSS | 约 20 KB | 按需 |
| 首屏 HTML | 完整 | 完整 |

两者都是静态预渲染，正文都在原始 HTML 里，所以百度、搜狗这类不执行 JS 的爬虫都能读到。差别在于 Core Web Vitals：Astro 零 JS 的起点更干净。

## 我的结论

如果你也在纠结，我的判断标准是：

- **文档站**（API 文档、SDK 手册、Wiki）→ VitePress，它就是为这个生的
- **博客 / 内容站**（文章列表、标签、高频更新、双语）→ Astro

官网我没动。迁移一次的成本远大于收益，而它的问题全在内容层，不在框架层。这篇博客本身就是结论的一部分。
