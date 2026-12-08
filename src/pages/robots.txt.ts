/**
 * robots.txt。
 * 明确放行搜索引擎与 AI 爬虫 —— 这是 GEO 的前提：被拦住就等于不存在。
 */
import type { APIContext } from 'astro';

export function GET(context: APIContext) {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const site = context.site ?? new URL('https://blog.fathomoon.com');
  const sitemap = new URL(base + '/sitemap-index.xml', site).href;

  const body = [
    '# 搜索引擎',
    'User-agent: Googlebot',
    'Allow: /',
    '',
    'User-agent: Bingbot',
    'Allow: /',
    '',
    'User-agent: Baiduspider',
    'Allow: /',
    '',
    'User-agent: Bytespider',
    'Allow: /',
    '',
    'User-agent: Sogou web spider',
    'Allow: /',
    '',
    'User-agent: 360Spider',
    'Allow: /',
    '',
    '# AI 检索与训练爬虫 —— 放行以获得 AI 引用（GEO）',
    'User-agent: GPTBot',
    'Allow: /',
    '',
    'User-agent: OAI-SearchBot',
    'Allow: /',
    '',
    'User-agent: ChatGPT-User',
    'Allow: /',
    '',
    'User-agent: ClaudeBot',
    'Allow: /',
    '',
    'User-agent: Claude-SearchBot',
    'Allow: /',
    '',
    'User-agent: PerplexityBot',
    'Allow: /',
    '',
    'User-agent: Google-Extended',
    'Allow: /',
    '',
    'User-agent: Applebot-Extended',
    'Allow: /',
    '',
    '# 兜底',
    'User-agent: *',
    'Allow: /',
    '',
    'Sitemap: ' + sitemap,
    '',
  ].join('\n');

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
