import { NotificationStrategy } from './NotificationStrategy';
import { sendEmailNotification } from '../services/emailService';

export class EmailNotificationStrategy implements NotificationStrategy {
  async send(recipient: string, message: string): Promise<boolean> {
    console.log(`[STRATEGY: EMAIL] A disparar e-mail para ${recipient}...`);
    
    const result = await sendEmailNotification(
      recipient,
      'Alerta HemoApp - Doação de Sangue',
      message
    );

    return result.success;
  }
}