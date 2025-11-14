/**
 * JSON Schema 定义
 * 用于验证各类设置的数据结构
 */

// SEO 设置 Schema
export const seoSettingsSchema = {
  type: 'object',
  properties: {
    site: {
      type: 'object',
      properties: {
        name: { type: 'string', maxLength: 100 },
        description: { type: 'string', maxLength: 500 },
        keywords: { type: 'array', items: { type: 'string' }, maxItems: 20 },
        url: { type: 'string', format: 'uri' },
        logo: { type: 'string', format: 'uri' },
      },
      required: ['name', 'description', 'url'],
    },
    rss: {
      type: 'object',
      properties: {
        enabled: { type: 'boolean' },
        itemCount: { type: 'number', minimum: 1, maximum: 100 },
        fullContent: { type: 'boolean' },
      },
    },
    sitemap: {
      type: 'object',
      properties: {
        enabled: { type: 'boolean' },
        updateFrequency: { type: 'string', enum: ['daily', 'weekly', 'monthly'] },
        excludePaths: { type: 'array', items: { type: 'string' } },
      },
    },
    analytics: {
      type: 'object',
      properties: {
        googleAnalyticsId: { type: 'string', pattern: '^(G-[A-Z0-9]+|UA-[0-9]+-[0-9]+)?$' },
        baiduAnalyticsId: { type: 'string', maxLength: 100 },
      },
    },
  },
  additionalProperties: false,
};

// 邮件设置 Schema
export const emailSettingsSchema = {
  type: 'object',
  properties: {
    smtp: {
      type: 'object',
      properties: {
        host: { type: 'string', maxLength: 255 },
        port: { type: 'number', minimum: 1, maximum: 65535 },
        secure: { type: 'boolean' },
        auth: {
          type: 'object',
          properties: {
            user: { type: 'string', maxLength: 255 },
            pass: { type: 'string', maxLength: 255 },
          },
          required: ['user', 'pass'],
        },
      },
      required: ['host', 'port', 'auth'],
    },
    from: {
      type: 'object',
      properties: {
        name: { type: 'string', maxLength: 100 },
        email: { type: 'string', format: 'email' },
      },
      required: ['name', 'email'],
    },
    templates: {
      type: 'object',
      properties: {
        verification: { type: 'string', enum: ['default', 'modern', 'minimal'] },
        passwordReset: { type: 'string', enum: ['default', 'modern', 'minimal'] },
        welcome: { type: 'string', enum: ['default', 'modern', 'minimal'] },
      },
    },
  },
  additionalProperties: false,
};

// 搜索设置 Schema
export const searchSettingsSchema = {
  type: 'object',
  properties: {
    enabled: { type: 'boolean', default: true },
    language: { 
      type: 'string', 
      enum: ['chinese', 'english', 'simple'],
      default: 'chinese'
    },
    minSearchLength: { type: 'integer', minimum: 1, maximum: 10, default: 2 },
    maxResults: { type: 'integer', minimum: 10, maximum: 100, default: 50 },
    features: {
      type: 'object',
      properties: {
        autoIndex: { type: 'boolean', default: true },
        highlightEnabled: { type: 'boolean', default: true },
      },
    },
  },
  required: ['enabled'],
  additionalProperties: false,
};

// AI 设置 Schema
export const aiSettingsSchema = {
  type: 'object',
  properties: {
    openaiApiKey: { type: 'string', minLength: 20, maxLength: 200 },
    openaiBaseUrl: { type: 'string', format: 'uri' },
    openaiModel: { type: 'string', enum: ['gpt-3.5-turbo', 'gpt-4', 'gpt-4-turbo'] },
    features: {
      type: 'object',
      properties: {
        summaryGeneration: { type: 'boolean' },
        contentPolishing: { type: 'boolean' },
        tagSuggestion: { type: 'boolean' },
      },
    },
    limits: {
      type: 'object',
      properties: {
        maxRequestsPerDay: { type: 'number', minimum: 0 },
        maxTokensPerRequest: { type: 'number', minimum: 100, maximum: 10000 },
      },
    },
  },
  required: ['openaiApiKey'],
  additionalProperties: false,
};

