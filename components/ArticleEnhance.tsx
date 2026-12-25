'use client';

import { useEffect } from 'react';

/**
 * 文章页交互增强（等价于原站文章页底部的三段内联脚本）：
 * 1) 顶部阅读进度条  2) TOC scrollspy 高亮  3) 代码块复制按钮
 */
export default function ArticleEnhance() {
  useEffect(() => {
    // ── 1. Progress bar ──
    const bar = document.querySelector<HTMLElement>('.progress-bar-fill');
    const onScroll = () => {
      if (!bar) return;
      const t = document.documentElement.scrollTop;
      const h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (h > 0 ? Math.min((t / h) * 100, 100) : 0) + '%';
    };
    if (bar) {
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }

    // ── 2. TOC scrollspy ──
    let observer: IntersectionObserver | undefined;
    const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('.article-toc .toc-link'));
    const headings = Array.from(
      document.querySelectorAll<HTMLElement>('.article-body h2[id],.article-body h3[id]')
    );
    if (links.length && headings.length && 'IntersectionObserver' in window) {
      const map = new Map<string, HTMLAnchorElement>();
      links.forEach((l) => {
        const target = l.getAttribute('data-target');
        if (target) map.set(target, l);
      });
      const visible: Record<string, boolean> = {};
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            visible[(e.target as HTMLElement).id] = e.isIntersecting;
          });
          let current: string | null = null;
          for (const h of headings) {
            if (visible[h.id]) {
              current = h.id;
              break;
            }
          }
          if (!current) {
            for (let j = headings.length - 1; j >= 0; j--) {
              if (headings[j].getBoundingClientRect().top < 100) {
                current = headings[j].id;
                break;
              }
            }
          }
          links.forEach((l) => l.classList.remove('is-active'));
          if (current && map.has(current)) map.get(current)!.classList.add('is-active');
        },
        { rootMargin: '-80px 0px -70% 0px', threshold: 0 }
      );
      headings.forEach((h) => observer!.observe(h));
    }

    // ── 3. Code copy buttons ──
    const copyText = (text: string, done: () => void) => {
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done, done);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand('copy');
        } catch {
          /* noop */
        }
        document.body.removeChild(ta);
        done();
      }
    };
    const preList = Array.from(document.querySelectorAll<HTMLPreElement>('pre.code-block'));
    preList.forEach((pre) => {
      if (pre.querySelector('.code-copy')) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'code-copy';
      btn.textContent = '复制';
      btn.addEventListener('click', () => {
        const code = pre.querySelector('code');
        copyText(code ? code.innerText : pre.innerText, () => {
          btn.textContent = '已复制';
          btn.classList.add('is-done');
          setTimeout(() => {
            btn.textContent = '复制';
            btn.classList.remove('is-done');
          }, 1500);
        });
      });
      pre.appendChild(btn);
    });

    return () => {
      if (bar) window.removeEventListener('scroll', onScroll);
      observer?.disconnect();
    };
  }, []);

  return null;
}