import { BloodType } from '@prisma/client';

export interface DonationData {
  userId: string;
  bloodType: BloodType;
  quantity: number;
}

export interface DonationObserver {
  update(data: DonationData): Promise<void>;
}