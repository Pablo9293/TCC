import { BloodType } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { AppError } from '../errors/AppError';
import { DonationSubject } from '../observers/DonationSubject';
import { StockObserver } from '../observers/StockObserver';
import { NotificationObserver } from '../observers/NotificationObserver';
import { ALL_BLOOD_TYPES } from './StockService';

export class DonationService {
  /** Registra a doação e dispara o Observer (estoque e agradecimento). */
  async register(userId: unknown, bloodType: unknown, quantity: unknown) {
    if (typeof userId !== 'string' || !userId || typeof bloodType !== 'string' || !bloodType) {
      throw new AppError(400, 'userId e bloodType são obrigatórios.');
    }
    if (!(ALL_BLOOD_TYPES as string[]).includes(bloodType)) {
      throw new AppError(400, 'bloodType inválido.');
    }

    const bags = quantity === undefined || quantity === null ? 1 : Number(quantity);
    if (!Number.isInteger(bags) || bags < 1) {
      throw new AppError(400, 'quantity deve ser um inteiro maior ou igual a 1.');
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new AppError(404, 'Usuário não encontrado.');
    }

    const donation = await prisma.donation.create({ data: { userId, donationDate: new Date() } });

    const subject = new DonationSubject();
    subject.subscribe(new StockObserver());
    subject.subscribe(new NotificationObserver());
    await subject.notify({ userId, bloodType: bloodType as BloodType, quantity: bags });

    return donation;
  }
}
