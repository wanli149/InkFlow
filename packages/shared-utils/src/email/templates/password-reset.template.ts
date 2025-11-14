/**
 * 密码重置邮件模板
 */

export function passwordResetTemplate(data: {
  resetUrl: string;
  expiresIn?: string;
}) {
  const expiresIn = data.expiresIn || '1 小时';
  
  return {
    subject: '密码重置请求 - InkFlow',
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
          .button { 
            display: inline-block; 
            padding: 12px 30px; 
            background: #4F46E5; 
            color: white; 
            text-decoration: none; 
            border-radius: 5px; 
            margin: 20px 0; 
          }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>密码重置</h1>
          </div>
          <div class="content">
            <p>您好，</p>
            <p>我们收到了您的密码重置请求。请点击下面的按钮重置您的密码：</p>
            <p style="text-align: center;">
              <a href="${data.resetUrl}" class="button">重置密码</a>
            </p>
            <p>或者复制以下链接到浏览器：</p>
            <p style="word-break: break-all; color: #666;">${data.resetUrl}</p>
            <p><strong>此链接将在 ${expiresIn} 后失效。</strong></p>
            <p>如果您没有请求重置密码，请忽略此邮件。</p>
          </div>
          <div class="footer">
            <p>© 2024 InkFlow. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `请访问以下链接重置密码: ${data.resetUrl}\n\n此链接将在 ${expiresIn} 后失效。`,
  };
}
