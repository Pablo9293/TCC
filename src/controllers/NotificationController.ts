import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { sendEmailNotification } from '../services/emailService';
import { NotificationContext } from '../strategies/NotificationContext';
import { EmailNotificationStrategy } from '../strategies/EmailNotificationStrategy';
import { SMSNotificationStrategy } from '../strategies/SMSNotificationStrategy';
import { WhatsAppNotificationStrategy } from '../strategies/WhatsAppNotificationStrategy';

export class NotificationController {
  async send(req: Request, res: Response) {
    try {
      const { userId, channel, subject, message } = req.body;

      // Validação dos campos obrigatórios
      if (!userId || !message) {
        return res.status(400).json({ 
          error: 'userId e message são obrigatórios.' 
        });
      }

      // Busca o usuário no banco de dados para garantir que ele existe
      const user = await prisma.user.findUnique({
        where: { id: userId }
      });

      if (!user) {
        return res.status(404).json({ error: 'Usuário não encontrado no sistema.' });
      }

      // Se o canal não foi enviado na requisição, usa a preferência cadastrada no banco do usuário
      const selectedChannel = (channel || (user as any).preferredChannel || 'EMAIL').toString().toLowerCase();

      let strategy;
      let recipient = '';
      let previewUrl = null;
      let channelEnum = 'EMAIL';

      // Normalização do canal usando includes para evitar falhas de grafia (ex: "WhatsApp", "WHATSAPP", "whats")
      if (selectedChannel.includes('whats')) {
        strategy = new WhatsAppNotificationStrategy();
        recipient = (user as any).phone || '(53) 99999-9999';
        channelEnum = 'WHATSAPP';
      } else if (selectedChannel.includes('sms')) {
        strategy = new SMSNotificationStrategy();
        recipient = (user as any).phone || '(53) 99999-9999';
        channelEnum = 'SMS';
      } else {
        // Padrão: E-mail
        const emailSubject = subject || 'Aviso do HemoApp';
        strategy = new EmailNotificationStrategy();
        recipient = user.email;
        channelEnum = 'EMAIL';
      }

      const context = new NotificationContext(strategy);

      // Dispara o envio de acordo com o canal resolvido pelo Strategy
      if (channelEnum === 'EMAIL') {
        const emailSubject = subject || 'Convocação para Doação de Sangue';
        const emailResult = await sendEmailNotification(recipient, emailSubject, message);
        previewUrl = emailResult ? emailResult.previewUrl : null;
      } else {
        // Dispara via Strategy de SMS ou WhatsApp (executando o console.log / simulação do serviço)
        await context.executeNotification(recipient, message);
      }

      // Salva o registro da notificação na tabela Notification do banco
      const notification = await prisma.notification.create({
        data: {
          channel: channelEnum as any,
          message: message,
          status: 'SENT',
          userId: user.id
        }
      });

      return res.status(200).json({
        success: true,
        message: `Notificação enviada com sucesso para ${user.name} via ${channelEnum}!`,
        previewUrl,
        notification
      });

    } catch (error) {
      console.error('Erro ao enviar notificação:', error);
      return res.status(500).json({ error: 'Erro interno ao enviar notificação.' });
    }
  }
}