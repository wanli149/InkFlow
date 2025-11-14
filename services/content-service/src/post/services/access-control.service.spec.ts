import { Test, TestingModule } from '@nestjs/testing';
import { AccessControlService } from './access-control.service';
import { MonetizationIntegrationService } from '../../monetization/monetization-integration.service';
import { AccessLevel } from '../enums/access-level.enum';
import { ForbiddenException } from '@nestjs/common';

describe('AccessControlService', () => {
  let service: AccessControlService;
  let monetizationIntegration: MonetizationIntegrationService;

  const mockMonetizationIntegration = {
    checkContentAccess: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AccessControlService,
        {
          provide: MonetizationIntegrationService,
          useValue: mockMonetizationIntegration,
        },
      ],
    }).compile();

    service = module.get<AccessControlService>(AccessControlService);
    monetizationIntegration = module.get<MonetizationIntegrationService>(
      MonetizationIntegrationService,
    );

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('canAccessContent', () => {
    describe('PUBLIC content', () => {
      it('should allow unauthenticated users to access', () => {
        const result = service.canAccessContent(AccessLevel.PUBLIC, undefined, false);
        expect(result).toBe(true);
      });

      it('should allow authenticated users without membership to access', () => {
        const result = service.canAccessContent(AccessLevel.PUBLIC, undefined, true);
        expect(result).toBe(true);
      });

      it('should allow all users to access', () => {
        const result = service.canAccessContent(AccessLevel.PUBLIC, 1, true);
        expect(result).toBe(true);
      });
    });

    describe('PAID content', () => {
      it('should deny unauthenticated users', () => {
        const result = service.canAccessContent(AccessLevel.PAID, undefined, false);
        expect(result).toBe(false);
      });

      it('should deny authenticated users without membership', () => {
        const result = service.canAccessContent(AccessLevel.PAID, undefined, true);
        expect(result).toBe(false);
      });

      it('should allow users with membership level 1', () => {
        const result = service.canAccessContent(AccessLevel.PAID, 1, true);
        expect(result).toBe(true);
      });

      it('should allow users with higher membership levels', () => {
        expect(service.canAccessContent(AccessLevel.PAID, 2, true)).toBe(true);
        expect(service.canAccessContent(AccessLevel.PAID, 3, true)).toBe(true);
      });

      it('should deny users with membership level 0', () => {
        const result = service.canAccessContent(AccessLevel.PAID, 0, true);
        expect(result).toBe(false);
      });
    });

    describe('TIER_1 content', () => {
      it('should deny unauthenticated users', () => {
        const result = service.canAccessContent(AccessLevel.TIER_1, undefined, false);
        expect(result).toBe(false);
      });

      it('should allow users with membership level 1', () => {
        const result = service.canAccessContent(AccessLevel.TIER_1, 1, true);
        expect(result).toBe(true);
      });

      it('should allow users with higher membership levels', () => {
        expect(service.canAccessContent(AccessLevel.TIER_1, 2, true)).toBe(true);
        expect(service.canAccessContent(AccessLevel.TIER_1, 3, true)).toBe(true);
      });

      it('should deny users with membership level 0', () => {
        const result = service.canAccessContent(AccessLevel.TIER_1, 0, true);
        expect(result).toBe(false);
      });
    });

    describe('TIER_2 content', () => {
      it('should deny users with membership level 1', () => {
        const result = service.canAccessContent(AccessLevel.TIER_2, 1, true);
        expect(result).toBe(false);
      });

      it('should allow users with membership level 2', () => {
        const result = service.canAccessContent(AccessLevel.TIER_2, 2, true);
        expect(result).toBe(true);
      });

      it('should allow users with membership level 3', () => {
        const result = service.canAccessContent(AccessLevel.TIER_2, 3, true);
        expect(result).toBe(true);
      });
    });

    describe('TIER_3 content', () => {
      it('should deny users with membership level 1', () => {
        const result = service.canAccessContent(AccessLevel.TIER_3, 1, true);
        expect(result).toBe(false);
      });

      it('should deny users with membership level 2', () => {
        const result = service.canAccessContent(AccessLevel.TIER_3, 2, true);
        expect(result).toBe(false);
      });

      it('should allow users with membership level 3', () => {
        const result = service.canAccessContent(AccessLevel.TIER_3, 3, true);
        expect(result).toBe(true);
      });
    });

    describe('edge cases', () => {
      it('should handle null membership level', () => {
        const result = service.canAccessContent(AccessLevel.PAID, null as any, true);
        expect(result).toBe(false);
      });

      it('should handle negative membership level', () => {
        const result = service.canAccessContent(AccessLevel.PAID, -1, true);
        expect(result).toBe(false);
      });
    });
  });

  describe('filterContent', () => {
    const fullContent = 'This is the full content of the article.';

    it('should return full content for PUBLIC access level', () => {
      const result = service.filterContent(
        fullContent,
        AccessLevel.PUBLIC,
        undefined,
        false,
      );
      expect(result).toBe(fullContent);
    });

    it('should return full content if user has access', () => {
      const result = service.filterContent(
        fullContent,
        AccessLevel.TIER_1,
        1,
        true,
      );
      expect(result).toBe(fullContent);
    });

    it('should return restricted message if user does not have access', () => {
      const result = service.filterContent(
        fullContent,
        AccessLevel.TIER_1,
        undefined,
        false,
      );
      expect(result).not.toBe(fullContent);
      expect(result).toContain('青铜会员');
    });

    it('should return appropriate message for each access level', () => {
      const testCases = [
        { level: AccessLevel.PAID, expectedText: '付费会员' },
        { level: AccessLevel.TIER_1, expectedText: '青铜会员' },
        { level: AccessLevel.TIER_2, expectedText: '白银会员' },
        { level: AccessLevel.TIER_3, expectedText: '黄金会员' },
      ];

      testCases.forEach(({ level, expectedText }) => {
        const result = service.filterContent(fullContent, level, undefined, false);
        expect(result).toContain(expectedText);
      });
    });
  });

  describe('validateAccess', () => {
    it('should not throw error if user has access', () => {
      expect(() => {
        service.validateAccess(AccessLevel.PUBLIC, undefined, false);
      }).not.toThrow();

      expect(() => {
        service.validateAccess(AccessLevel.TIER_1, 1, true);
      }).not.toThrow();
    });

    it('should throw ForbiddenException if user does not have access', () => {
      expect(() => {
        service.validateAccess(AccessLevel.TIER_1, undefined, false);
      }).toThrow(ForbiddenException);
    });

    it('should throw with appropriate message', () => {
      try {
        service.validateAccess(AccessLevel.TIER_2, 1, true);
        fail('Should have thrown ForbiddenException');
      } catch (error) {
        expect(error).toBeInstanceOf(ForbiddenException);
        expect(error.message).toContain('白银会员');
      }
    });
  });

  describe('getRequiredMembershipLevel', () => {
    it('should return correct required level for each access level', () => {
      expect(service.getRequiredMembershipLevel(AccessLevel.PUBLIC)).toBe(0);
      expect(service.getRequiredMembershipLevel(AccessLevel.PAID)).toBe(1);
      expect(service.getRequiredMembershipLevel(AccessLevel.TIER_1)).toBe(1);
      expect(service.getRequiredMembershipLevel(AccessLevel.TIER_2)).toBe(2);
      expect(service.getRequiredMembershipLevel(AccessLevel.TIER_3)).toBe(3);
    });
  });

  describe('checkContentAccessViaService', () => {
    it('should return true if monetization service grants access', async () => {
      // Arrange
      mockMonetizationIntegration.checkContentAccess.mockResolvedValue({
        hasAccess: true,
        reason: null,
      });

      // Act
      const result = await service.checkContentAccessViaService(
        'user-1',
        AccessLevel.TIER_1,
      );

      // Assert
      expect(result).toBe(true);
      expect(mockMonetizationIntegration.checkContentAccess).toHaveBeenCalledWith(
        'user-1',
        AccessLevel.TIER_1,
      );
    });

    it('should return false if monetization service denies access', async () => {
      // Arrange
      mockMonetizationIntegration.checkContentAccess.mockResolvedValue({
        hasAccess: false,
        reason: 'Insufficient membership level',
      });

      // Act
      const result = await service.checkContentAccessViaService(
        'user-1',
        AccessLevel.TIER_2,
      );

      // Assert
      expect(result).toBe(false);
    });
  });

  describe('validateAccessViaService', () => {
    it('should not throw if monetization service grants access', async () => {
      // Arrange
      mockMonetizationIntegration.checkContentAccess.mockResolvedValue({
        hasAccess: true,
        reason: null,
      });

      // Act & Assert
      await expect(
        service.validateAccessViaService('user-1', AccessLevel.TIER_1),
      ).resolves.not.toThrow();
    });

    it('should throw ForbiddenException if monetization service denies access', async () => {
      // Arrange
      mockMonetizationIntegration.checkContentAccess.mockResolvedValue({
        hasAccess: false,
        reason: 'Subscription expired',
      });

      // Act & Assert
      await expect(
        service.validateAccessViaService('user-1', AccessLevel.TIER_2),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should use custom reason from monetization service', async () => {
      // Arrange
      const customReason = 'Your subscription has expired';
      mockMonetizationIntegration.checkContentAccess.mockResolvedValue({
        hasAccess: false,
        reason: customReason,
      });

      // Act & Assert
      try {
        await service.validateAccessViaService('user-1', AccessLevel.TIER_2);
        fail('Should have thrown ForbiddenException');
      } catch (error) {
        expect(error).toBeInstanceOf(ForbiddenException);
        expect(error.message).toBe(customReason);
      }
    });

    it('should use default message if no reason provided', async () => {
      // Arrange
      mockMonetizationIntegration.checkContentAccess.mockResolvedValue({
        hasAccess: false,
        reason: null,
      });

      // Act & Assert
      try {
        await service.validateAccessViaService('user-1', AccessLevel.TIER_2);
        fail('Should have thrown ForbiddenException');
      } catch (error) {
        expect(error).toBeInstanceOf(ForbiddenException);
        expect(error.message).toContain('白银会员');
      }
    });
  });

  describe('membership level hierarchy', () => {
    it('should respect membership level hierarchy for all access levels', () => {
      const testMatrix = [
        // [accessLevel, membershipLevel, isAuthenticated, expectedResult]
        [AccessLevel.PUBLIC, 0, false, true],
        [AccessLevel.PUBLIC, 1, true, true],
        [AccessLevel.PAID, 0, true, false],
        [AccessLevel.PAID, 1, true, true],
        [AccessLevel.PAID, 2, true, true],
        [AccessLevel.PAID, 3, true, true],
        [AccessLevel.TIER_1, 0, true, false],
        [AccessLevel.TIER_1, 1, true, true],
        [AccessLevel.TIER_1, 2, true, true],
        [AccessLevel.TIER_1, 3, true, true],
        [AccessLevel.TIER_2, 1, true, false],
        [AccessLevel.TIER_2, 2, true, true],
        [AccessLevel.TIER_2, 3, true, true],
        [AccessLevel.TIER_3, 1, true, false],
        [AccessLevel.TIER_3, 2, true, false],
        [AccessLevel.TIER_3, 3, true, true],
      ];

      testMatrix.forEach(([accessLevel, membershipLevel, isAuthenticated, expected]) => {
        const result = service.canAccessContent(
          accessLevel as AccessLevel,
          membershipLevel as number,
          isAuthenticated as boolean,
        );
        expect(result).toBe(expected);
      });
    });
  });
});
