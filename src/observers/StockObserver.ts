import { DonationObserver, DonationData } from './DonationObserver';
import { StockService } from '../services/StockService';

export class StockObserver implements DonationObserver {
  private stockService = new StockService();

  async update(data: DonationData): Promise<void> {
    console.log(`[OBSERVER: STOCK] Atualizando estoque para ${data.bloodType}...`);
    await this.stockService.addBags(data.bloodType, data.quantity);
    console.log(`[OBSERVER: STOCK] +${data.quantity} bolsa(s) adicionadas ao estoque.`);
  }
}