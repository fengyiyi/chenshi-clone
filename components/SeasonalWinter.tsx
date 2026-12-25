'use client';

import { useEffect } from 'react';

/** 冬季互动雪景：仅 2026-12-23 ~ 2027-03-01 之间挂载（与原站一致） */
export default function SeasonalWinter() {
  useEffect(() => {
    const end = Date.parse('2027-03-01T00:00:00+08:00');
    if (Date.now() >= Date.parse('2026-12-23T00:00:00+08:00') && Date.now() < end) {
      const s = document.createElement('script');
      s.type = 'module';
      s.textContent = `import('/seasonal/winter-2026/winter.js').then(m => m.mount(${end})).catch(console.warn);`;
      document.body.appendChild(s);
    }
  }, []);
  return null;
}