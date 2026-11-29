import { DonationObserver, DonationData } from './DonationObserver';
import { NotificationService } from '../services/NotificationService';
import { prisma } from '../lib/prisma';

export class NotificationObserver implements DonationObserver {
  private notificationService = new NotificationService();

  async update(data: DonationData): Promise<void> {
    const user = await prisma.user.findUnique({ where: { id: data.userId } });
    if (!user) return;

    const message = `Olá, ${user.name}! Obrigado por doar sangue (Tipo ${data.bloodType.replace('_', ' ')}). Seu gesto salva vidas!`;

    try {
      // O canal vem da preferência cadastrada do doador (resolvida pelo serviço).
      await this.notificationService.send({
        userId: user.id,
        message,
        subject: 'Alerta HemoApp - Doação de Sangue'
      });
    } catch (error) {
      // A falha do agradecimento não deve desfazer uma doação já registrada.
      console.error('[OBSERVER: NOTIFICATION] Não foi possível enviar o agradecimento:', error);
    }
  }
}