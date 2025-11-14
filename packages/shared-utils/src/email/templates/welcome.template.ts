/**
 * 欢迎邮件模板
 */

export function welcomeTemplate(data: {
  username: string;
}) {
  return {
    subject: '欢迎加入 InkFlow',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #4F46E5; color: white; padding: 20px; text-align: center; }
          .content { background: #f9f9f9; padding: 30px; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>欢迎加入 InkFlow！</h1>
          </div>
          <div class="content">
            <p>亲爱的 ${data.username}，</p>
            <p>欢迎加入 InkFlow 社区！我们很高兴您成为我们的一员。</p>
            <p>在这里，您可以：</p>
            <ul>
              <li>阅读优质的技术文章</li>
              <li>分享您的知识和经验</li>
              <li>与其他开发者交流互动</li>
            </ul>
            <p>祝您使用愉快！</p>
          </div>
          <div class="footer">
            <p>© 2024 InkFlow. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `欢迎加入 InkFlow，${data.username}！`,
  };
}
