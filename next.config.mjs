/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',        // 静态导出到 out/，直接适配 Cloudflare Pages
  trailingSlash: true,     // 对齐原站 URL 习惯（/articles/xxx/）
  images: { unoptimized: true },
};

export default nextConfig;