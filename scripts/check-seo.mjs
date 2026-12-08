#!/usr/bin/env node
/**
 * 构建前 SEO 检查。
 *
 * 这个脚本存在的理由：SEO 字段靠人手写一定会退化。
 * 官网就是活例子 —— og:image 全站缺失、某篇文章 h1 是空的。
 * 与其靠 review 发现，不如让 CI 直接失败。
 *
 * 用法：node scripts/check-seo.mjs
 * 退出码 1 表示有错误，CI 会因此中止构建。
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(fileURLToPath(new URL('.', import.meta.url)), '..');
const CONTENT_DIR = join(ROOT, 'src', 'content', 'posts');

/** 递归收集 Markdown 文件 */
function walk(dir) {
  let out = [];
  let entries;
  try {
    entries = readdirSync(dir);
  } catch {
    return out;
  }
  for (const name of entries) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out = out.concat(walk(full));
    else if (/\.mdx?$/.test(name)) out.push(full);
  }
  return out;
}

/** 极简 frontmatter 解析：只取顶层标量与数组 */
function parseFrontmatter(src) {
  const m = src.match(/^---\n([\s\S]*?)\n---/);
  if (!m) return null;
  const raw = m[1];
  const fm = {};
  for (const line of raw.split('\n')) {
    const kv = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
    if (!kv) continue;
    const key = kv[1];
    let val = kv[2].trim();
    if (val === '') {
      fm[key] = '';
      continue;
    }
    // 数组：单行 [a, b] 或留空由后续行补（这里只处理单行）
    if (val.startsWith('[') && val.endsWith(']')) {
      fm[key] = val
        .slice(1, -1)
        .split(',')
        .map((s) => s.trim().replace(/^['"]|['"]$/g, ''))
        .filter(Boolean);
      continue;
    }
    fm[key] = val.replace(/^['"]|['"]$/g, '');
  }
  return { fm, body: src.slice(m[0].length) };
}

const errors = [];
const warnings = [];
const files = walk(CONTENT_DIR);

if (files.length === 0) {
  warnings.push('src/content/posts 下没有任何 Markdown 文件。');
}

for (const file of files) {
  const rel = relative(ROOT, file);
  const src = readFileSync(file, 'utf8');
  const parsed = parseFrontmatter(src);

  if (!parsed) {
    errors.push(rel + ': 缺少 frontmatter');
    continue;
  }

  const { fm, body } = parsed;

  // 必填字段
  for (const key of ['title', 'description', 'pubDate', 'lang']) {
    if (!fm[key]) errors.push(rel + ': frontmatter 缺少 ' + key);
  }

  // description 长度：太短对搜索结果无意义，太长会被截断
  if (fm.description) {
    const len = fm.description.length;
    if (len < 20) {
      errors.push(rel + ': description 太短（' + len + ' 字，至少 20）');
    } else if (len > 160) {
      warnings.push(rel + ': description 偏长（' + len + ' 字，建议不超过 160）');
    }
  }

  // h1：页面唯一的 h1 由 PostLayout 用 frontmatter.title 渲染。
  // 所以正文里**不应该**再出现 h1 —— 出现就是重复标题，
  // 这正是官网那个「空 h1」类问题的同源坑：靠人写就一定会错。
  const h1s = body.match(/^#\s+\S/gm) ?? [];
  if (h1s.length > 0) {
    errors.push(
      rel + ': 正文里出现了 ' + h1s.length + ' 个 h1（# 标题）。' +
        '页面 h1 由布局用 frontmatter.title 渲染，正文请从 ## 开始。',
    );
  }

  // 标题层级不应跳级（h2 之后直接 h4）
  const depths = [...body.matchAll(/^(#{1,6})\s+\S/gm)].map((m) => m[1].length);
  for (let i = 1; i < depths.length; i++) {
    if (depths[i] - depths[i - 1] > 1) {
      warnings.push(rel + ': 标题层级跳级（h' + depths[i - 1] + ' → h' + depths[i] + '）');
      break;
    }
  }

  // 正文长度：太短的内容对 SEO/GEO 没有价值
  const text = body
    .replace(/^```[\s\S]*?```/gm, '')
    .replace(/<[^>]+>/g, '')
    .replace(/[#>*_\-\[\]()!]/g, '')
    .trim();
  if (text.length < 300) {
    warnings.push(rel + ': 正文偏短（约 ' + text.length + ' 字符，建议 300 以上）');
  }

  // 相对图片路径检查
  const imgs = [...body.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)].map((m) => m[1]);
  for (const src2 of imgs) {
    if (src2.startsWith('http')) continue;
    if (!src2.startsWith('/') && !src2.startsWith('./') && !src2.startsWith('../')) {
      warnings.push(rel + ': 图片路径建议用绝对路径或 ./ 开头 —— ' + src2);
    }
  }
}

// 汇总
console.log('SEO 检查：扫描了 ' + files.length + ' 个文件');
if (warnings.length > 0) {
  console.log('\n警告 ' + warnings.length + ' 条：');
  for (const w of warnings) console.log('  ! ' + w);
}
if (errors.length > 0) {
  console.log('\n错误 ' + errors.length + ' 条：');
  for (const e of errors) console.log('  x ' + e);
  console.log('\n构建中止。修掉上面这些再试。');
  process.exit(1);
}
console.log('\n通过。');
