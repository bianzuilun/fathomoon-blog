# 暗色模式「局部浅色残留 / 样式变更不完全」技术指南

> 面向：dsh agent、DS v4.1 及同类代码生成 Agent，以及维护 Astro / VitePress / 纯静态页面的工程师。
> 目标：看到截图或收到“切换主题后有些元素没变”的反馈时，能按本文快速定位并一次性修好。

---

## 0. 一句话结论

暗色模式只切换了一半，通常不是“颜色没写全”这么简单，而是下面四类原因之一：

1. `.dark .foo` 写在了**组件作用域样式**里，编译后选择器永远匹配不到 `html.dark`
2. 组件里**写死了浅色值**（`rgba(255,255,255,.7)`、`#fff`、`white`），变量切换管不到它们
3. 站点主题本身没问题，但 **Chrome 扩展 / 浏览器强制深色**又叠了一层反色（最常见：Dark Reader）
4. 主题状态初始化不一致：class 加错位置、持久化与首屏渲染不同步

> 你之前遇到的不是 VitePress 专属问题，而是“AI 生成的静态页面”（包括 DS v4.1 输出）里反复出现的通病。VitePress 只是因为自带 `.dark` 约定，更容易踩到同一个坑。

---

## 1. 先看截图长什么样

### 典型 A：代码层面的作用域问题
- 页面主体背景已经变暗
- 但按钮、标签、hover 背景、图标仍是浅色/白色
- 主题切换按钮的图标还可能显示错误（暗色下仍显示太阳）

**判断依据**：同一个组件里，有些属性用了 `var(--vp-c-*)`（跟着变），有些写了 `.dark .xxx`（没变）。

### 典型 B：浏览器/扩展二次反色
- 主题按钮显示的是**太阳**（站点认为自己是浅色模式）
- 但 hero / body 背景是暗的，导航栏、页脚、卡片却是浅色
- **WorkBuddy 内置浏览器正常，Chrome 不正常**

**判断依据**：Chrome 工具栏有“眼睛”图标（Dark Reader），或系统开启了 Chrome 自动深色。这是扩展在站点主题之上又做了一层过滤/反色，导致部分元素被反转、部分保留原色。

---

## 2. 根因一：Astro / Vue / Svelte 组件样式作用域

### 错误写法（Astro）

```astro
<style>
  .dark .theme-toggle {
    background: rgba(32, 32, 36, .72);
  }
</style>
```

Astro 会把组件 `<style>` 作用域化，编译结果类似：

```css
.dark[data-astro-cid-xxxx] .theme-toggle[data-astro-cid-xxxx] {
  background: rgba(32, 32, 36, .72);
}
```

而主题 class 是挂在 `<html>` 上的：

```html
<html class="dark">...</html>
```

`html.dark` 没有 `data-astro-cid-xxxx`，所以这条规则**永远不会命中**。

Vue `<style scoped>`、Svelte 组件样式、CSS Modules 同理。

### 正确做法

**暗色覆盖必须写成全局样式**：

```css
/* src/styles/dark.css —— 通过 import 进入全局，不经过组件作用域 */
.dark .theme-toggle {
  background: var(--vp-c-surface);
}
```

Astro 中任选其一：

```astro
<!-- 方案 1：在布局里 import 全局 CSS -->
<script>
  import '../styles/global.css'; // global.css 里 @import './dark.css'
</script>

<!-- 方案 2：组件内使用 :global() -->
<style>
  :global(.dark .theme-toggle) { ... }
</style>
```

> 经验法则：**任何以 `.dark` 开头的选择器都不应该出现在组件 `<style>` 里。**

还有一个更隐蔽的优先级坑：组件作用域样式里的 `.theme-toggle .icon-moon { display: none }` 会编译成 `.theme-toggle[data-astro-cid] .icon-moon[data-astro-cid]`，优先级是 **0,4,0**；而全局的 `.dark .theme-toggle .icon-moon` 只有 **0,3,0**。结果暗色下太阳被全局规则隐藏、月亮又被组件规则隐藏，按钮变成空的。

正确做法是把「默认显隐」也放到全局样式里，并且不要在组件里写同属性的默认值：

```css
/* 全局：默认太阳 */
.theme-toggle .icon-sun { display: block; }
.theme-toggle .icon-moon { display: none; }

/* 全局：暗色下月亮 */
.dark .theme-toggle .icon-sun { display: none; }
.dark .theme-toggle .icon-moon { display: block; }
```

---

## 3. 根因二：写死浅色值

AI 生成前端时非常喜欢写：

```css
background: rgba(255, 255, 255, 0.72);
background: #fff;
color: white;
```

这些值不随主题变量变化，暗色下会直接露出浅色块。

### 正确做法：所有“会随主题变化的颜色”都走语义变量

```css
:root {
  --vp-c-surface: rgba(255, 255, 255, 0.72);
  --vp-c-surface-2: rgba(255, 255, 255, 0.6);
}

.dark {
  --vp-c-surface: rgba(32, 32, 36, 0.72);
  --vp-c-surface-2: rgba(32, 32, 36, 0.6);
}

/* 组件里只用变量 */
.tag {
  background: var(--vp-c-surface);
}
```

排查命令：

```bash
# 找写死的白色 / 浅色背景
rg "rgba\(255,\s*255,\s*255|#fff|white|background:\s*(#|rgb)" src

# 找组件里的 .dark 选择器（应全部迁移到全局）
rg "\.dark\s+\." src/components src/layouts src/pages

# 构建后确认没有作用域化的 dark 规则
rg "\.dark\[data-(astro|v)-" dist
```

---

## 4. 根因三：浏览器 / 扩展强制深色（你这次 Chrome 的情况）

### 如何确认

在 Chrome DevTools 里检查：

