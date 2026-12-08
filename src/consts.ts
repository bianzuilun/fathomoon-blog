/** 站点级常量。改这里就能同步全站导航、页脚、SEO。 */

export const SITE = {
  /** 站点名，用于 title 后缀与 og:site_name */
  title: '渊水知月 · 博客',
  /** 英文站名 */
  titleEn: 'Fathomoon Blog',
  /** 站点描述，中英文各一条 */
  description:
    '渊水知月（Fathomoon）的技术博客：AI 应用开发、软件工程实践与踩坑记录。',
  descriptionEn:
    'Technical blog by Fathomoon: AI application development, software engineering practice and lessons learned.',
  /** 公司法定名称 */
  legalName: '厦门渊水知月信息科技有限公司',
  legalNameEn: 'Xiamen Yuanshui Zhiyue Information Technology Co., Ltd.',
  /** 主站地址 */
  mainSite: 'https://www.fathomoon.com',
  /** 联系邮箱 */
  email: 'info@fathomoon.com',
  /** 备案号，备案下来后填在这里，页脚自动显示 */
  icp: '',
  /** 公安备案号 */
  police: '',
  /** 版权起始年份 */
  since: 2026,
} as const;

/** 默认 OG 图（相对站点根） */
export const DEFAULT_OG_IMAGE = '/og-default.png';

/** 导航项 */
export const NAV = [
  { href: '/', label: '首页', labelEn: 'Home' },
  { href: '/posts/', label: '文章', labelEn: 'Posts' },
  { href: '/tags/', label: '标签', labelEn: 'Tags' },
  { href: '/about/', label: '关于', labelEn: 'About' },
] as const;

/** 主站导航（博客页眉里“回主站”用） */
export const MAIN_SITE_NAV = [
  { href: 'https://www.fathomoon.com/', label: '主站', labelEn: 'Main site' },
] as const;
