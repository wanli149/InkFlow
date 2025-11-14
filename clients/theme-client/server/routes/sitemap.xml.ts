import { defineEventHandler } from 'h3';

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig();
  const siteUrl = config.public.siteUrl || 'http://localhost:3000';
  
  // 静态页面
  const staticPages = [
    { url: '/', changefreq: 'daily', priority: 1.0 },
    { url: '/posts', changefreq: 'daily', priority: 0.9 },
    { url: '/archive', changefreq: 'weekly', priority: 0.8 },
    { url: '/about', changefreq: 'monthly', priority: 0.7 },
    { url: '/contact', changefreq: 'monthly', priority: 0.6 },
  ];

  // 这里应该从 GraphQL API 获取动态内容
  // 为了演示，我们使用静态数据
  const posts = [
    { id: '1', slug: 'nodejs-microservices', updatedAt: '2024-01-15' },
    { id: '2', slug: 'typescript-best-practices', updatedAt: '2024-01-10' },
  ];

  const categories = [
    { slug: 'technology', updatedAt: '2024-01-15' },
    { slug: 'programming', updatedAt: '2024-01-10' },
  ];

  const tags = [
    { slug: 'nodejs', updatedAt: '2024-01-15' },
    { slug: 'typescript', updatedAt: '2024-01-10' },
  ];

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  ${staticPages
    .map(
      (page) => `
  <url>
    <loc>${siteUrl}${page.url}</loc>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
  </url>`
    )
    .join('')}
  ${posts
    .map(
      (post) => `
  <url>
    <loc>${siteUrl}/posts/${post.id}</loc>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
    <lastmod>${post.updatedAt}</lastmod>
  </url>`
    )
    .join('')}
  ${categories
    .map(
      (category) => `
  <url>
    <loc>${siteUrl}/category/${category.slug}</loc>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
    <lastmod>${category.updatedAt}</lastmod>
  </url>`
    )
    .join('')}
  ${tags
    .map(
      (tag) => `
  <url>
    <loc>${siteUrl}/tag/${tag.slug}</loc>
    <changefreq>weekly</changefreq>
    <priority>0.6</priority>
    <lastmod>${tag.updatedAt}</lastmod>
  </url>`
    )
    .join('')}
</urlset>`;

  event.node.res.setHeader('Content-Type', 'application/xml');
  return sitemap;
});