// 支付设置 Schema
export const paymentSettingsSchema = {
  type: 'object',
  properties: {
    wechat: {
      type: 'object',
      properties: {
        enabled: { type: 'boolean' },
        appId: { type: 'string', maxLength: 100 },
        appSecret: { type: 'string', maxLength: 100 },
        mchId: { type: 'string', maxLength: 100 },
        apiKey: { type: 'string', maxLength: 100 },
        notifyUrl: { type: 'string', format: 'uri' },
      },
    },
    alipay: {
      type: 'object',
      properties: {
        enabled: { type: 'boolean' },
        appId: { type: 'string', maxLength: 100 },
        privateKey: { type: 'string', maxLength: 5000 },
        publicKey: { type: 'string', maxLength: 5000 },
        notifyUrl: { type: 'string', format: 'uri' },
      },
    },
    testMode: { type: 'boolean' },
  },
  additionalProperties: false,
};

// 基本设置 Schema
export const basicSettingsSchema = {
  type: 'object',
  properties: {
    siteName: { type: 'string', minLength: 1, maxLength: 100 },
    siteDescription: { type: 'string', maxLength: 500 },
    siteUrl: { type: 'string', format: 'uri' },
    siteLogo: { type: 'string', format: 'uri' },
    siteFavicon: { type: 'string', format: 'uri' },
    siteOgImage: { type: 'string', format: 'uri' },
    socialMedia: {
      type: 'object',
      properties: {
        facebook: { type: 'string', format: 'uri' },
        twitter: { type: 'string', format: 'uri' },
        github: { type: 'string', format: 'uri' },
        instagram: { type: 'string', format: 'uri' },
        linkedin: { type: 'string', format: 'uri' },
        youtube: { type: 'string', format: 'uri' },
      },
    },
    copyright: { type: 'string', maxLength: 200 },
    icpLicense: { type: 'string', maxLength: 100 },
    policeRecord: { type: 'string', maxLength: 100 },
    analytics: {
      type: 'object',
      properties: {
        googleAnalyticsId: { type: 'string', pattern: '^(G-[A-Z0-9]+|UA-[0-9]+-[0-9]+)?$' },
        baiduAnalyticsId: { type: 'string', maxLength: 100 },
        customCode: { type: 'string', maxLength: 10000 },
      },
    },
    language: { type: 'string', enum: ['zh-CN', 'zh-TW', 'en-US'] },
    timezone: { type: 'string', maxLength: 50 },
    postsPerPage: { type: 'number', minimum: 1, maximum: 100 },
    excerptLength: { type: 'number', minimum: 50, maximum: 1000 },
    commentsEnabled: { type: 'boolean' },
    commentModeration: { type: 'boolean' },
  },
  required: ['siteName', 'siteUrl'],
  additionalProperties: false,
};

