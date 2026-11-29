import { NotificationStrategy } from './NotificationStrategy';
import { NotificationResult } from '../types/notification';

export class SMSNotificationStrategy implements NotificationStrategy {
  async send(recipient: string, message: string): Promise<NotificationResult> {
    try {
      // Simulação do envio via gateway de SMS (não há provedor real integrado)
      console.log(`[STRATEGY: SMS] Iniciando disparo para o número: ${recipient}`);
      console.log(`--------------------------------------------------`);
      console.log(`💬 ${message}`);
      console.log(`--------------------------------------------------`);
      console.log(`[STRATEGY: SMS] Envio simulado concluído.`);

      return { success: true };
    } catch (error) {
      console.error('[STRATEGY: SMS] Erro ao enviar mensagem via SMS:', error);
      return { success: false };
    }
  }
}