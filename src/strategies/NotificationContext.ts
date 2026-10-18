import { NotificationStrategy } from './NotificationStrategy';

export class NotificationContext {
  private strategy: NotificationStrategy;

  constructor(strategy: NotificationStrategy) {
    this.strategy = strategy;
  }

  public setStrategy(strategy: NotificationStrategy) {
    this.strategy = strategy;
  }

  public async executeNotification(recipient: string, message: string): Promise<boolean> {
    return await this.strategy.send(recipient, message);
  }
}