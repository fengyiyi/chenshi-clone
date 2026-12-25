// 构建前同步：把 content/articles/*.md 编译成运行期数据与 SEO 文件
// 产出：public/data/articles.json（首页 Writing / 桌面版共用）、public/data/site.json、
//       public/atom.xml、public/sitemap.xml、public/llms.txt、public/robots.txt
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';
import { loadSiteConfig } from './site-config.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cfg = loadSiteConfig(ROOT, process.env);
const { site, author } = cfg;

const P = (p) => path.join(ROOT, p);
const abs = (p) => site.url.replace(/\/$/, '') + (p.startsWith('/') ? p : '/' + p);
const esc = (s = '') =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const dateStr = (date) => {
  const m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(date || '');
  return m ? `${m[1]}年${Number(m[2])}月${Number(m[3])}日` : date || '';
};
const countChars = (md) =>
  md
    .replace(/```[\s\S]*?```/g, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/[#>*_`\-\[\]()!|]/g, '')
    .replace(/\s/g, '').length;

// ---------- 1. 读取文章 ----------
const categories = JSON.parse(fs.readFileSync(P('content/categories.json'), 'utf8'));
const labelOf = (id) => categories.find((c) => c.id === id)?.label || '未分类';
const dir = P('content/articles');
const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.md')) : [];
const articles = files
  .map((file) => {
    const raw = fs.readFileSync(path.join(dir, file), 'utf8');
    const { data, content } = matter(raw);
    const slug = file.replace(/\.md$/, '');
    const charCount = countChars(content);
    const readTime =
      typeof data.readTime === 'number' && data.readTime > 0
        ? data.readTime
        : Math.max(1, Math.ceil(charCount / 400));
    let coverFile = '';
    if (data.cover) {
      const c = String(data.cover);
      coverFile = /^(https?:)?\//.test(c) ? c : c;
    }
    return {
      id: slug,
      title: String(data.title || slug),
      date: String(data.date || '').slice(0, 10),
      date_str: dateStr(String(data.date || '').slice(0, 10)),
      category_id: String(data.category || 'uncategorized'),
      category_label: labelOf(String(data.category || 'uncategorized')),
      char_count: charCount,
      read_time: readTime,
      excerpt: String(data.excerpt || ''),
      has_cover: Boolean(data.cover),
      cover_file: coverFile,
      slug,
    };
  })
  .sort((a, b) => (a.date === b.date ? a.slug.localeCompare(b.slug) : a.date < b.date ? 1 : -1));

fs.mkdirSync(P('public/data'), { recursive: true });
fs.writeFileSync(
  P('public/data/articles.json'),
  JSON.stringify({ updated: new Date().toISOString().slice(0, 10), total: articles.length, articles }, null, 2) + '\n',
  'utf8'
);

// ---------- 2. site.json（首页 main.js 与桌面版共用；schema 对齐原站） ----------
const catStats = categories
  .map((c) => ({ id: c.id, label: c.label, count: articles.filter((a) => a.category_id === c.id).length }))
  .filter((c) => c.count > 0);
const siteJson = {
  site: {
    name: site.name,
    description: site.description,
    url: site.url,
    base_url: site.base_url,
    default_og_image: site.default_og_image,
    locale: site.locale,
    rss_path: site.rss_path,
    author: author.name,
    github: site.github,
    email: site.email,
  },
  author,
  stats: {
    total_articles: articles.length,
    total_chars: articles.reduce((s, a) => s + a.char_count, 0),
    honor_count: Array.isArray(author.honors) ? author.honors.length : 0,
    categories: catStats,
    updated: new Date().toISOString(),
  },
};
fs.writeFileSync(P('public/data/site.json'), JSON.stringify(siteJson, null, 2) + '\n', 'utf8');

// ---------- 3. atom.xml ----------
const FEED_MAX = 50;
const feedUpdated = articles[0] ? `${articles[0].date}T09:00:00+08:00` : new Date().toISOString();
const entries = articles
  .slice(0, FEED_MAX)
  .map((a) => {
    const url = abs('/articles/' + encodeURIComponent(a.slug) + '/');
    return `  <entry>
    <title>${esc(a.title)}</title>
    <link href="${esc(url)}"/>
    <id>${esc(url)}</id>
    <updated>${a.date}T09:00:00+08:00</updated>
    <summary>${esc(a.excerpt)}</summary>
  </entry>`;
  })
  .join('\n');
const feed = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>${esc(site.name)}</title>
  <subtitle>${esc(site.description)}</subtitle>
  <link href="${esc(abs('/'))}" rel="alternate"/>
  <link href="${esc(abs(site.rss_path || '/atom.xml'))}" rel="self"/>
  <id>${esc(abs('/'))}</id>
  <updated>${feedUpdated}</updated>
  <author><name>${esc(author.name)}</name></author>
${entries}
</feed>
`;
fs.writeFileSync(P('public/atom.xml'), feed, 'utf8');

// ---------- 4. sitemap.xml ----------
const urls = [];
const push = (loc, lastmod) => urls.push(`  <url><loc>${esc(abs(loc))}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`);
push('/', articles[0]?.date);
push('/articles/', articles[0]?.date);
push('/about.html', articles[0]?.date);
push('/desktop/', articles[0]?.date);
for (const c of catStats) push('/categories/' + c.id + '/', articles[0]?.date);
for (const a of articles) push('/articles/' + encodeURIComponent(a.slug) + '/', a.date);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`;
fs.writeFileSync(P('public/sitemap.xml'), sitemap, 'utf8');

// ---------- 5. llms.txt（GEO：给 AI 爬虫的站点索引） ----------
const llms = [
  `# ${site.name}`,
  '',
  `> ${site.description}`,
  '',
  `作者：${author.name}（${author.title}）`,
  `站点：${site.url}`,
  '',
  '## 文章列表',
  '',
  ...articles.slice(0, 200).map((a) => `- [${a.title}](${abs('/articles/' + encodeURIComponent(a.slug) + '/')}) — ${a.date_str} · ${a.category_label}`),
  '',
].join('\n');
fs.writeFileSync(P('public/llms.txt'), llms, 'utf8');

// ---------- 6. robots.txt ----------
fs.writeFileSync(
  P('public/robots.txt'),
  `User-agent: *\nAllow: /\n\nSitemap: ${abs('/sitemap.xml')}\n`,
  'utf8'
);

console.log(`[sync] articles=${articles.length} categories=${catStats.map((c) => c.label + ':' + c.count).join(' ')}`);
console.log(`[sync] site.url=${site.url} author=${author.name}`);