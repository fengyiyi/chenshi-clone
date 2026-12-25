// 站点 / 站长配置（Next.js 组件用；构建期读取 env）
// 默认值：content/site.config.json；覆盖：Cloudflare Pages 环境变量（build 时生效）。
// 与 scripts/site-config.mjs 的 env 映射保持同步。
import fs from 'node:fs';
import path from 'node:path';

export interface SiteConfig {
  site: {
    name: string;
    description: string;
    url: string;
    base_url: string;
    default_og_image: string;
    locale: string;
    rss_path: string;
    author: string;
    github: string;
    email: string;
  };
  author: {
    name: string;
    title: string;
    department: string;
    location: string;
    avatar: string;
    company: string;
    bio_short: string;
    bio_full: string;
    ai_school: { name: string; url: string; description?: string };
    [key: string]: unknown;
  };
  defaults: { site: Record<string, string>; author: Record<string, any> };
}

const SITE_ENV: Record<string, string> = {
  SITE_NAME: 'name',
  SITE_DESCRIPTION: 'description',
  SITE_OG_IMAGE: 'default_og_image',
  SITE_LOCALE: 'locale',
  SITE_RSS_PATH: 'rss_path',
  SITE_GITHUB: 'github',
  SITE_EMAIL: 'email',
  SITE_AUTHOR: 'author',
};

const AUTHOR_ENV: Record<string, string> = {
  AUTHOR_NAME: 'name',
  AUTHOR_TITLE: 'title',
  AUTHOR_DEPARTMENT: 'department',
  AUTHOR_LOCATION: 'location',
  AUTHOR_BIO_SHORT: 'bio_short',
  AUTHOR_BIO_FULL: 'bio_full',
  AUTHOR_AVATAR: 'avatar',
  AUTHOR_COMPANY: 'company',
};

let cached: SiteConfig | null = null;

export function getSiteConfig(): SiteConfig {
  if (cached) return cached;
  const raw = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), 'content/site.config.json'), 'utf8')
  );
  const site = { ...raw.site };
  const author = { ...raw.author };
  const env = process.env;
  for (const [envKey, field] of Object.entries(SITE_ENV)) {
    if (env[envKey]) site[field] = env[envKey];
  }
  for (const [envKey, field] of Object.entries(AUTHOR_ENV)) {
    if (env[envKey]) author[field] = env[envKey];
  }
  if (env.SITE_URL) {
    site.url = env.SITE_URL;
    site.base_url = env.SITE_URL;
  }
  site.author = author.name;
  cached = { site, author, defaults: raw };
  return cached;
}

/**
 * 把 env 覆盖应用到「原站快照型」页面（首页、关于页）的 HTML。
 * 仅在 env 值与 content/site.config.json 默认值不同时做字符串替换。
 */
export function applyConfigOverrides(html: string, cfg: SiteConfig): string {
  const { site, author, defaults } = cfg;
  const pairs: [string, string][] = [];
  const add = (def: string | undefined, val: string | undefined) => {
    if (def && val && def !== val) pairs.push([def, val]);
  };
  add(defaults.author?.name, author.name);
  add(defaults.author?.bio_short, author.bio_short);
  add(defaults.site?.email, site.email);
  add(defaults.site?.github, site.github);
  add(defaults.site?.url, site.url);
  add(defaults.author?.ai_school?.url, author.ai_school?.url);
  let out = html;
  for (const [def, val] of pairs) out = out.split(def).join(val);
  return out;
}

export function absoluteUrl(cfg: SiteConfig, p: string): string {
  return cfg.site.url.replace(/\/$/, '') + (p.startsWith('/') ? p : '/' + p);
}