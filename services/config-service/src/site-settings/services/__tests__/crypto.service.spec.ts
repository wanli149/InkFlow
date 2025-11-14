import { Test, TestingModule } from '@nestjs/testing';
import { CryptoService } from '../crypto.service';

describe('CryptoService', () => {
  let service: CryptoService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CryptoService],
    }).compile();

    service = module.get<CryptoService>(CryptoService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('encrypt and decrypt', () => {
    it('should encrypt and decrypt a string correctly', () => {
      const plaintext = 'my-secret-api-key-12345';
      const encrypted = service.encrypt(plaintext);
      const decrypted = service.decrypt(encrypted);

      expect(encrypted).not.toBe(plaintext);
      expect(encrypted.length).toBeGreaterThan(plaintext.length);
      expect(decrypted).toBe(plaintext);
    });

    it('should handle empty strings', () => {
      expect(service.encrypt('')).toBe('');
      expect(service.decrypt('')).toBe('');
    });

    it('should produce different ciphertexts for the same plaintext', () => {
      const plaintext = 'test-secret';
      const encrypted1 = service.encrypt(plaintext);
      const encrypted2 = service.encrypt(plaintext);

      // 由于使用随机 salt 和 IV，每次加密结果应该不同
      expect(encrypted1).not.toBe(encrypted2);

      // 但解密后应该相同
      expect(service.decrypt(encrypted1)).toBe(plaintext);
      expect(service.decrypt(encrypted2)).toBe(plaintext);
    });

    it('should handle special characters', () => {
      const plaintext = '!@#$%^&*()_+-=[]{}|;:,.<>?/~`';
      const encrypted = service.encrypt(plaintext);
      const decrypted = service.decrypt(encrypted);

      expect(decrypted).toBe(plaintext);
    });

    it('should handle unicode characters', () => {
      const plaintext = '你好世界 🔒 مرحبا';
      const encrypted = service.encrypt(plaintext);
      const decrypted = service.decrypt(encrypted);

      expect(decrypted).toBe(plaintext);
    });
  });

  describe('encryptSensitiveFields', () => {
    it('should encrypt specified sensitive fields', () => {
      const obj = {
        username: 'admin',
        password: 'secret123',
        email: 'admin@example.com',
      };

      const encrypted = service.encryptSensitiveFields(obj, ['password']);

      expect(encrypted.username).toBe('admin');
      expect(encrypted.email).toBe('admin@example.com');
      expect(encrypted.password).not.toBe('secret123');
      expect(encrypted.password.length).toBeGreaterThan(0);
    });

    it('should handle nested objects', () => {
      const obj = {
        smtp: {
          host: 'smtp.gmail.com',
          auth: {
            user: 'user@gmail.com',
            pass: 'secret-password',
          },
        },
      };

      const encrypted = service.encryptSensitiveFields(obj, ['pass']);

      expect(encrypted.smtp.host).toBe('smtp.gmail.com');
      expect(encrypted.smtp.auth.user).toBe('user@gmail.com');
      expect(encrypted.smtp.auth.pass).not.toBe('secret-password');
    });

    it('should handle arrays', () => {
      const obj = {
        users: [
          { name: 'user1', apiKey: 'key1' },
          { name: 'user2', apiKey: 'key2' },
        ],
      };

      const encrypted = service.encryptSensitiveFields(obj, ['apiKey']);

      expect(encrypted.users[0].name).toBe('user1');
      expect(encrypted.users[0].apiKey).not.toBe('key1');
      expect(encrypted.users[1].name).toBe('user2');
      expect(encrypted.users[1].apiKey).not.toBe('key2');
    });

    it('should not encrypt non-sensitive fields', () => {
      const obj = {
        publicData: 'visible',
        privateData: 'hidden',
      };

      const encrypted = service.encryptSensitiveFields(obj, ['privateData']);

      expect(encrypted.publicData).toBe('visible');
      expect(encrypted.privateData).not.toBe('hidden');
    });
  });

  describe('decryptSensitiveFields', () => {
    it('should decrypt specified sensitive fields', () => {
      const obj = {
        username: 'admin',
        password: 'secret123',
      };

      const encrypted = service.encryptSensitiveFields(obj, ['password']);
      const decrypted = service.decryptSensitiveFields(encrypted, ['password']);

      expect(decrypted.username).toBe('admin');
      expect(decrypted.password).toBe('secret123');
    });

    it('should handle decryption errors gracefully', () => {
      const obj = {
        password: 'not-encrypted-data',
      };

      // 应该保持原值而不是抛出错误
      const decrypted = service.decryptSensitiveFields(obj, ['password']);
      expect(decrypted.password).toBe('not-encrypted-data');
    });
  });

  describe('getSensitiveFields', () => {
    it('should return correct sensitive fields for email_settings', () => {
      const fields = service.getSensitiveFields('email_settings');
      expect(fields).toContain('pass');
    });

    it('should return correct sensitive fields for ai_settings', () => {
      const fields = service.getSensitiveFields('ai_settings');
      expect(fields).toContain('openaiApiKey');
    });

    it('should return correct sensitive fields for payment_settings', () => {
      const fields = service.getSensitiveFields('payment_settings');
      expect(fields).toContain('appSecret');
      expect(fields).toContain('apiKey');
      expect(fields).toContain('privateKey');
    });

    it('should return empty array for settings without sensitive fields', () => {
      const fields = service.getSensitiveFields('seo_settings');
      expect(fields).toEqual([]);
    });
  });
});
