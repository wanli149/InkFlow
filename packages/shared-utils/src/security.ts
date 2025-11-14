import crypto from 'crypto';

export class SecurityUtils {
  static generateRandomString(length: number = 32): string {
    return crypto.randomBytes(length).toString('hex');
  }

  static generateSignature(data: string, secret: string): string {
    return crypto.createHmac('sha256', secret).update(data).digest('hex');
  }

  static verifySignature(data: string, signature: string, secret: string): boolean {
    const expectedSignature = this.generateSignature(data, secret);
    return crypto.timingSafeEqual(
      Buffer.from(signature, 'hex'),
      Buffer.from(expectedSignature, 'hex')
    );
  }

  static hashData(data: string): string {
    return crypto.createHash('sha256').update(data).digest('hex');
  }

  static generateUploadId(): string {
    return `upload_${Date.now()}_${this.generateRandomString(16)}`;
  }

  static generateOrderId(): string {
    return `order_${Date.now()}_${this.generateRandomString(8)}`;
  }

  static maskEmail(email: string): string {
    const [username, domain] = email.split('@');
    if (!username || !domain) {
      return email;
    }
    if (username.length <= 2) {
      return `${username[0]}***@${domain}`;
    }
    return `${username.slice(0, 2)}***@${domain}`;
  }

  static isValidPaymentSignature(
    orderId: string,
    amount: number,
    timestamp: number,
    signature: string,
    secret: string
  ): boolean {
    const data = `${orderId}${amount}${timestamp}`;
    return this.verifySignature(data, signature, secret);
  }

  static generatePaymentSignature(
    orderId: string,
    amount: number,
    timestamp: number,
    secret: string
  ): string {
    const data = `${orderId}${amount}${timestamp}`;
    return this.generateSignature(data, secret);
  }
}