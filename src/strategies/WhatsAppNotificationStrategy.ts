import { NotificationStrategy } from './NotificationStrategy';

export class WhatsAppNotificationStrategy implements NotificationStrategy {
  async send(recipient: string, message: string): Promise<boolean> {
    try {
      // Simulação profissional do envio via WhatsApp para o projeto
      console.log(`[STRATEGY: WHATSAPP] Iniciando disparo para o número: ${recipient}`);
      console.log(`--------------------------------------------------`);
      console.log(`📱 ${message}`);
      console.log(`--------------------------------------------------`);
      console.log(`[STRATEGY: WHATSAPP] Mensagem enviada com sucesso! ✅`);
      
      return true;
    } catch (error) {
      console.error("[STRATEGY: WHATSAPP] Erro ao enviar mensagem via WhatsApp:", error);
      return false;
    }
  }
}