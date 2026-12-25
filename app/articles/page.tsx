import type { Metadata } from 'next';
import SiteNav from '@/components/SiteNav';
import Sidebar from '@/components/Sidebar';
import ArticleRow from '@/components/ArticleRow';
import { getAllArticles } from '@/lib/content';
import { getSiteConfig } from '@/lib/site-config';

import '@/app/styles/list.css';

const cfg = getSiteConfig();

export const metadata: Metadata = {
  title: '全部文章',
  description: `全部文章 — 共 ${getAllArticles().length} 篇`,
  alternates: { canonical: '/articles/' },
};

export default function ArticlesPage() {
  const articles = getAllArticles();
  return (
    <>
      <SiteNav />
      <main id="main-content">
        <div className="article-layout">
          <Sidebar />
          <div className="article-main">
            <header className="article-header">
              <h1 className="article-title">全部文章</h1>
              <p
                style={{
                  fontFamily: "ui-monospace,'SF Mono',monospace",
                  fontSize: 13,
                  color: '#7d756a',
                  marginTop: 12,
                }}
              >
                共 {articles.length} 篇
              </p>
            </header>
            <div className="category-articles">
              {articles.map((a) => (
                <ArticleRow key={a.slug} article={a} />
              ))}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}