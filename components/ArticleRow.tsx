import { articleUrl, categoryLabel, type ArticleMeta } from '@/lib/content';

export default function ArticleRow({ article }: { article: ArticleMeta }) {
  return (
    <a href={articleUrl(article.slug)} className="article-row">
      <div className="article-row__body">
        <h3 className="article-row__title">{article.title}</h3>
        <div className="article-row__meta">
          <span className="article-row__tag">{categoryLabel(article.category)}</span>
          <span className="dotsep"></span>
          <span className="article-row__date">{article.dateStr}</span>
          <span className="dotsep"></span>
          <span>{article.readTime} 分钟阅读</span>
        </div>
      </div>
      <span className="article-row__arr">&rarr;</span>
    </a>
  );
}