import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '页面不存在',
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 16,
        background: '#F3EDE3',
        color: '#1A1714',
        fontFamily: "'Inter','Noto Sans SC','PingFang SC','Microsoft YaHei',system-ui,sans-serif",
        padding: 24,
        textAlign: 'center',
      }}
    >
      <p
        style={{
          fontFamily: "ui-monospace,'SF Mono',monospace",
          fontSize: 12,
          letterSpacing: '.12em',
          color: '#C0392B',
        }}
      >
        404
      </p>
      <h1 style={{ fontSize: 32, fontWeight: 600, margin: 0 }}>这一页走丢了</h1>
      <p style={{ color: '#7d756a', fontSize: 15, margin: 0 }}>
        页面可能已被移动或删除。可以回到首页，或去文章列表继续阅读。
      </p>
      <div style={{ display: 'flex', gap: 20, marginTop: 8 }}>
        <a href="/" style={{ color: '#C0392B', fontWeight: 600 }}>
          ← 回到首页
        </a>
        <a href="/articles/" style={{ color: '#C0392B', fontWeight: 600 }}>
          全部文章 →
        </a>
      </div>
    </main>
  );
}