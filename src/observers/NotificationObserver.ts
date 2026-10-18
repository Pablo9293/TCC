import { DonationObserver, DonationData } from './DonationObserver';
import { prisma } from '../lib/prisma';
import { NotificationContext } from '../strategies/NotificationContext';
import { EmailNotificationStrategy } from '../strategies/EmailNotificationStrategy';
import { WhatsAppNotificationStrategy } from '../strategies/WhatsAppNotificationStrategy';
import { SMSNotificationStrategy } from '../strategies/SMSNotificationStrategy';
import { NotificationStrategy } from '../strategies/NotificationStrategy';

export class NotificationObserver implements DonationObserver {
  async update(data: DonationData): Promise<void> {
    const user = await prisma.user.findUnique({ where: { id: data.userId } });

    if (!user) return;

    // Normaliza o canal com trim() e toUpperCase() para evitar falhas por espaços ou formatação
    const rawChannel = user.preferredChannel || 'EMAIL';
    const channel = rawChannel.toString().trim().toUpperCase();

    let strategy: NotificationStrategy;

    switch (channel) {
      case 'WHATSAPP':
        strategy = new WhatsAppNotificationStrategy();
        break;
      case 'SMS':
        strategy = new SMSNotificationStrategy();
        break;
      case 'EMAIL':
      default:
        strategy = new EmailNotificationStrategy();
        break;
    }

    const context = new NotificationContext(strategy);
    
    // Define o destino com base no canal escolhido
    const destination = channel === 'EMAIL' ? user.email : (user.phone || user.email);
    const message = `Olá, ${user.name}! Obrigado por doar sangue (Tipo ${data.bloodType.replace('_', ' ')}). Seu gesto salva vidas!`;

    console.log(`[OBSERVER: NOTIFICATION] Canal preferencial do usuário [${user.name}]: ${channel}`);
    await context.executeNotification(destination, message);
  }
}