---
title: The Systemic Failures of AI-Generated Pages
description: AI can produce pages that look right, but rarely a system that stays consistent. A list of failure patterns, from imitation over reuse to eye-based QA.
pubDate: 2026-12-21
tags:
  - AI Coding
  - Engineering
  - Frontend
  - Postmortem
lang: en
---

Ask an AI to overhaul a set of existing pages and the delivery usually looks like this: each page seems fine on its own, but the moment you use them together things fall apart — styles drift, a toggle updates only half the page, one link suddenly 404s, and each fix uncovers another. The problem isn't a single line of code; it's the approach. Here are the common failure patterns, stated abstractly.

## The root cause: imitation instead of reuse

Faced with an existing site, an AI rarely reaches for the theme, components, and router the site already has. It builds a parallel implementation that looks about the same: copies the styles, rewrites the shell, glues a few components together.

From day one that copy cannot line up with the original. Two stylesheets compute fonts, spacing, and container widths independently; two navigation bars maintain their own data; a change on one side never propagates to the other. Almost every "just slightly off" issue later traces back here.

## Patching only the visible region

When changing language, mode, or state, the AI tends to touch only the main content area:

- the body switches, the nav bar and footer still show the old language
- the content changes, the page title and `lang` attribute don't
- a local component is restyled, the wrapper around it isn't

It works from "what looks like it needs changing" rather than "this state belongs to the whole page." State should be global and have a single source of truth.

## Ignoring framework defaults

A mature framework ships a lot of default behavior: typography, nav styling, router interception, path rules. AI treats the page as a blank canvas, so:

- default link underlines, heading dividers, and paragraph spacing leak through and clash with the rest of the site
- hand-written pages sit next to framework pages, and the router intercepts links to the hand-written ones and returns 404
- a hand-written directory name collides with a framework route, and two things fight over one URL
- components the framework already provides (language switch, nav, footer) get reimplemented to look similar

The right move is to learn what the framework provides and extend it, not to route around it.

## Fixing semantic mistakes with styling

Misused heading levels are a frequent one: an `h2` is picked as a page title because it "looks smaller," and it inherits the divider and top margin meant for second-level headings. The title drops down and a stray line appears above it.

AI then writes another CSS rule to bend the visual result back, instead of changing the tag to the semantically correct one. Patches pile up and consistency degrades.

## Interaction as appearance, not state

If a "toggle" just jumps to an anchor and reveals another block, it's a jump, not a toggle: reloading, back/forward, shared links, and every other region won't follow. AI is easily satisfied with "it looks different after clicking" without checking whether the state is unified, restorable, and linkable.

## Incomplete localization

Translations cover the body but forget company names, signatures, buttons, metadata — or leave bracketed notes from the source language in place. These leftovers are short but glaring. Every user-facing string belongs to one localization mechanism, not to literals scattered around.

## "Inconsistent" pages caused by default styles

Frameworks often style page types differently: transparent on the home page, opaque elsewhere; a transition here, none there. Each page looks fine alone; side by side, the color, layering, and feel diverge.

This is hard to spot by reading one component's CSS, because it only emerges from the computed result of several classes combined. The fix isn't a per-page override; it's flattening those branches.

## Looks like motion, is actually layout

"The element is moving" isn't necessarily an animation bug. A typical case: one page is long and has a scrollbar, another is short and doesn't; a centered container changes width, and its icons and text shift sideways together. The user sees motion; there is no animation anywhere in the code.

Check coordinates, widths, and scrollbar state first — not the transition curve.

## Acting before the destination is defined

The same button pointing at A or at B is two different implementations; "go to the index" and "go to the body in the current language" are two different requirements. If the goal only says "clicking should do something," AI picks the easiest reading, and every later clarification costs a full rewrite.

Writing down "on which page, and where does the click land" up front is far cheaper than fixing it ten times after the fact.

## Verifying by eye instead of data

Visual consistency isn't "close enough." Whether two pages put the logo at the same x coordinate, whether a nav background's pixel diff is zero, whether scrolling shifts anything — all of it can be measured. "Looks done" from a screenshot is exactly why these problems keep coming back.

## A reusable checklist

1. **Reuse first**: change things inside the existing system; don't build a lookalike beside it.
2. **Globalize state**: a toggle must cover the whole page, not just the body.
3. **Read the framework first**: defaults, routing, directory rules — understand before editing.
4. **Semantics first**: wrong heading levels mean fixing the tag, not bending the style.
5. **Interaction needs state**: reload, back button, deep links — that's what makes it a toggle.
6. **Centralize strings**: every visible string goes through one localization path; no stray literals.
7. **Flatten branches**: unify defaults across page types rather than overriding each page.
8. **Verify with data**: coordinates, pixels, scrollbars — measure before calling it done.
9. **Define the destination**: settle the entry point and landing target before starting.

AI can write pages that look right; consistency comes from reusing one system. The distance between the two is the rework.
