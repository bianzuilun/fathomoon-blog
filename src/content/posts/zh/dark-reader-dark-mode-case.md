---
title: 我以为是暗色模式写错了，结果是 Dark Reader
description: 一次「主题切换只变一半」的排查：从 Astro 作用域样式查到浏览器扩展，最后发现真凶是 Dark Reader。
pubDate: 2026-12-09
tags:
  - Astro
  - 暗色模式
  - 浏览器扩展
  - 调试
lang: zh
---

收到一张离谱截图。

![Chrome 中暗色模式只切换了一半](/images/dark-reader-case.png)

页面主体已变深色，导航栏、页脚和文章卡片却是浅色，文字却按深色排。右上角主题按钮还显示太阳——站点自己认为还在浅色模式。

## 第一次误判：变量没写全

第一反应是变量漏了。`tokens.css` 里 `:root` 和 `.dark` 两套都在。

## 第二次误判：组件作用域残留

第二个嫌疑是 Astro 组件样式作用域。`<style>` 里的 `.dark .theme-toggle` 会被编译成 `.dark[data-astro-cid-xxx] .theme-toggle[data-astro-cid-xxx]`，而 `dark` class 挂在 `<html>` 上，永远匹配不到。

坑是真的。我把暗色覆盖迁到全局 `dark.css`，写死的浅色值换成语义变量。构建、截图后，WorkBuddy 内置浏览器完全正常。我以为结案了。

## 第三次误判：缓存或系统深色

用户回：“内置浏览器没问题，Chrome 还是老样子。”

查缓存、`prefers-color-scheme`、初始化脚本，都没问题。直到看见 Chrome 工具栏的眼睛图标——Dark Reader。禁用后刷新，立刻正常。

## 真正根因：扩展又反了一次色

Dark Reader 不管页面有没有自己的暗色主题，都按自己的规则把整页反一遍再还原一部分。它不知道 `html.dark` 是开关，也不知道哪些控件用了 `var(--vp-c-surface)`。于是 body 变暗，导航、页脚、卡片被判定「保持原色」，站点主题状态没变，按钮还是太阳。

## 顺带总结：四类根因

1. **作用域**：`.dark .foo` 写在组件 `<style>` 里，编译后匹配不到 `html.dark`（Astro / Vue / Svelte 通病）。
2. **写死颜色**：`rgba(255,255,255,.7)`、`#fff` 等，变量切换管不到。
3. **外部强制深色**：Dark Reader、Chrome 自动深色再叠一层。
4. **状态不同步**：class 加在 `<body>` 而非 `<html>`，或 localStorage 与首屏不同步。

前两类是代码问题，后两类往往不是。

## 一行 meta 收尾

对已有完整暗色主题的站点，在 `<head>` 加一行：

```html
<meta name="darkreader-lock" content="" />
```

这是 Dark Reader 官方支持的标记，看到后会跳过该页面；配合 `color-scheme`，基本能避免二次反色。

## 给 AI Agent 的生成约束

bug 一半是我写的，一半是工具叠加。DS v4.1 这类模型生成前端时也容易踩同样的坑，我留了 `AGENT_DARK_MODE_GUIDE.md`，并定下硬规矩：

- 颜色只能来自 token 变量，禁止写死白色或浅色值；`.dark` 选择器只能出现在全局样式文件
- 会随主题变化的组件，必须有 light / dark 两套变量值
- 交付前 grep 构建产物，确认没有作用域化的 dark 规则残留
- 用无头浏览器截图 light / dark，逐区域对比

**「切换主题只变一半」不一定是 CSS 没写全，先看看是不是有插件在帮你「写」。**
