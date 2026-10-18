import { NotificationStrategy } from './NotificationStrategy';

export class SMSNotificationStrategy implements NotificationStrategy {
  async send(recipient: string, message: string): Promise<boolean> {
    try {
      // Simulação do envio via Gateway de SMS
      console.log(`[STRATEGY: SMS] Iniciando disparo para o número: ${recipient}`);
      console.log(`--------------------------------------------------`);
      console.log(`💬 ${message}`);
      console.log(`--------------------------------------------------`);
      console.log(`[STRATEGY: SMS] Mensagem enviada com sucesso! ✅`);

      return true;
    } catch (error) {
      console.error("[STRATEGY: SMS] Erro ao enviar mensagem via SMS:", error);
      return false;
    }
  }
}