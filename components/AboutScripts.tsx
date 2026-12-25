'use client';

import { useEffect } from 'react';

/** 关于页的两段内联脚本（语言切换 + 膜动画）已合并存于 /js/about-page.js */
export default function AboutScripts() {
  useEffect(() => {
    if (document.querySelector('script[data-about-script]')) return;
    const s = document.createElement('script');
    s.src = '/js/about-page.js';
    s.dataset.aboutScript = '1';
    document.body.appendChild(s);
  }, []);
  return null;
}