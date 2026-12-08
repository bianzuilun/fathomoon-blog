import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

/**
 * 文章集合。
 * 目录约定：src/content/posts/<lang>/<slug>.md
 *   zh 为默认语言，不带前缀；en 走 /en/ 前缀。
 */
const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    /** 文章标题 */
    title: z.string(),
    /** 摘要，用于列表页、meta description、OG */
    description: z.string().max(200),
    /** 发布日期 */
    pubDate: z.coerce.date(),
    /** 最后更新日期，缺省时用 pubDate */
    updatedDate: z.coerce.date().optional(),
    /** 标签，列表页与标签聚合用 */
    tags: z.array(z.string()).default([]),
    /** 封面图（相对站点根），缺省用站点默认 OG 图 */
    cover: z.string().optional(),
    /** 封面图 alt 文本 */
    coverAlt: z.string().optional(),
    /** 草稿：构建时排除，但本地可见 */
    draft: z.boolean().default(false),
    /** 置顶 */
    pinned: z.boolean().default(false),
    /** 语言，由目录决定，这里只做校验 */
    lang: z.enum(['zh', 'en']).default('zh'),
  }),
});

export const collections = { posts };
