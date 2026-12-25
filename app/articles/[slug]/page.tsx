import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import SiteNav from '@/components/SiteNav';
import Sidebar from '@/components/Sidebar';
import ArticleEnhance from '@/components/ArticleEnhance';
import {
  getAllArticles,
  getArticle,
  getCategory,
  categoryLabel,
  articleUrl,
  categoryUrl,
  coverUrl,
} from '@/lib/content';
import { renderMarkdown } from '@/lib/markdown';
import { getSiteConfig, absoluteUrl } from '@/lib/site-config';

import '@/app/styles/article.css';

const cfg = getSiteConfig();

export function generateStaticParams() {
  return getAllArticles().map((a) => ({ slug: a.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug: rawSlug } = await params;
  const slug = decodeURIComponent(rawSlug);
  const article = getArticle(slug);
  if (!article) return {};
  const cover = coverUrl(article) || cfg.site.default_og_image;
  return {
    title: article.title,
    description: article.excerpt,
    alternates: { canonical: articleUrl(article.slug) },
    openGraph: {
      type: 'article',
      siteName: cfg.site.name,
      locale: cfg.site.locale,
      title: article.title,
      description: article.excerpt,
      url: articleUrl(article.slug),
      publishedTime: article.date,
      authors: [cfg.author.name],
      section: categoryLabel(article.category),
      images: [cover],
    },
    twitter: {
      card: 'summary_large_image',
      title: article.title,
      description: article.excerpt,
      images: [cover],
    },
  };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug: rawSlug } = await params;
  const slug = decodeURIComponent(rawSlug);
  const article = getArticle(slug);
  if (!article) notFound();

  const all = getAllArticles();
  const idx = all.findIndex((a) => a.slug === slug);
  const prev = idx > 0 ? all[idx - 1] : undefined; // 更新的一篇
  const next = idx >= 0 && idx < all.length - 1 ? all[idx + 1] : undefined; // 更早的一篇

  const related = all.filter((a) => a.category === article.category && a.slug !== slug).slice(0, 3);
  const cat = getCategory(article.category);
  const label = cat?.label || '未分类';
  const { html, toc } = renderMarkdown(article.content);
  const cover = coverUrl(article);
  const url = absoluteUrl(cfg, articleUrl(slug));

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        '@id': url + '#article',
        headline: article.title,
        name: article.title,
        url,
        mainEntityOfPage: { '@type': 'WebPage', '@id': url },
        datePublished: article.date,
        dateModified: article.date,
        description: article.excerpt,
        image: {
          '@type': 'ImageObject',
          url: absoluteUrl(cfg, cover || cfg.site.default_og_image),
          width: 1400,
          height: 595,
        },
        inLanguage: 'zh-CN',
        author: { '@id': absoluteUrl(cfg, '/#person') },
        publisher: { '@id': absoluteUrl(cfg, '/#person') },
        articleSection: label,
        timeRequired: `PT${article.readTime}M`,
      },
      {
        '@type': 'Person',
        '@id': absoluteUrl(cfg, '/#person'),
        name: cfg.author.name,
        url: absoluteUrl(cfg, '/about.html'),
        image: absoluteUrl(cfg, cfg.author.avatar || cfg.site.default_og_image),
        description: cfg.author.bio_short,
      },
      {
        '@type': 'BreadcrumbList',
        '@id': absoluteUrl(cfg, '/#breadcrumb'),
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: '首页', item: absoluteUrl(cfg, '/') },
          { '@type': 'ListItem', position: 2, name: label, item: absoluteUrl(cfg, categoryUrl(article.category)) },
          { '@type': 'ListItem', position: 3, name: article.title, item: url },
        ],
      },
    ],
  };

  return (
    <>
      <div className="progress-bar" aria-hidden="true">
        <div className="progress-bar-fill"></div>
      </div>

      <SiteNav />

      <main id="main-content">
        <div className="article-layout">
          <Sidebar activeCategoryId={article.category} activeSlug={article.slug} />

          <article className="article-main">
            <header className="article-header">
              <div className="article-meta-top">
                <span className="article-category">{label}</span>
                <span className="dotsep"></span>
                <time dateTime={article.date}>{article.dateStr}</time>
                <span className="dotsep"></span>
                <span>{article.readTime} 分钟阅读</span>
              </div>
              <h1 className="article-title">{article.title}</h1>
            </header>

            {toc.length > 0 && (
              <details className="toc-mobile">
                <summary>本文目录</summary>
                {toc.map((t) => (
                  <a key={t.id} href={`#${t.id}`} className={`toc-link toc-l${t.level}`}>
                    {t.text}
                  </a>
                ))}
              </details>
            )}

            {cover && (
              <figure className="article-cover">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={cover} alt={`${article.title}封面图`} loading="lazy" />
              </figure>
            )}

            <div className="article-body" dangerouslySetInnerHTML={{ __html: html }} />

            <nav className="article-prevnext" aria-label="上一篇/下一篇">
              {prev && (
                <a className="prevnext-link prev" href={articleUrl(prev.slug)}>
                  <span className="prevnext-label">&larr; 上一篇</span>
                  <span className="prevnext-title">{prev.title}</span>
                </a>
              )}
              {next && (
                <a className="prevnext-link next" href={articleUrl(next.slug)}>
                  <span className="prevnext-label">下一篇 &rarr;</span>
                  <span className="prevnext-title">{next.title}</span>
                </a>
              )}
            </nav>

            {related.length > 0 && (
              <div className="related-mobile">
                <h3 className="related-title">同类文章</h3>
                {related.map((r) => (
                  <a key={r.slug} className="related-link" href={articleUrl(r.slug)}>
                    {r.title}
                  </a>
                ))}
              </div>
            )}

            <footer className="article-footer">
              <div className="article-bio-card">
                <p className="article-bio-name">
                  <a href="/about.html/" rel="author">
                    {cfg.author.name}
                  </a>
                  <span>{cfg.author.title}</span>
                </p>
                <p>{cfg.author.bio_short}</p>
                <div className="article-bio-links">
                  {cfg.author.ai_school?.url && (
                    <>
                      <a href={cfg.author.ai_school.url} target="_blank" rel="noopener">
                        {cfg.author.ai_school.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}
                      </a>
                      <span>·</span>
                    </>
                  )}
                  {cfg.site.github && (
                    <a href={cfg.site.github} target="_blank" rel="noopener">
                      GitHub
                    </a>
                  )}
                </div>
              </div>
            </footer>
          </article>

          {toc.length > 0 && (
            <nav className="article-toc" aria-label="目录">
              <div className="toc-sticky">
                <h3 className="toc-title">目录</h3>
                {toc.map((t) => (
                  <a
                    key={t.id}
                    href={`#${t.id}`}
                    className={`toc-link toc-l${t.level}`}
                    data-target={t.id}
                  >
                    {t.text}
                  </a>
                ))}
              </div>
            </nav>
          )}
        </div>
      </main>

      <ArticleEnhance />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </>
  );
}