import { NotificationStrategy } from './NotificationStrategy';
import { NotificationResult } from '../types/notification';

export class NotificationContext {
  private strategy: NotificationStrategy;

  constructor(strategy: NotificationStrategy) {
    this.strategy = strategy;
  }

  public setStrategy(strategy: NotificationStrategy) {
    this.strategy = strategy;
  }

  public async executeNotification(recipient: string, message: string, subject?: string): Promise<NotificationResult> {
    return await this.strategy.send(recipient, message, subject);
  }
}