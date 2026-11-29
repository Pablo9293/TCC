import { Request, Response } from 'express';
import { StockService } from '../services/StockService';
import { handleError } from './handleError';

export class StockController {
  constructor(private stockService = new StockService()) {}

  async list(req: Request, res: Response) {
    try {
      return res.json(await this.stockService.listWithStatus());
    } catch (error) {
      return handleError(res, error, 'Erro interno ao buscar o estoque.');
    }
  }
}
