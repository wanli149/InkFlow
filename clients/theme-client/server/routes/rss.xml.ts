import { defineEventHandler } from 'h3';

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig();
  const siteUrl = config.public.siteUrl || 'http://localhost:3000';
  const siteName = config.public.appName || 'InkFlow 璞玉主题';
  
  // 这里应该从 GraphQL API 获取文章数据
  // 为了演示，我们使用静态数据
  const posts = [
    {
      id: '1',
      title: 'Node.js 微服务架构实践',
      slug: 'nodejs-microservices',
      excerpt: '深入探讨如何使用 Node.js 构建微服务架构，包含案例和最佳实践。',
      publishedAt: new Date('2024-01-15').toISOString(),
      author: {
        displayName: '张三',
      },
    },
    {
      id: '2',
      title: 'TypeScript 最佳实践',
      slug: 'typescript-best-practices',
      excerpt: '本文介绍TypeScript开发中的最佳实践，帮助你写出更好的TypeScript代码。',
      publishedAt: new Date('2024-01-10').toISOString(),
      author: {
        displayName: '李四',
      },
    },
  ];

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${siteName}</title>
    <link>${siteUrl}</link>
    <description>优质的技术博客内容</description>
    <language>zh-CN</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${siteUrl}/rss.xml" rel="self" type="application/rss+xml" />
    ${posts
      .map(
        (post) => `
    <item>
      <title><![CDATA[${post.title}]]></title>
      <link>${siteUrl}/posts/${post.id}</link>
      <guid isPermaLink="true">${siteUrl}/posts/${post.id}</guid>
      <description><![CDATA[${post.excerpt}]]></description>
      <pubDate>${new Date(post.publishedAt).toUTCString()}</pubDate>
      <author><![CDATA[${post.author.displayName}]]></author>
    </item>`
      )
      .join('')}
  </channel>
</rss>`;

  event.node.res.setHeader('Content-Type', 'application/xml');
  return rss;
});
