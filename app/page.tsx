import fs from 'node:fs';
import path from 'node:path';
import type { Metadata } from 'next';
import { getSiteConfig, applyConfigOverrides } from '@/lib/site-config';
import HomeScripts from '@/components/HomeScripts';
import SeasonalWinter from '@/components/SeasonalWinter';

// 原站首页样式（按原顺序加载）
import '@/app/styles/home/variables.css';
import '@/app/styles/home/base.css';
import '@/app/styles/home/home.css';
import '@/app/styles/home/portfolio.css';
import '@/app/styles/home/hero-responsive.css';

export const metadata: Metadata = {
  alternates: { canonical: '/' },
};

export default function HomePage() {
  const cfg = getSiteConfig();
  let html = fs.readFileSync(path.join(process.cwd(), 'content/home/home-body.html'), 'utf8');
  // 站长设置（env）覆盖：仅在值与默认不同时替换
  html = applyConfigOverrides(html, cfg);
  // 相对链接对齐 Next 的 trailingSlash 路由
  html = html.replace(/href="about\.html"/g, 'href="/about.html/"');
  html = html.replace(/href="articles\/"/g, 'href="/articles/"');

  return (
    <>
      {/* 首页为原站快照 HTML（初始内容），交互由原站 JS 驱动；后续可逐步组件化 */}
      <div id="home-root" dangerouslySetInnerHTML={{ __html: html }} />
      <HomeScripts />
      <SeasonalWinter />
    </>
  );
}