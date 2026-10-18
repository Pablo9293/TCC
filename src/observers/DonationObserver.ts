export interface DonationData {
  userId: string;
  bloodType: string;
  quantity: number;
}

export interface DonationObserver {
  update(data: DonationData): Promise<void>;
}