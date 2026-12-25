import type { Metadata, Viewport } from 'next';
import { getSiteConfig } from '@/lib/site-config';
import FoldbookEntry from '@/components/FoldbookEntry';

const cfg = getSiteConfig();

export const metadata: Metadata = {
  metadataBase: new URL(cfg.site.url),
  title: { default: cfg.site.name, template: `%s — ${cfg.site.name}` },
  description: cfg.site.description,
  authors: [{ name: cfg.author.name, url: cfg.site.url }],
  alternates: { types: { 'application/atom+xml': cfg.site.rss_path } },
  icons: {
    icon: [{ url: '/assets/favicon.ico', sizes: '32x32', type: 'image/x-icon' }],
    apple: '/assets/apple-touch-icon.png',
  },
  openGraph: {
    type: 'website',
    siteName: cfg.site.name,
    locale: cfg.site.locale,
    title: cfg.site.name,
    description: cfg.site.description,
    images: [cfg.site.default_og_image],
  },
  twitter: {
    card: 'summary_large_image',
    title: cfg.site.name,
    description: cfg.site.description,
    images: [cfg.site.default_og_image],
  },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" data-lang="zh" suppressHydrationWarning>
      <body>
        {children}
        <FoldbookEntry />
      </body>
    </html>
  );
}