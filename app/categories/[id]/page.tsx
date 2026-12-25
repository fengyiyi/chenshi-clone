import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import SiteNav from '@/components/SiteNav';
import Sidebar from '@/components/Sidebar';
import ArticleRow from '@/components/ArticleRow';
import { getAllArticles, getCategory, getCategoriesWithCount, categoryUrl } from '@/lib/content';
import { getSiteConfig } from '@/lib/site-config';

import '@/app/styles/category.css';

const cfg = getSiteConfig();

export function generateStaticParams() {
  return getCategoriesWithCount()
    .filter((c) => c.count > 0)
    .map((c) => ({ id: c.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const cat = getCategory(id);
  if (!cat) return {};
  const count = getAllArticles().filter((a) => a.category === id).length;
  return {
    title: cat.label,
    description: `${cat.label} — ${count} 篇文章`,
    alternates: { canonical: categoryUrl(id) },
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const cat = getCategory(id);
  if (!cat) notFound();
  const articles = getAllArticles().filter((a) => a.category === id);
  return (
    <>
      <SiteNav />
      <main id="main-content">
        <div className="article-layout">
          <Sidebar activeCategoryId={id} />
          <div className="article-main">
            <header className="article-header">
              <h1 className="article-title">{cat.label}</h1>
              <p
                style={{
                  fontFamily: "ui-monospace,'SF Mono',monospace",
                  fontSize: 13,
                  color: '#7d756a',
                  marginTop: 12,
                }}
              >
                共 {articles.length} 篇文章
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