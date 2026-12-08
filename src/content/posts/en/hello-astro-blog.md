---
title: Why I moved my blog from VitePress to Astro
description: VitePress works fine for our docs site, but a blog needs post lists, tags, RSS and native i18n. Here is the reasoning behind my choice.
pubDate: 2026-12-09
tags:
  - Astro
  - Static blog
  - Tech choices
lang: en
pinned: true
---
Our main site runs on VitePress and it has been solid. But when it came time to build the blog, a few requirements did not fit.

## VitePress is built for documentation

VitePress is designed around docs: sidebars, table of contents, syntax highlighting, search. A blog needs a different set of things:

- Post lists and pagination
- Tag aggregation
- RSS feeds
- Draft handling
- Date sorting and pinning

None of these are native to VitePress. Astro's official blog template ships with all of them.

## The deciding factor was i18n

I need both Chinese and English. With VitePress you hand-write `locales` config and hreflang tags — that is what the main site does, and it works, but it is easy to miss one.

Astro treats i18n as a first-class routing concern:

```js
i18n: {
  defaultLocale: 'zh',
  locales: ['zh', 'en'],
  routing: { prefixDefaultLocale: false },
}
```

Once configured, hreflang tags are generated automatically. For SEO that means no silent failures like "forgot hreflang on the English page".

## SEO should not depend on discipline

The lesson from our main site: **if SEO fields are hand-written per post, they will rot.**

I audited it: `og:image` missing site-wide, no `twitter:card`, and one guide page had an empty `<h1>`. None of that is the framework's fault — it is a process failure.

So in this blog, SEO lives in a single `BaseHead.astro` component. Pages pass only a title and description; canonical URLs, hreflang, Open Graph, JSON-LD and RSS links are all derived. There is also a pre-build check script that fails the build when an h1 or description is missing.

## How much does payload matter

| | VitePress | Astro |
|---|---|---|
| JS per page | ~57 KB | 0 |
| CSS per page | ~20 KB | on demand |
| First-paint HTML | complete | complete |

Both pre-render statically, so the body text is in the raw HTML and crawlers that do not execute JavaScript can read it. The difference shows up in Core Web Vitals: Astro starts from zero JS.

## My take

If you are deciding too, here is how I would frame it:

- **Documentation site** (API reference, SDK manual, wiki) → VitePress, that is what it is for
- **Blog / content site** (post lists, tags, frequent updates, bilingual) → Astro

I left the main site alone. Migrating costs far more than it returns, and its problems are in the content layer, not the framework. This blog is part of that conclusion.
