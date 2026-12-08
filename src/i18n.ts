import type { CollectionEntry } from 'astro:content';

/** 支持的语言 */
export const LOCALES = ['zh', 'en'] as const;
export type Locale = (typeof LOCALES)[number];

/** 默认语言 */
export const DEFAULT_LOCALE: Locale = 'zh';

/** hreflang 属性值 */
export const HREFLANG: Record<Locale, string> = {
  zh: 'zh-CN',
  en: 'en',
};

/** 判断是否为受支持语言 */
export function isLocale(v: string | undefined): v is Locale {
  return !!v && (LOCALES as readonly string[]).includes(v);
}

/**
 * 由当前 URL 路径取出语言。
 * /en/posts/x  -> 'en'
 * /posts/x     -> 'zh'
 */
export function localeFromUrl(url: URL): Locale {
  const seg = url.pathname.split('/').filter(Boolean)[0];
  return isLocale(seg) ? seg : DEFAULT_LOCALE;
}

/** 给路径加上语言前缀（默认语言不加） */
export function localePath(locale: Locale, path: string): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  if (locale === DEFAULT_LOCALE) return clean;
  if (clean === '/') return `/${locale}/`;
  return `/${locale}${clean}`;
}

/** 去掉语言前缀，得到语言无关的路径 */
export function stripLocale(pathname: string): string {
  const segs = pathname.split('/').filter(Boolean);
  if (isLocale(segs[0])) segs.shift();
  return '/' + segs.join('/') + (pathname.endsWith('/') && segs.length ? '/' : '');
}

/** 界面文案 */
export const UI = {
  zh: {
    posts: '文章',
    tags: '标签',
    about: '关于',
    readMore: '阅读全文',
    publishedOn: '发布于',
    updatedOn: '更新于',
    readingTime: '阅读约',
    minutes: '分钟',
    allPosts: '全部文章',
    noPosts: '这里还没有文章。',
    backToBlog: '回到博客首页',
    prevPost: '上一篇',
    nextPost: '下一篇',
    toc: '目录',
    switchLang: 'EN',
    home: '首页',
    rss: 'RSS 订阅',
    words: '字',
    search: '搜索',
    searchPlaceholder: '搜索文章…',
    searchResults: '条结果',
    noResults: '没有找到匹配的文章',
    searchHint: '输入关键词，按回车搜索',
  },
  en: {
    posts: 'Posts',
    tags: 'Tags',
    about: 'About',
    readMore: 'Read more',
    publishedOn: 'Published',
    updatedOn: 'Updated',
    readingTime: 'About',
    minutes: 'min read',
    allPosts: 'All posts',
    noPosts: 'No posts here yet.',
    backToBlog: 'Back to blog home',
    prevPost: 'Previous',
    nextPost: 'Next',
    toc: 'Contents',
    switchLang: '中文',
    home: 'Home',
    rss: 'RSS feed',
    words: 'words',
    search: 'Search',
    searchPlaceholder: 'Search posts…',
    searchResults: 'results',
    noResults: 'No matching posts found',
    searchHint: 'Type keywords and press Enter',
  },
} as const;

/** 取某个语言的全部文案 */
export function t(locale: Locale) {
  return UI[locale];
}

/**
 * 把文章按语言分组。
 * 约定：src/content/posts/zh/xxx.md 与 src/content/posts/en/xxx.md
 * 用同名文件互为译文；slug 即文件名。
 */
export function postSlug(entry: CollectionEntry<'posts'>): string {
  const id = entry.id.replace(/\.(md|mdx)$/, '');
  const parts = id.split('/');
  return parts[parts.length - 1];
}

export function postLocale(entry: CollectionEntry<'posts'>): Locale {
  const parts = entry.id.split('/');
  return isLocale(parts[0]) ? parts[0] : DEFAULT_LOCALE;
}
