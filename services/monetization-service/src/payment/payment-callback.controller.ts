import { Controller, Post, Body, Headers, HttpCode, HttpStatus, Logger, BadRequestException } from '@nestjs/common';
import { PaymentCallbackService } from './payment-callback.service';

/**
 * 支付回调控制器
 * 处理来自微信支付和支付宝的异步通知
 */
@Controller('payment/callback')
export class PaymentCallbackController {
  private readonly logger = new Logger(PaymentCallbackController.name);

  constructor(private readonly callbackService: PaymentCallbackService) {}

  /**
   * 微信支付回调
   * POST /payment/callback/wechat
   */
  @Post('wechat')
  @HttpCode(HttpStatus.OK)
  async handleWechatCallback(
    @Body() body: any,
    @Headers() headers: any,
  ): Promise<any> {
    this.logger.log('收到微信支付回调通知');

    try {
      // 验证签名
      const signature = body.sign || headers['wechatpay-signature'];
      const isValid = await this.callbackService.verifyWechatCallback(signature, body);

      if (!isValid) {
        this.logger.error('微信支付回调签名验证失败');
        return this.wechatErrorResponse('签名验证失败');
      }

      // 处理回调
      await this.callbackService.processWechatCallback(body);

      // 返回成功响应（微信支付要求的格式）
      return this.wechatSuccessResponse();
    } catch (error) {
      this.logger.error('处理微信支付回调失败:', error);
      return this.wechatErrorResponse(error instanceof Error ? error.message : String(error));
    }
  }

  /**
   * 支付宝回调
   * POST /payment/callback/alipay
   */
  @Post('alipay')
  @HttpCode(HttpStatus.OK)
  async handleAlipayCallback(@Body() body: any): Promise<string> {
    this.logger.log('收到支付宝回调通知');

    try {
      // 验证签名
      const signature = body.sign;
      const isValid = await this.callbackService.verifyAlipayCallback(signature, body);

      if (!isValid) {
        this.logger.error('支付宝回调签名验证失败');
        return 'fail';
      }

      // 处理回调
      await this.callbackService.processAlipayCallback(body);

      // 返回成功响应（支付宝要求的格式）
      return 'success';
    } catch (error) {
      this.logger.error('处理支付宝回调失败:', error);
      return 'fail';
    }
  }

  /**
   * 微信支付成功响应格式
   */
  private wechatSuccessResponse() {
    return {
      return_code: 'SUCCESS',
      return_msg: 'OK',
    };
  }

  /**
   * 微信支付错误响应格式
   */
  private wechatErrorResponse(message: string) {
    return {
      return_code: 'FAIL',
      return_msg: message,
    };
  }
}
