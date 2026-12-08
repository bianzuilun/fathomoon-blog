import { getCollection, type CollectionEntry } from 'astro:content';
import { DEFAULT_LOCALE, postLocale, postSlug, type Locale } from '../i18n';

export type Post = CollectionEntry<'posts'>;

/** 是否要在生产构建里包含 */
const visible = (p: Post) => import.meta.env.DEV || !p.data.draft;

/**
 * 取某个语言下的全部文章，按置顶优先、日期倒序。
 */
export async function getPosts(locale: Locale = DEFAULT_LOCALE): Promise<Post[]> {
  const all = await getCollection('posts', visible);
  return all
    .filter((p) => postLocale(p) === locale)
    .sort((a, b) => {
      if (a.data.pinned !== b.data.pinned) return a.data.pinned ? -1 : 1;
      return b.data.pubDate.valueOf() - a.data.pubDate.valueOf();
    });
}

/** 取全部语言的文章 */
export async function getAllPosts(): Promise<Post[]> {
  const all = await getCollection('posts', visible);
  return all.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

/** 按 slug 找某语言下的译文，跨语言对照用 */
export async function findTranslation(
  slug: string,
  locale: Locale,
): Promise<Post | undefined> {
  const all = await getCollection('posts', visible);
  return all.find((p) => postSlug(p) === slug && postLocale(p) === locale);
}

/** 汇总某个语言下的全部标签及其文章数 */
export async function getTags(
  locale: Locale = DEFAULT_LOCALE,
): Promise<{ tag: string; count: number }[]> {
  const posts = await getPosts(locale);
  const map = new Map<string, number>();
  for (const p of posts) {
    for (const tag of p.data.tags) map.set(tag, (map.get(tag) ?? 0) + 1);
  }
  return [...map.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}

/** 粗略字数统计：中日韩字符按 1 计，其余按 1 计（英文按词数更准，这里统一按字符/4 估） */
export function countWords(body: string): number {
  const cjk = (body.match(/[\u4e00-\u9fff\u3400-\u4dbf]/g) ?? []).length;
  const latin = body.replace(/[\u4e00-\u9fff\u3400-\u4dbf]/g, ' ').trim();
  const words = latin ? latin.split(/\s+/).length : 0;
  return cjk + words;
}

/** 阅读时长（分钟），中英文分别取不同速度 */
export function readingMinutes(body: string, locale: Locale): number {
  const n = countWords(body);
  const perMinute = locale === 'zh' ? 400 : 220;
  return Math.max(1, Math.round(n / perMinute));
}

/** 日期格式化 */
export function formatDate(d: Date, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === 'zh' ? 'zh-CN' : 'en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'Asia/Shanghai',
  }).format(d);
}

/** ISO 8601，用于 <time datetime> 和 JSON-LD */
export function isoDate(d: Date): string {
  return d.toISOString();
}
