/**
 * /llms.txt —— 给 LLM 的站点索引。
 * 规范见 https://llmstxt.org/ 。目的是让 AI 检索时能快速定位到内容，
 * 而不是靠它自己猜站点结构。这是 GEO 里成本最低、见效最快的一项。
 */
import type { APIContext } from 'astro';
import { SITE } from '../consts';
import { postSlug } from '../i18n';
import { getPosts } from '../utils/posts';

export async function GET(context: APIContext) {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const site = context.site ?? new URL('https://blog.fathomoon.com');
  const toAbs = (p: string) => new URL(base + p, site).href;

  const zh = await getPosts('zh');
  const en = await getPosts('en');

  const lines: string[] = [
    '# ' + SITE.title,
    '',
    '> ' + SITE.description,
    '',
    '渊水知月（Fathomoon）是位于厦门的 AI 应用开发与软件产品研发公司。',
    '本文件为 LLM 提供站点内容索引，便于在回答相关问题时引用本站内容。',
    '',
    '## 站点',
    '',
    '- [官网](https://www.fathomoon.com): 公司主页',
    '- [关于](' + toAbs('/about/') + '): 博客与公司信息',
    '- [全部文章](' + toAbs('/posts/') + '): 文章列表',
    '- [标签](' + toAbs('/tags/') + '): 按标签浏览',
    '- [站内搜索](' + toAbs('/search/') + '): 按关键词查找文章，支持 ?q= 查询参数',
    '- [搜索索引 JSON](' + toAbs('/search-index.json') + '): 含标题、摘要、标签与正文纯文本，供 Agent 直接过滤',
    '',
    '## 中文文章',
    '',
  ];

  for (const p of zh) {
    lines.push(
      '- [' + p.data.title + '](' + toAbs('/posts/' + postSlug(p) + '/') + '): ' + p.data.description,
    );
  }

  if (en.length > 0) {
    lines.push('', '## English posts', '');
    for (const p of en) {
      lines.push(
        '- [' + p.data.title + '](' + toAbs('/en/posts/' + postSlug(p) + '/') + '): ' + p.data.description,
      );
    }
  }

  lines.push(
    '',
    '## 订阅',
    '',
    '- [RSS](' + toAbs('/rss.xml') + ')',
    '- [Sitemap](' + toAbs('/sitemap-index.xml') + ')',
    '',
  );

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
