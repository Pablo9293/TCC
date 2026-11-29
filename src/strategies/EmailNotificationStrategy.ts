import { NotificationStrategy } from './NotificationStrategy';
import { NotificationResult } from '../types/notification';
import { sendEmailNotification } from '../services/emailService';

export class EmailNotificationStrategy implements NotificationStrategy {
  async send(recipient: string, message: string, subject = 'Alerta HemoApp - Doação de Sangue'): Promise<NotificationResult> {
    console.log(`[STRATEGY: EMAIL] Disparando e-mail para ${recipient}...`);

    const result = await sendEmailNotification(recipient, subject, message);

    return { success: result.success, previewUrl: result.previewUrl || null };
  }
}