import type { APIRoute } from 'astro';
import { localePath, postLocale, postSlug } from '../i18n';
import { getAllPosts } from '../utils/posts';

/** 去掉 Markdown 标记，保留便于检索的纯文本 */
function toPlainText(input: string): string {
  return input
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^\s{0,3}#{1,6}\s+/gm, '')
    .replace(/[>*_~|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * 静态搜索索引。Agent 也可以直接 GET /search-index.json 用关键词过滤，
 * 无需执行页面脚本。
 */
export const GET: APIRoute = async () => {
  const posts = await getAllPosts();
  const items = posts.map((post) => {
    const locale = postLocale(post);
    const slug = postSlug(post);
    return {
      title: post.data.title,
      description: post.data.description,
      tags: post.data.tags,
      pubDate: post.data.pubDate.toISOString().slice(0, 10),
      locale,
      url: localePath(locale, `/posts/${slug}/`),
      content: toPlainText(post.body ?? '').slice(0, 20000),
    };
  });

  return new Response(JSON.stringify(items), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
