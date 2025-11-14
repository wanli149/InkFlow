import { Test, TestingModule } from '@nestjs/testing';
import { OrderService } from '../order.service';
import { PrismaService } from '../../prisma/prisma.service';
import { PaymentGatewayService } from '../../payment/payment-gateway.service';
import { OrderStateService } from '../order-state.service';

describe('OrderService', () => {
  let service: OrderService;
  let prismaService: PrismaService;
  let paymentGatewayService: PaymentGatewayService;
  let orderStateService: OrderStateService;

  const mockOrder = {
    id: 'order-1',
    userId: 'user-1',
    amount: 99.99,
    status: 'PENDING',
    paymentMethod: 'WECHAT',
    paymentUrl: 'https://payment.url',
    externalOrderId: 'ext-order-1',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrderService,
        {
          provide: PrismaService,
          useValue: {
            order: {
              create: jest.fn(),
              findUnique: jest.fn(),
              update: jest.fn(),
            },
            $transaction: jest.fn((callback) => callback(prismaService)),
          },
        },
        {
          provide: PaymentGatewayService,
          useValue: {
            createPayment: jest.fn(),
            verifyCallback: jest.fn(),
          },
        },
        {
          provide: OrderStateService,
          useValue: {
            transitionTo: jest.fn(),
            canTransition: jest.fn(),
            canPay: jest.fn(),
            validateTransition: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<OrderService>(OrderService);
    prismaService = module.get<PrismaService>(PrismaService);
    paymentGatewayService = module.get<PaymentGatewayService>(PaymentGatewayService);
    orderStateService = module.get<OrderStateService>(OrderStateService);
  });

  describe('createOrder', () => {
    it('应该成功创建订单并生成支付链接', async () => {
      const userId = 'user-1';
      const amount = 99.99;
      const paymentMethod = 'WECHAT';
      const tierId = 'tier-1';

      const paymentResult = {
        paymentUrl: 'https://payment.url',
        qrCodeUrl: null,
        externalOrderId: 'ext-order-1',
      };

      const createdOrder = { ...mockOrder, paymentUrl: null, externalOrderId: null };
      const updatedOrder = { ...mockOrder, paymentUrl: 'https://payment.url', externalOrderId: 'ext-order-1' };

      (prismaService.order.create as jest.Mock).mockResolvedValue(createdOrder);
      (paymentGatewayService.createPayment as jest.Mock).mockResolvedValue(paymentResult);
      (prismaService.order.update as jest.Mock).mockResolvedValue(updatedOrder);

      const result = await service.createOrder(userId, amount, paymentMethod, tierId);

      expect(result).toEqual(updatedOrder);
      expect(prismaService.order.create).toHaveBeenCalled();
      expect(paymentGatewayService.createPayment).toHaveBeenCalledWith(
        createdOrder.id,
        amount,
        paymentMethod,
        userId
      );
      expect(prismaService.order.update).toHaveBeenCalled();
    });
  });

  describe('findById', () => {
    it('应该返回订单详情', async () => {
      const orderId = 'order-1';
      (prismaService.order.findUnique as jest.Mock).mockResolvedValue(mockOrder);

      const result = await service.findById(orderId);

      expect(result).toEqual(mockOrder);
      expect(prismaService.order.findUnique).toHaveBeenCalledWith({
        where: { id: orderId },
      });
    });

    it('应该在订单不存在时抛出错误', async () => {
      const orderId = 'non-existent';
      (prismaService.order.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(service.findById(orderId)).rejects.toThrow('订单不存在');
    });
  });

  describe('markAsPaid', () => {
    it('应该成功标记订单为已支付', async () => {
      const orderId = 'order-1';
      const transactionId = 'txn-1';
      const gatewayResponse = { status: 'SUCCESS' };

      (prismaService.order.findUnique as jest.Mock).mockResolvedValue(mockOrder);
      (orderStateService.canPay as jest.Mock).mockReturnValue(true);
      (prismaService.$transaction as jest.Mock).mockImplementation(async (callback) => {
        return callback({
          order: {
            update: jest.fn().mockResolvedValue({ ...mockOrder, status: 'PAID' }),
          },
          transaction: {
            create: jest.fn(),
          },
        });
      });

      const result = await service.markAsPaid(orderId, transactionId, gatewayResponse);

      expect(result.status).toBe('PAID');
      expect(orderStateService.canPay).toHaveBeenCalledWith(mockOrder.status);
    });
  });
});