// 导航设置 Schema
export const navigationSettingsSchema = {
  type: 'object',
  properties: {
    header: {
      type: 'object',
      properties: {
        items: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              type: { type: 'string', enum: ['link', 'dropdown', 'pages', 'external'] },
              label: { type: 'string', maxLength: 50 },
              url: { type: 'string', maxLength: 500 },
              icon: { type: 'string', maxLength: 100 },
              target: { type: 'string', enum: ['_self', '_blank'] },
              order: { type: 'number' },
              visible: { type: 'boolean' },
              children: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    id: { type: 'string' },
                    label: { type: 'string', maxLength: 50 },
                    url: { type: 'string', maxLength: 500 },
                    icon: { type: 'string', maxLength: 100 },
                    target: { type: 'string', enum: ['_self', '_blank'] },
                    order: { type: 'number' },
                    visible: { type: 'boolean' },
                  },
                  required: ['id', 'label', 'url'],
                },
              },
            },
            required: ['id', 'type', 'label'],
          },
          maxItems: 20,
        },
        style: {
          type: 'object',
          properties: {
            preset: { type: 'string', enum: ['default', 'centered', 'split', 'minimal', 'modern', 'classic'] },
            layout: { type: 'string', enum: ['horizontal', 'vertical', 'mega'] },
            height: { type: 'string', enum: ['compact', 'normal', 'large'] },
            maxWidth: { type: 'string', enum: ['full', 'container', 'narrow'] },
            background: {
              type: 'object',
              properties: {
                type: { type: 'string', enum: ['solid', 'blur', 'gradient', 'transparent'] },
                color: { type: 'string', maxLength: 50 },
                opacity: { type: 'number', minimum: 0, maximum: 1 },
                blurIntensity: { type: 'number', minimum: 0, maximum: 50 },
                gradient: {
                  type: 'object',
                  properties: {
                    from: { type: 'string', maxLength: 50 },
                    to: { type: 'string', maxLength: 50 },
                    direction: { type: 'string', enum: ['to-r', 'to-l', 'to-b', 'to-t'] },
                  },
                },
              },
            },
            border: {
              type: 'object',
              properties: {
                enabled: { type: 'boolean' },
                position: { type: 'string', enum: ['bottom', 'top', 'both', 'none'] },
                color: { type: 'string', maxLength: 50 },
                width: { type: 'number', minimum: 1, maximum: 10 },
              },
            },
            shadow: {
              type: 'object',
              properties: {
                enabled: { type: 'boolean' },
                size: { type: 'string', enum: ['sm', 'md', 'lg', 'xl'] },
                color: { type: 'string', maxLength: 50 },
              },
            },
            sticky: {
              type: 'object',
              properties: {
                enabled: { type: 'boolean' },
                hideOnScrollDown: { type: 'boolean' },
                showOnScrollUp: { type: 'boolean' },
                shrinkOnScroll: { type: 'boolean' },
                offset: { type: 'number', minimum: 0, maximum: 200 },
              },
            },
            animation: {
              type: 'object',
              properties: {
                enabled: { type: 'boolean' },
                itemHover: { type: 'string', enum: ['underline', 'background', 'scale', 'glow', 'slide', 'none'] },
                dropdownTransition: { type: 'string', enum: ['fade', 'slide', 'scale', 'flip'] },
                duration: { type: 'number', minimum: 100, maximum: 1000 },
              },
            },
            typography: {
              type: 'object',
              properties: {
                fontSize: { type: 'string', enum: ['sm', 'base', 'lg'] },
                fontWeight: { type: 'string', enum: ['normal', 'medium', 'semibold', 'bold'] },
                textTransform: { type: 'string', enum: ['none', 'uppercase', 'lowercase', 'capitalize'] },
                letterSpacing: { type: 'string', enum: ['tight', 'normal', 'wide'] },
              },
            },
            colors: {
              type: 'object',
              properties: {
                text: { type: 'string', maxLength: 50 },
                textHover: { type: 'string', maxLength: 50 },
                textActive: { type: 'string', maxLength: 50 },
                accent: { type: 'string', maxLength: 50 },
              },
            },
          },
        },
      },
    },
    announcement: {
      type: 'object',
      properties: {
        enabled: { type: 'boolean' },
        content: { type: 'string', maxLength: 200 },
        link: { type: 'string', maxLength: 500 },
        dismissible: { type: 'boolean' },
        showIcon: { type: 'boolean' },
        icon: { type: 'string', maxLength: 100 },
        style: {
          type: 'object',
          properties: {
            background: { type: 'string', maxLength: 50 },
            textColor: { type: 'string', maxLength: 50 },
            borderColor: { type: 'string', maxLength: 50 },
            position: { type: 'string', enum: ['top', 'bottom'] },
            animation: { type: 'string', enum: ['none', 'slide', 'fade', 'bounce'] },
          },
        },
      },
    },
    footer: {
      type: 'object',
      properties: {
        layout: { type: 'string', enum: ['multi-column', 'centered', 'minimal', 'split'] },
        columns: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              title: { type: 'string', maxLength: 50 },
              type: { type: 'string', enum: ['links', 'friend-links', 'custom', 'qrcode'] },
              order: { type: 'number' },
              visible: { type: 'boolean' },
              width: { type: 'string', enum: ['auto', 'sm', 'md', 'lg'] },
              links: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    id: { type: 'string' },
                    label: { type: 'string', maxLength: 50 },
                    url: { type: 'string', maxLength: 500 },
                    icon: { type: 'string', maxLength: 100 },
                    target: { type: 'string', enum: ['_self', '_blank'] },
                    order: { type: 'number' },
                    visible: { type: 'boolean' },
                  },
                  required: ['id', 'label', 'url'],
                },
              },
              qrCode: {
                type: 'object',
                properties: {
                  image: { type: 'string', format: 'uri' },
                  description: { type: 'string', maxLength: 100 },
                  enlargeable: { type: 'boolean' },
                },
              },
            },
            required: ['id', 'title', 'type'],
          },
          maxItems: 6,
        },
        style: {
          type: 'object',
          properties: {
            background: { type: 'string', maxLength: 50 },
            textColor: { type: 'string', maxLength: 50 },
            borderTop: { type: 'boolean' },
            padding: { type: 'string', enum: ['sm', 'md', 'lg', 'xl'] },
          },
        },
        showSocialMedia: { type: 'boolean' },
        showFriendLinks: { type: 'boolean' },
        showCopyright: { type: 'boolean' },
        showBeian: { type: 'boolean' },
      },
    },
    mobile: {
      type: 'object',
      properties: {
        menuStyle: { type: 'string', enum: ['slide', 'overlay', 'push', 'bottom-sheet'] },
        showSearch: { type: 'boolean' },
        showSocialMedia: { type: 'boolean' },
        hamburgerStyle: { type: 'string', enum: ['default', 'arrow', 'cross', 'minimal'] },
      },
    },
  },
  additionalProperties: false,
};

