/** 中文 RSS。 */
import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE } from '../consts';
import { postSlug } from '../i18n';
import { getPosts } from '../utils/posts';

export async function GET(context: APIContext) {
  const posts = await getPosts('zh');
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');

  return rss({
    title: SITE.title,
    description: SITE.description,
    site: context.site ?? 'https://blog.fathomoon.com',
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.pubDate,
      link: base + '/posts/' + postSlug(post) + '/',
      categories: post.data.tags,
    })),
    customData: '<language>zh-CN</language>',
  });
}
