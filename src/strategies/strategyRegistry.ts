import { NotificationStrategy } from './NotificationStrategy';
import { EmailNotificationStrategy } from './EmailNotificationStrategy';
import { SMSNotificationStrategy } from './SMSNotificationStrategy';
import { WhatsAppNotificationStrategy } from './WhatsAppNotificationStrategy';
import { NotificationChannel } from '../types/notification';

/**
 * Ponto único de associação entre canal e estratégia.
 * Um novo canal exige uma nova classe Strategy, a inclusão do canal em
 * NOTIFICATION_CHANNELS e uma entrada neste registro.
 */
const registry: Record<NotificationChannel, () => NotificationStrategy> = {
  EMAIL: () => new EmailNotificationStrategy(),
  SMS: () => new SMSNotificationStrategy(),
  WHATSAPP: () => new WhatsAppNotificationStrategy()
};

export function createStrategy(channel: NotificationChannel): NotificationStrategy {
  return registry[channel]();
}