// 首页模块设置 Schema
export const homeModulesSettingsSchema = {
  type: 'object',
  properties: {
    modules: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          type: { type: 'string', maxLength: 50 },
          enabled: { type: 'boolean' },
          order: { type: 'number' },
          config: { type: 'object' },
        },
        required: ['id', 'type', 'enabled', 'order'],
      },
      maxItems: 20,
    },
  },
  additionalProperties: false,
};

// Widget 设置 Schema
export const widgetSettingsSchema = {
  type: 'object',
  properties: {
    sidebar: {
      type: 'object',
      properties: {
        enabled: { type: 'boolean' },
        position: { type: 'string', enum: ['left', 'right'] },
        widgets: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              type: { type: 'string', maxLength: 50 },
              enabled: { type: 'boolean' },
              order: { type: 'number' },
              config: { type: 'object' },
            },
            required: ['id', 'type', 'enabled', 'order'],
          },
          maxItems: 20,
        },
      },
    },
  },
  additionalProperties: false,
};

// 社交管理设置 Schema
export const socialSettingsSchema = {
  type: 'object',
  properties: {
    accounts: {
      type: 'object',
      properties: {
        twitter: {
          type: 'object',
          properties: {
            url: { type: 'string', format: 'uri' },
            enabled: { type: 'boolean' },
            autoPost: { type: 'boolean' },
          },
        },
        facebook: {
          type: 'object',
          properties: {
            url: { type: 'string', format: 'uri' },
            enabled: { type: 'boolean' },
            autoPost: { type: 'boolean' },
          },
        },
        github: {
          type: 'object',
          properties: {
            url: { type: 'string', format: 'uri' },
            enabled: { type: 'boolean' },
          },
        },
        instagram: {
          type: 'object',
          properties: {
            url: { type: 'string', format: 'uri' },
            enabled: { type: 'boolean' },
          },
        },
        linkedin: {
          type: 'object',
          properties: {
            url: { type: 'string', format: 'uri' },
            enabled: { type: 'boolean' },
          },
        },
        youtube: {
          type: 'object',
          properties: {
            url: { type: 'string', format: 'uri' },
            enabled: { type: 'boolean' },
          },
        },
        wechat: {
          type: 'object',
          properties: {
            qrCode: { type: 'string', format: 'uri' },
            enabled: { type: 'boolean' },
          },
        },
      },
    },
    push: {
      type: 'object',
      properties: {
        wechatOfficialAccount: {
          type: 'object',
          properties: {
            enabled: { type: 'boolean' },
            appId: { type: 'string', maxLength: 100 },
            appSecret: { type: 'string', maxLength: 200 },
          },
        },
        wechatMiniProgram: {
          type: 'object',
          properties: {
            enabled: { type: 'boolean' },
            appId: { type: 'string', maxLength: 100 },
            appSecret: { type: 'string', maxLength: 200 },
          },
        },
      },
    },
    autoPublish: {
      type: 'object',
      properties: {
        enabled: { type: 'boolean' },
        platforms: {
          type: 'array',
          items: { type: 'string' },
        },
        template: { type: 'string', maxLength: 1000 },
      },
    },
  },
  additionalProperties: false,
};

