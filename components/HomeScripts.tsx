'use client';

import { useEffect } from 'react';

// 原站首页脚本：GSAP(CDN, 异步渐进增强) + 本地脚本按原顺序串行加载
const GSAP_URLS = [
  'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js',
];
const LOCAL_SCRIPTS = [
  '/js/main.js?v=20261119-speak',
  '/js/portfolio.js',
  '/js/hero-portrait.js',
  '/js/paper-plane.js?v=20261026-fold',
];

export default function HomeScripts() {
  useEffect(() => {
    GSAP_URLS.forEach((src) => {
      if (document.querySelector(`script[data-home-script="${src}"]`)) return;
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.dataset.homeScript = src;
      document.head.appendChild(s);
    });

    let cancelled = false;
    (async () => {
      for (const src of LOCAL_SCRIPTS) {
        if (cancelled) return;
        if (document.querySelector(`script[data-home-script="${src}"]`)) continue;
        await new Promise<void>((resolve) => {
          const s = document.createElement('script');
          s.src = src;
          s.dataset.homeScript = src;
          s.onload = () => resolve();
          s.onerror = () => resolve();
          document.body.appendChild(s);
        });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  return null;
}