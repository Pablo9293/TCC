import { prisma } from '../lib/prisma';
import { AppError } from '../errors/AppError';
import { NotificationChannel, NotificationResult, parseChannel } from '../types/notification';
import { NotificationContext } from '../strategies/NotificationContext';
import { createStrategy } from '../strategies/strategyRegistry';

export interface SendNotificationInput {
  userId: string;
  message: string;
  channel?: unknown;
  subject?: string;
}

export interface SendNotificationOutput {
  userName: string;
  channel: NotificationChannel;
  result: NotificationResult;
  notificationId: string;
}

/**
 * Responsabilidades: validar usuário e canal, resolver o destinatário,
 * delegar o envio ao Strategy e registrar o histórico em Notification.
 */
export class NotificationService {
  async send(input: SendNotificationInput): Promise<SendNotificationOutput> {
    const { userId, message, subject } = input;

    if (!userId || !message) {
      throw new AppError(400, 'userId e message são obrigatórios.');
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new AppError(404, 'Usuário não encontrado no sistema.');
    }

    // Canal informado na requisição; se ausente, a preferência cadastrada; por fim, e-mail.
    const requested = input.channel === undefined || input.channel === null || input.channel === ''
      ? undefined
      : parseChannel(input.channel);
    if (input.channel && !requested) {
      throw new AppError(400, 'Canal inválido. Use EMAIL, SMS ou WHATSAPP.');
    }
    const channel: NotificationChannel = requested ?? parseChannel(user.preferredChannel) ?? 'EMAIL';

    // Sem dado de contato, o envio é recusado (não há telefone substituto).
    const recipient = channel === 'EMAIL' ? user.email : user.phone;
    if (!recipient) {
      throw new AppError(400, `O usuário ${user.name} não possui contato cadastrado para o canal ${channel}.`);
    }

    const context = new NotificationContext(createStrategy(channel));
    const result = await context.executeNotification(recipient, message, subject);

    const notification = await prisma.notification.create({
      data: {
        channel,
        message,
        status: result.success ? 'SENT' : 'FAILED',
        userId: user.id
      }
    });

    return { userName: user.name, channel, result, notificationId: notification.id };
  }
}
