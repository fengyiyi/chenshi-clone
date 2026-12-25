import { getCategoriesWithCount, getAllArticles, articleUrl, categoryUrl } from '@/lib/content';

interface SidebarProps {
  activeCategoryId?: string;
  activeSlug?: string;
}

export default function Sidebar({ activeCategoryId, activeSlug }: SidebarProps) {
  const total = getAllArticles().length;
  const cats = getCategoriesWithCount().filter((c) => c.count > 0);
  const sidebarArticles = activeCategoryId
    ? getAllArticles()
        .filter((a) => a.category === activeCategoryId)
        .slice(0, 20)
    : [];
  const activeLabel = cats.find((c) => c.id === activeCategoryId)?.label;

  return (
    <aside className="article-sidebar" aria-label="导航">
      <div className="sidebar-sticky">
        <a href="/" className="sidebar-back">
          &larr; 首页
        </a>

        <h3 className="sidebar-title">分类</h3>
        <nav className="sidebar-nav">
          <a href="/articles/" className="sidebar-link">
            全部（{total}）
          </a>
          {cats.map((c) => (
            <a
              key={c.id}
              href={categoryUrl(c.id)}
              className={'sidebar-link' + (c.id === activeCategoryId ? ' is-active' : '')}
            >
              {c.label}（{c.count}）
            </a>
          ))}
        </nav>

        {sidebarArticles.length > 0 && (
          <>
            <h3 className="sidebar-title" style={{ marginTop: 24 }}>
              {activeLabel}
            </h3>
            <nav className="sidebar-nav">
              {sidebarArticles.map((a) => (
                <a
                  key={a.slug}
                  href={articleUrl(a.slug)}
                  className={'sidebar-link' + (a.slug === activeSlug ? ' is-active' : '')}
                >
                  {a.title}
                </a>
              ))}
            </nav>
          </>
        )}
      </div>
    </aside>
  );
}