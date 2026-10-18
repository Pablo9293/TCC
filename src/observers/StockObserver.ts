import { DonationObserver, DonationData } from './DonationObserver';
import { prisma } from '../lib/prisma';

export class StockObserver implements DonationObserver {
  async update(data: DonationData): Promise<void> {
    console.log(`[OBSERVER: STOCK] Atualizando estoque para ${data.bloodType}...`);
    
    await prisma.stock.upsert({
      where: { bloodType: data.bloodType as any },
      update: { quantity: { increment: data.quantity } },
      create: { bloodType: data.bloodType as any, quantity: data.quantity }
    });

    console.log(`[OBSERVER: STOCK] +${data.quantity} bolsa(s) adicionadas ao estoque.`);
  }
}