// 主题效果设置 Schema
export const themeEffectsSettingsSchema = {
  type: 'object',
  properties: {
    animations: {
      type: 'object',
      properties: {
        enabled: { type: 'boolean' },
        scrollAnimations: {
          type: 'object',
          properties: {
            enabled: { type: 'boolean' },
            effect: { type: 'string', enum: ['fade-up', 'fade-down', 'fade-left', 'fade-right', 'zoom-in', 'zoom-out'] },
            duration: { type: 'number', minimum: 200, maximum: 2000 },
            delay: { type: 'number', minimum: 0, maximum: 500 },
            threshold: { type: 'number', minimum: 0, maximum: 1 },
          },
        },
        staggerAnimations: {
          type: 'object',
          properties: {
            enabled: { type: 'boolean' },
            delay: { type: 'number', minimum: 0, maximum: 200 },
          },
        },
        microInteractions: {
          type: 'object',
          properties: {
            enabled: { type: 'boolean' },
            buttonRipple: { type: 'boolean' },
            inputFocus: { type: 'boolean' },
            linkHover: { type: 'boolean' },
          },
        },
        parallaxEffect: {
          type: 'object',
          properties: {
            enabled: { type: 'boolean' },
            intensity: { type: 'number', minimum: 0, maximum: 1 },
          },
        },
      },
    },
    cardEffects: {
      type: 'object',
      properties: {
        hoverEffect: { type: 'string', enum: ['none', 'lift', '3d', 'glow', 'scale'] },
        hoverIntensity: { type: 'string', enum: ['subtle', 'medium', 'strong'] },
        shadowOnHover: { type: 'boolean' },
        transformDuration: { type: 'number', minimum: 100, maximum: 1000 },
      },
    },
    performance: {
      type: 'object',
      properties: {
        reducedMotion: { type: 'boolean' },
        lazyLoadImages: { type: 'boolean' },
        prefetchLinks: { type: 'boolean' },
      },
    },
    pwa: {
      type: 'object',
      properties: {
        enabled: { type: 'boolean' },
        name: { type: 'string', maxLength: 100 },
        shortName: { type: 'string', maxLength: 20 },
        description: { type: 'string', maxLength: 500 },
        themeColor: { type: 'string', maxLength: 50 },
        backgroundColor: { type: 'string', maxLength: 50 },
        offlineMode: { type: 'boolean' },
        installPrompt: { type: 'boolean' },
      },
    },
    monitoring: {
      type: 'object',
      properties: {
        enabled: { type: 'boolean' },
        collectWebVitals: { type: 'boolean' },
        reportEndpoint: { type: 'string', format: 'uri' },
        sampleRate: { type: 'number', minimum: 0, maximum: 1 },
      },
    },
  },
  additionalProperties: false,
};

// Schema 映射
export const settingsSchemaMap = {
  basic_settings: basicSettingsSchema,
  seo_settings: seoSettingsSchema,
  email_settings: emailSettingsSchema,
  search_settings: searchSettingsSchema,
  ai_settings: aiSettingsSchema,
  payment_settings: paymentSettingsSchema,
  navigation_settings: navigationSettingsSchema,
  home_modules_settings: homeModulesSettingsSchema,
  widget_settings: widgetSettingsSchema,
  social_settings: socialSettingsSchema,
  theme_effects_settings: themeEffectsSettingsSchema,
};