```js
document.documentElement.className        // 是 "dark" 还是空？
document.documentElement.dataset.theme    // 是 "dark" 还是 "light"？
getComputedStyle(document.body).backgroundColor
```

如果 `dataset.theme === 'light'`，但 `body` 的背景是暗的，说明**不是站点主题在起作用**，而是外部强制深色。

常见来源：

- **Dark Reader**（工具栏“眼睛”图标）——会把页面整体反色，再尝试还原部分元素，必然产生“局部浅色残留”
- Chrome 自动深色模式 / `WebContentsForceDark`
- 其他夜间模式、护眼、滤镜类扩展

### 站点侧防护

在 `<head>` 里加：

```html
<meta name="color-scheme" content="light dark" />
<meta name="darkreader-lock" content="" />
```

- `color-scheme`：告诉浏览器站点自己支持明暗两套，减少系统级自动深色干预
- `darkreader-lock`：Dark Reader 官方支持的锁，扩展看到后会停止处理该页面

CSS 里同时声明：

```css
:root { color-scheme: light; }
.dark { color-scheme: dark; }
```

用户侧兜底：

- 在 Dark Reader 里把 `127.0.0.1` / 域名加入“不反色列表”
- 或用无痕窗口 / 禁用扩展复测

> 注意：不要试图用 CSS `filter` 去“抵消”扩展。扩展注入的 `!important` 样式和滤镜不可控，正确做法是让扩展别碰这个页面。

---

## 5. 根因四：主题初始化与持久化

正确模板（必须放在 `<head>`，同步执行，避免闪白）：

```html
<script is:inline>
  (function () {
    try {
      var stored = localStorage.getItem('site-theme');
      var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      var theme = stored || (prefersDark ? 'dark' : 'light');
      document.documentElement.classList.toggle('dark', theme === 'dark');
      document.documentElement.dataset.theme = theme;
    } catch (e) {}
  })();
</script>
```

切换逻辑：

```js
function toggleTheme() {
  const root = document.documentElement;
  const isDark = root.classList.toggle('dark');
  root.dataset.theme = isDark ? 'dark' : 'light';
  localStorage.setItem('site-theme', isDark ? 'dark' : 'light');
}
```

要点：

- class 加在 `<html>`，不是 `<body>`
- `data-theme` 与 class 同步，方便调试和扩展识别
- 初始化脚本必须早于首屏渲染

---

## 6. 各框架注意事项

| 框架 | 坑 | 正确位置 |
| --- | --- | --- |
| **Astro** | 组件 `<style>` 自动加 `data-astro-cid`，`.dark .foo` 失效 | 全局 `styles/global.css` / `dark.css`，或 `:global()` |
| **VitePress** | 自带 `.dark` 类，但自定义组件样式常写在 Vue SFC `<style scoped>` | `.vitepress/theme/custom.css` 全局写 `.dark .foo` |
| **Vue / Svelte 组件** | `scoped` 同上 | `:global(.dark .foo)` 或全局样式表 |
| **AI 生成的纯静态页面（DS v4.1 等）** | 每个组件一段 `<style>`，颜色写死，缺少全局 token | 建立单一 `tokens.css` + 全局 dark 覆盖，生成后跑一遍第 3 节排查命令 |

给生成 Agent 的硬性要求：

1. 颜色只能来自 token 变量，禁止在组件里写 `rgba(255,255,255,...)`、`#fff`
2. `.dark` 选择器只能出现在全局样式文件
3. 每个可切换颜色的组件，至少要有 light / dark 两套变量值
4. 交付前运行构建，并用无头浏览器分别截图 light / dark 两种状态

---

## 7. 排错清单（按顺序执行）

1. **排除浏览器干扰**：无痕窗口 / 禁用 Dark Reader 后再看
2. **确认主题状态**：DevTools 执行 `document.documentElement.className` 和 `dataset.theme`
3. **看问题元素的 computed style**：是被变量控制，还是写死的 `rgb(255,255,255)`
4. **全仓 grep 写死颜色**（见第 3 节命令）
5. **检查 `.dark` 规则所在文件**：在组件 `<style>` 里就迁移到全局
6. **检查 `<head>`**：是否有 `color-scheme`、`darkreader-lock`、同步初始化脚本
7. **构建后检查产物**：`rg "\.dark\[data-" dist` 应无结果
8. **双主题截图验证**：light / dark 各截一张，逐区域对比

---

## 8. 反模式速查

| 反模式 | 后果 | 修法 |
| --- | --- | --- |
| 组件里写 `.dark .tag` | Astro/Vue 编译后失效 | 移到全局 CSS |
| 写死 `background: rgba(255,255,255,.7)` | 暗色下露出白块 | 用 `--vp-c-surface` |
| 用 CSS `filter: invert()` 做暗色 | 图片、图标、文字全乱 | 用变量切换 |
| 只改 body 背景，不改组件 | 局部浅色残留 | 所有颜色走 token |
| 主题 class 加在 body | 与 `:root` 变量不匹配 | 加在 `<html>` |
| 忽略 Dark Reader | Chrome 与内置浏览器表现不一致 | 加 `darkreader-lock` meta |

---

## 9. 本项目已落地的实现（可直接抄）

- `src/styles/tokens.css`：`:root` 与 `.dark` 两套变量，含 `--vp-c-surface`
- `src/styles/dark.css`：全局暗色覆盖，**唯一允许写 `.dark .foo` 的地方**
- `src/styles/global.css`：`@import './tokens.css'; @import './dark.css';`
- `src/components/BaseHead.astro`：同步初始化脚本、`color-scheme`、`darkreader-lock`
- `src/components/NavBar.astro`：只负责切换 class / dataset / localStorage，不写暗色样式

提交参考：`5ec101e fix: 修复暗色模式切换不完整的问题`
