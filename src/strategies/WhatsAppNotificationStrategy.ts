import { NotificationStrategy } from './NotificationStrategy';
import { NotificationResult } from '../types/notification';

export class WhatsAppNotificationStrategy implements NotificationStrategy {
  async send(recipient: string, message: string): Promise<NotificationResult> {
    try {
      // Simulação do envio via WhatsApp (não há provedor real integrado)
      console.log(`[STRATEGY: WHATSAPP] Iniciando disparo para o número: ${recipient}`);
      console.log(`--------------------------------------------------`);
      console.log(`📱 ${message}`);
      console.log(`--------------------------------------------------`);
      console.log(`[STRATEGY: WHATSAPP] Envio simulado concluído.`);

      return { success: true };
    } catch (error) {
      console.error('[STRATEGY: WHATSAPP] Erro ao enviar mensagem via WhatsApp:', error);
      return { success: false };
    }
  }
}