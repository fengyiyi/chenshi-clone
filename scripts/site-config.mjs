// 站点 / 站长配置加载器（构建期运行；供 scripts/sync-content.mjs 使用）
// 默认值来自 content/site.config.json，环境变量覆盖（Cloudflare Pages → Settings → Environment variables）。
// 注意：lib/site-config.ts 里有一份等价实现供 Next.js 组件使用，改 env 名时两处需同步。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export const SITE_ENV = {
  SITE_NAME: 'name',
  SITE_DESCRIPTION: 'description',
  SITE_OG_IMAGE: 'default_og_image',
  SITE_LOCALE: 'locale',
  SITE_RSS_PATH: 'rss_path',
  SITE_GITHUB: 'github',
  SITE_EMAIL: 'email',
  SITE_AUTHOR: 'author',
};

export const AUTHOR_ENV = {
  AUTHOR_NAME: 'name',
  AUTHOR_TITLE: 'title',
  AUTHOR_DEPARTMENT: 'department',
  AUTHOR_LOCATION: 'location',
  AUTHOR_BIO_SHORT: 'bio_short',
  AUTHOR_BIO_FULL: 'bio_full',
  AUTHOR_AVATAR: 'avatar',
  AUTHOR_COMPANY: 'company',
};

export function loadDefaults(root = ROOT) {
  return JSON.parse(fs.readFileSync(path.join(root, 'content/site.config.json'), 'utf8'));
}

export function loadSiteConfig(root = ROOT, env = process.env) {
  const raw = loadDefaults(root);
  const site = { ...raw.site };
  const author = { ...raw.author };
  for (const [envKey, field] of Object.entries(SITE_ENV)) {
    if (env[envKey]) site[field] = env[envKey];
  }
  for (const [envKey, field] of Object.entries(AUTHOR_ENV)) {
    if (env[envKey]) author[field] = env[envKey];
  }
  // SITE_URL 同时覆盖 canonical 域名与 base_url
  if (env.SITE_URL) {
    site.url = env.SITE_URL;
    site.base_url = env.SITE_URL;
  }
  site.author = author.name;
  return { site, author, defaults: raw };
}