// Markdown → HTML 渲染（构建期）
// 约定：正文里的 ```svg 代码块会还原为 <figure class="article-svg"> 内联 SVG（与原站一致）。
import { marked } from 'marked';

export interface TocItem {
  level: number;
  text: string;
  id: string;
}

export interface RenderedArticle {
  html: string;
  toc: TocItem[];
}

const SVG_FENCE = /```svg\r?\n([\s\S]*?)```/g;

function slugifyHeading(text: string): string {
  // 与原站 id 风格一致：去掉标点、空白，保留中英文与数字
  return text.replace(/[^\p{L}\p{N}]/gu, '') || 'section';
}

export function renderMarkdown(md: string): RenderedArticle {
  const svgs: string[] = [];
  let src = md.replace(SVG_FENCE, (_m, svg: string) => {
    svgs.push(String(svg).trim());
    return `\n\n[[SVG_BLOCK_${svgs.length - 1}]]\n\n`;
  });

  let html = marked.parse(src, { gfm: true, breaks: false, async: false }) as string;

  // 还原 SVG 图块
  html = html.replace(/<p>\s*\[\[SVG_BLOCK_(\d+)\]\]\s*<\/p>/g, (_m, i: string) =>
    `<figure class="article-svg">${svgs[Number(i)]}</figure>`
  );
  html = html.replace(/\[\[SVG_BLOCK_(\d+)\]\]/g, (_m, i: string) =>
    `<figure class="article-svg">${svgs[Number(i)]}</figure>`
  );

  // 代码块：对齐原站 <pre class="code-block"><code class="language-xxx">
  html = html.replace(/<pre><code/g, '<pre class="code-block"><code');

  // 给 h2/h3/h4 添加 id，并收集 h2/h3 目录
  const toc: TocItem[] = [];
  const used = new Map<string, number>();
  html = html.replace(/<h([234])>([\s\S]*?)<\/h\1>/g, (_m, lvl: string, inner: string) => {
    const text = inner.replace(/<[^>]+>/g, '').trim();
    let id = slugifyHeading(text);
    const n = used.get(id) || 0;
    used.set(id, n + 1);
    if (n > 0) id = `${id}-${n + 1}`;
    if (lvl === '2' || lvl === '3') toc.push({ level: Number(lvl), text, id });
    return `<h${lvl} id="${id}">${inner}</h${lvl}>`;
  });

  return { html, toc };
}