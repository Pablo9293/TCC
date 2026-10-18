import { DonationObserver, DonationData } from './DonationObserver';

export class DonationSubject {
  private observers: DonationObserver[] = [];

  public subscribe(observer: DonationObserver): void {
    this.observers.push(observer);
  }

  public unsubscribe(observer: DonationObserver): void {
    this.observers = this.observers.filter(obs => obs !== observer);
  }

  public async notify(data: DonationData): Promise<void> {
    for (const observer of this.observers) {
      await observer.update(data);
    }
  }
}