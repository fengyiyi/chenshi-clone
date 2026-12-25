import fs from 'node:fs';
import path from 'node:path';
import type { Metadata } from 'next';
import { getSiteConfig, applyConfigOverrides } from '@/lib/site-config';
import AboutScripts from '@/components/AboutScripts';

import '@/app/styles/about.css';

export const metadata: Metadata = {
  title: '关于',
  description: '关于陈石 — 商事律师 × AI Builder',
  alternates: { canonical: '/about.html' },
};

export default function AboutPage() {
  const cfg = getSiteConfig();
  let html = fs.readFileSync(path.join(process.cwd(), 'content/about/about-body.html'), 'utf8');
  html = applyConfigOverrides(html, cfg);

  const personLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: cfg.author.name,
    jobTitle: cfg.author.title,
    description: cfg.author.bio_short,
    url: cfg.site.url + '/about.html',
    image: cfg.site.url + (cfg.author.avatar || cfg.site.default_og_image),
    email: cfg.site.email,
    sameAs: [cfg.site.github, cfg.author.ai_school?.url].filter(Boolean),
  };

  return (
    <>
      {/* 关于页为原站快照 HTML（初始内容），交互由 AboutScripts 驱动 */}
      <div id="about-root" dangerouslySetInnerHTML={{ __html: html }} />
      <AboutScripts />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd) }}
      />
    </>
  );
}