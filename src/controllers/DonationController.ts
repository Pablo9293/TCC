import { Request, Response } from 'express';
import { DonationService } from '../services/DonationService';
import { handleError } from './handleError';

export class DonationController {
  constructor(private donationService = new DonationService()) {}

  async register(req: Request, res: Response) {
    try {
      const { userId, bloodType, quantity } = req.body;
      const donation = await this.donationService.register(userId, bloodType, quantity);
      return res.status(201).json({
        message: 'Doação registrada, estoque atualizado e agradecimento processado.',
        donation
      });
    } catch (error) {
      return handleError(res, error, 'Erro interno ao registrar doação.');
    }
  }
}
