/**
 * 订阅到期提醒邮件模板
 */

export function subscriptionExpiryTemplate(data: {
  username: string;
  daysLeft: number;
  tierName: string;
  renewUrl: string;
}) {
  return {
    subject: `订阅即将到期提醒 - 还剩 ${data.daysLeft} 天`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #F59E0B; color: white; padding: 20px; text-align: center; }
          .content { background: #f9f9f9; padding: 30px; }
          .button { 
            display: inline-block; 
            padding: 12px 30px; 
            background: #F59E0B; 
            color: white; 
            text-decoration: none; 
            border-radius: 5px; 
            margin: 20px 0; 
          }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
          .warning { background: #FEF3C7; border-left: 4px solid #F59E0B; padding: 15px; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>订阅即将到期提醒</h1>
          </div>
          <div class="content">
            <p>亲爱的 ${data.username}，</p>
            <div class="warning">
              <strong>您的 ${data.tierName} 会员将在 ${data.daysLeft} 天后到期。</strong>
            </div>
            <p>为了继续享受会员特权，请及时续费：</p>
            <ul>
              <li>访问专属内容</li>
              <li>无广告浏览体验</li>
              <li>更多会员福利</li>
            </ul>
            <p style="text-align: center;">
              <a href="${data.renewUrl}" class="button">立即续费</a>
            </p>
          </div>
          <div class="footer">
            <p>© 2024 InkFlow. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `您的 ${data.tierName} 会员将在 ${data.daysLeft} 天后到期，请及时续费。\n\n续费链接: ${data.renewUrl}`,
  };
}
