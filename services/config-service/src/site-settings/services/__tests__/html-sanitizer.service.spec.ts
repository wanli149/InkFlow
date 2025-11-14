import { Test, TestingModule } from '@nestjs/testing';
import { HtmlSanitizerService } from '../html-sanitizer.service';

describe('HtmlSanitizerService', () => {
  let service: HtmlSanitizerService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [HtmlSanitizerService],
    }).compile();

    service = module.get<HtmlSanitizerService>(HtmlSanitizerService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('sanitize', () => {
    it('should allow safe HTML tags', () => {
      const html = '<p>Hello <strong>World</strong></p>';
      const sanitized = service.sanitize(html);

      expect(sanitized).toBe('<p>Hello <strong>World</strong></p>');
    });

    it('should remove script tags', () => {
      const html = '<p>Hello</p><script>alert("XSS")</script>';
      const sanitized = service.sanitize(html);

      expect(sanitized).not.toContain('<script>');
      expect(sanitized).not.toContain('alert');
      expect(sanitized).toContain('<p>Hello</p>');
    });

    it('should remove onclick attributes', () => {
      const html = '<a href="#" onclick="alert(\'XSS\')">Click</a>';
      const sanitized = service.sanitize(html);

      expect(sanitized).not.toContain('onclick');
      expect(sanitized).toContain('<a href="#">Click</a>');
    });

    it('should remove javascript: URLs', () => {
      const html = '<a href="javascript:alert(\'XSS\')">Click</a>';
      const sanitized = service.sanitize(html);

      expect(sanitized).not.toContain('javascript:');
    });

    it('should allow safe attributes', () => {
      const html = '<a href="https://example.com" title="Example">Link</a>';
      const sanitized = service.sanitize(html);

      expect(sanitized).toContain('href="https://example.com"');
      expect(sanitized).toContain('title="Example"');
    });

    it('should handle empty strings', () => {
      expect(service.sanitize('')).toBe('');
    });

    it('should handle null/undefined', () => {
      expect(service.sanitize(null as any)).toBe('');
      expect(service.sanitize(undefined as any)).toBe('');
    });

    it('should remove data attributes', () => {
      const html = '<div data-secret="value">Content</div>';
      const sanitized = service.sanitize(html);

      expect(sanitized).not.toContain('data-secret');
    });

    it('should allow images with safe attributes', () => {
      const html = '<img src="https://example.com/image.jpg" alt="Image">';
      const sanitized = service.sanitize(html);

      expect(sanitized).toContain('src="https://example.com/image.jpg"');
      expect(sanitized).toContain('alt="Image"');
    });
  });

  describe('sanitizeObject', () => {
    it('should sanitize specified HTML fields', () => {
      const obj = {
        title: 'My Title',
        content: '<p>Hello</p><script>alert("XSS")</script>',
      };

      const sanitized = service.sanitizeObject(obj, ['content']);

      expect(sanitized.title).toBe('My Title');
      expect(sanitized.content).toContain('<p>Hello</p>');
      expect(sanitized.content).not.toContain('<script>');
    });

    it('should handle nested objects', () => {
      const obj = {
        post: {
          title: 'Title',
          body: '<p>Content</p><script>alert("XSS")</script>',
        },
      };

      const sanitized = service.sanitizeObject(obj, ['body']);

      expect(sanitized.post.title).toBe('Title');
      expect(sanitized.post.body).not.toContain('<script>');
    });

    it('should handle arrays', () => {
      const obj = {
        posts: [
          { content: '<p>Post 1</p><script>XSS</script>' },
          { content: '<p>Post 2</p><script>XSS</script>' },
        ],
      };

      const sanitized = service.sanitizeObject(obj, ['content']);

      expect(sanitized.posts[0].content).not.toContain('<script>');
      expect(sanitized.posts[1].content).not.toContain('<script>');
    });

    it('should not sanitize non-HTML fields', () => {
      const obj = {
        title: 'Normal Text',
        count: 123,
      };

      const sanitized = service.sanitizeObject(obj, ['content']);

      expect(sanitized.title).toBe('Normal Text');
      expect(sanitized.count).toBe(123);
    });
  });

  describe('sanitizeBasicSettings', () => {
    it('should sanitize customCode field', () => {
      const settings = {
        analytics: {
          customCode: '<script>console.log("Analytics")</script>',
        },
      };

      const sanitized = service.sanitizeBasicSettings(settings);

      // customCode 应该被清理
      expect(sanitized.analytics.customCode).not.toContain('<script>');
    });
  });

  describe('sanitizeSettings', () => {
    it('should call appropriate sanitizer based on key', () => {
      const settings = {
        analytics: {
          customCode: '<script>alert("XSS")</script>',
        },
      };

      const sanitized = service.sanitizeSettings('basic_settings', settings);

      expect(sanitized.analytics.customCode).not.toContain('<script>');
    });

    it('should handle unknown keys', () => {
      const settings = {
        customCode: '<script>alert("XSS")</script>',
      };

      const sanitized = service.sanitizeSettings('unknown_key', settings);

      expect(sanitized.customCode).not.toContain('<script>');
    });
  });
});
