// 内容层：读取 content/articles/*.md 与 content/categories.json（构建期/服务端）
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';

export interface ArticleMeta {
  slug: string;
  title: string;
  date: string; // YYYY-MM-DD
  dateStr: string; // 2026年10月21日
  category: string; // category id
  excerpt: string;
  readTime: number;
  cover?: string; // 同目录文件名（cover.png）或绝对路径 / URL
  charCount: number;
}

export interface ArticleFull extends ArticleMeta {
  content: string; // Markdown 正文
}

export interface Category {
  id: string;
  label: string;
}

const CONTENT_DIR = () => path.join(process.cwd(), 'content');

export function formatDateStr(date: string): string {
  const m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(date);
  if (!m) return date;
  return `${m[1]}年${Number(m[2])}月${Number(m[3])}日`;
}

export function countChars(md: string): number {
  return md
    .replace(/```[\s\S]*?```/g, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/[#>*_`\-\[\]()!|]/g, '')
    .replace(/\s/g, '').length;
}

let articlesCache: ArticleFull[] | null = null;

export function getAllArticles(): ArticleFull[] {
  if (articlesCache) return articlesCache;
  const dir = path.join(CONTENT_DIR(), 'articles');
  if (!fs.existsSync(dir)) return (articlesCache = []);
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.md'));
  const list: ArticleFull[] = [];
  for (const file of files) {
    const raw = fs.readFileSync(path.join(dir, file), 'utf8');
    const { data, content } = matter(raw);
    const slug = file.replace(/\.md$/, '');
    const charCount = countChars(content);
    const readTime =
      typeof data.readTime === 'number' && data.readTime > 0
        ? data.readTime
        : Math.max(1, Math.ceil(charCount / 400));
    list.push({
      slug,
      title: String(data.title || slug),
      date: String(data.date || '').slice(0, 10),
      dateStr: formatDateStr(String(data.date || '').slice(0, 10)),
      category: String(data.category || 'uncategorized'),
      excerpt: String(data.excerpt || ''),
      readTime,
      cover: data.cover ? String(data.cover) : undefined,
      charCount,
      content,
    });
  }
  // 按日期倒序（与 data/articles.json 原站顺序一致）；同日期保持文件名顺序
  list.sort((a, b) => (a.date === b.date ? a.slug.localeCompare(b.slug) : a.date < b.date ? 1 : -1));
  articlesCache = list;
  return list;
}

export function getCategories(): Category[] {
  return JSON.parse(fs.readFileSync(path.join(CONTENT_DIR(), 'categories.json'), 'utf8'));
}

export function getCategoriesWithCount(): (Category & { count: number })[] {
  const cats = getCategories();
  const all = getAllArticles();
  return cats.map((c) => ({ ...c, count: all.filter((a) => a.category === c.id).length }));
}

export function getCategory(id: string): Category | undefined {
  return getCategories().find((c) => c.id === id);
}

export function categoryLabel(id: string): string {
  return getCategory(id)?.label || '未分类';
}

export function getArticle(slug: string): ArticleFull | undefined {
  return getAllArticles().find((a) => a.slug === slug);
}

/** 文章封面 URL：cover 字段是相对文件名（cover.png）时拼成 /articles/{slug}/cover.png；也支持绝对路径/URL */
export function coverUrl(article: { slug: string; cover?: string }): string | undefined {
  if (!article.cover) return undefined;
  if (/^(https?:)?\//.test(article.cover)) return article.cover;
  return `/articles/${encodeURIComponent(article.slug)}/${article.cover}`;
}

/** 文章站内 URL（中文 slug 保留原样，浏览器/Next 导出都能处理） */
export function articleUrl(slug: string): string {
  return `/articles/${slug}/`;
}

export function categoryUrl(id: string): string {
  return `/categories/${id}/`;
}