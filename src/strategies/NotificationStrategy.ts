import { NotificationResult } from '../types/notification';

export interface NotificationStrategy {
  send(recipient: string, message: string, subject?: string): Promise<NotificationResult>;
}