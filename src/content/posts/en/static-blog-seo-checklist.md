---
title: "The SEO and GEO Checklist for Static Blogs: What Matters and What Is Noise"
description: SEO and GEO broken down into checks you can actually run, focused on the cheap, easy-to-miss items that pay off the most.
pubDate: 2026-12-08
tags:
  - SEO
  - GEO
  - Static blog
lang: en
---
Short version: SEO and GEO largely overlap at the technical layer. If a page can be crawled, the content is in the HTML, and the structure is clear, both will be in good shape.

## Top priority: pre-rendered content

This is a hard requirement for SEO in mainland China. Crawlers from Baidu, Sogou and 360 barely execute JavaScript. To them, a client-rendered SPA is a blank page.

Static site generation (SSG) does not have this problem: every page is complete HTML. It is also why I do not recommend building a blog with a pure SPA framework.

## Second priority: sentences an AI can extract

This is where GEO actually differs from SEO. Search engines index pages; LLMs need to **extract sentences they can quote directly** from the page.

So the test is not "does it contain keywords", but "could someone who knows nothing about you read this passage and quote it to answer a question".

A concrete counterexample: I once audited a company homepage whose visible text in the raw HTML added up to just 346 characters — the company name, an address and a one-line intro. What could an AI possibly quote from that? Almost nothing.

## Zero-cost items worth doing

These take less than an hour in total and have an immediate effect:

1. **`/llms.txt`**: a site index for LLMs. Stripe and Vercel both have one.
2. **`og:image`**: the social sharing card image. Without it, a link posted in a chat group is just a blank card.
3. **`sameAs`**: link your Organization structured data to external identities such as GitHub or LinkedIn to help AI confirm you are a real entity.
4. **RSS**: no feed means lost subscription traffic, and many aggregators only speak RSS.

## A process problem that is easy to miss

SEO fields written by hand will always decay. The fix is not "be more careful" but **let the machine stop you**:

- Collect SEO tags in a single head component; pages only pass the necessary parameters
- Add a pre-build check script that fails when h1 or description is missing
- Run that script in CI as a merge gate

## What is noise

- **meta keywords**: search engines stopped using them long ago
- **Deliberately stuffing keywords**: people do not want to read it, and AI does not want to quote it
- **Switching frameworks for SEO**: the framework matters far less than the amount of content

## One last note

Domain and hosting location have roughly an order of magnitude more impact than the framework. The same static output deployed in a data center close to your readers feels dramatically different. Before worrying about frameworks, find out where your readers are.
