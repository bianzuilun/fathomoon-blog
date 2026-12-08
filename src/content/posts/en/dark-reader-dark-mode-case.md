---
title: I Thought My Dark Mode CSS Was Broken. It Was Dark Reader.
description: 'A "theme switch only changes half the page" debugging story: from Astro scoped styles to a browser extension doing a second inversion.'
pubDate: 2026-12-09
tags:
  - Astro
  - Dark Mode
  - Browser Extensions
  - Debugging
lang: en
---

A screenshot landed in my inbox that looked impossible.

![Dark mode only switching halfway in Chrome](/images/dark-reader-case.png)

The page body was already dark, but the nav and footer were still light. Post cards were light while their text was styled for dark. Weirdest of all, the theme toggle showed a sun — the site still thought it was in light mode.

## Misjudgment 1: Missing variables

My first guess was that I'd missed a CSS variable. `tokens.css` had both `:root` and `.dark` blocks, with `--vp-c-bg`, `--vp-c-text-1` and `--vp-c-surface` all present.

So why were some elements stuck?

## Misjudgment 2: Leftover scoped styles

Next suspect: Astro's component style scoping. A `.dark .theme-toggle` rule inside a component `<style>` compiles to `.dark[data-astro-cid-xxx] .theme-toggle[data-astro-cid-xxx]`, but the `dark` class lives on `<html>`, so it never matches.

That was real — I had written `.dark .tag` and `.dark .theme-toggle` inside components. I moved all dark overrides into a global `dark.css` and replaced hard-coded `rgba(255,255,255,.7)` with semantic variables. Build, screenshot, verify: WorkBuddy's built-in browser looked perfect. I thought the case was closed.

There was a second, subtler trap too. The component style `.theme-toggle .icon-moon { display: none }` compiles to `.theme-toggle[data-astro-cid] .icon-moon[data-astro-cid]` with specificity 0,4,0, which beats the global `.dark .theme-toggle .icon-moon` at 0,3,0. In dark mode the sun was hidden by the global rule and the moon was hidden by the component rule — the button was simply empty. Default and dark icon visibility both need to live in global CSS.

## Misjudgment 3: Cache or system dark mode

Then came the reply: "Fine in the built-in browser, still broken in Chrome."

I checked cache, `prefers-color-scheme` and the init script. Nothing. Then I spotted the eye icon in Chrome's toolbar — Dark Reader. Disabling a few extensions and reloading fixed it instantly.

## The real cause: an extra inversion on top

Dark Reader doesn't care whether your site has its own dark theme. It inverts the whole page and tries to restore some elements. It doesn't know `html.dark` is our switch, or that some controls use `var(--vp-c-surface)`. So the body got inverted to dark, the nav, footer and cards were judged "keep original", and the site's own theme state never changed — hence the sun icon.

That's the whole "partial light residue" story.

## Four root causes worth remembering

1. **Scoping**: `.dark .foo` in a component `<style>` compiles to a selector that can't match `html.dark` (Astro, Vue SFC, Svelte).
2. **Hard-coded colors**: `rgba(255,255,255,.7)`, `#fff`, etc. Variables can't touch them.
3. **External forced dark**: Dark Reader or Chrome auto-dark adds another layer on top of yours.
4. **State out of sync**: class on `<body>` instead of `<html>`, or localStorage out of step with first paint.

The first two are code bugs. The last two usually aren't.

## One meta tag to finish

For sites that already ship a complete dark theme, add one line to `<head>`:

```html
<meta name="darkreader-lock" content="" />
```

It's an official Dark Reader signal; the extension skips the page. Combined with `color-scheme`, that prevents the second inversion.

## Constraints for AI agents

Half this bug was mine, half was tool stacking. Models like DS v4.1 hit the same traps when generating frontends, so I left an `AGENT_DARK_MODE_GUIDE.md` in the repo with hard rules:

- Colors come only from tokens; no hard-coded white or light values in components
- `.dark` selectors belong only in global stylesheets
- Default icon visibility also belongs in global CSS, so specificity can't swallow the dark override
- Theme-dependent components need both light and dark token values
- Grep the build output for scoped dark rules before shipping
- Screenshot light and dark in a headless browser and compare region by region

**"The theme switched only halfway" doesn't always mean incomplete CSS. Check whether an extension is doing some "writing" for you.**
