import { Request, Response } from 'express';
import { NotificationService } from '../services/NotificationService';
import { handleError } from './handleError';

export class NotificationController {
  constructor(private notificationService = new NotificationService()) {}

  async send(req: Request, res: Response) {
    try {
      const { userId, channel, subject, message } = req.body;
      const out = await this.notificationService.send({ userId, channel, subject, message });

      return res.status(200).json({
        success: out.result.success,
        message: `Notificação processada para ${out.userName} via ${out.channel}.`,
        previewUrl: out.result.previewUrl ?? null,
        notificationId: out.notificationId
      });
    } catch (error) {
      return handleError(res, error, 'Erro interno ao enviar notificação.');
    }
  }
}