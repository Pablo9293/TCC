import { BloodType } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { CRITICAL_STOCK_THRESHOLD } from '../config/rules';

export const ALL_BLOOD_TYPES: BloodType[] = [
  'A_POSITIVE', 'A_NEGATIVE', 'B_POSITIVE', 'B_NEGATIVE',
  'AB_POSITIVE', 'AB_NEGATIVE', 'O_POSITIVE', 'O_NEGATIVE'
];

export class StockService {
  /** Retorna todos os tipos sanguíneos, mesmo os sem registro, com o status calculado pelo limiar configurado. */
  async listWithStatus() {
    const existing = await prisma.stock.findMany();

    return ALL_BLOOD_TYPES.map(type => {
      const found = existing.find(s => s.bloodType === type);
      const quantity = found ? found.quantity : 0;
      return {
        id: found ? found.id : `virtual-${type}`,
        bloodType: type,
        quantity,
        status: quantity < CRITICAL_STOCK_THRESHOLD ? 'CRÍTICO' : 'ESTÁVEL'
      };
    });
  }

  async addBags(bloodType: BloodType, quantity: number): Promise<void> {
    await prisma.stock.upsert({
      where: { bloodType },
      update: { quantity: { increment: quantity } },
      create: { bloodType, quantity }
    });
  }
}
