'use client';

import { useEffect } from 'react';

/** 折叠屏「桌面模式」能力探测（原站每个页面底部都加载的 foldbook-entry.js） */
export default function FoldbookEntry() {
  useEffect(() => {
    if (document.getElementById('foldbook-entry-script')) return;
    const s = document.createElement('script');
    s.id = 'foldbook-entry-script';
    s.src = '/js/foldbook-entry.js?v=20261029-nav';
    s.defer = true;
    document.body.appendChild(s);
  }, []);
  return null;
}