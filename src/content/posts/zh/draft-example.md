---
title: 草稿示例：这条不会出现在生产构建里
description: 用来验证 draft 字段是否生效。开发模式下可见，生产构建时被排除。
pubDate: 2026-12-09
tags:
  - 测试
lang: zh
draft: true
---
这是一篇草稿。`npm run dev` 时能看到它，`npm run build` 时它会被排除。

如果这条出现在生产构建里，说明 draft 过滤逻辑有问题。
