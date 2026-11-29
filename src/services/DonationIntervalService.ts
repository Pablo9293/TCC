import { MIN_INTERVAL_DAYS } from '../config/rules';

export interface DonationIntervalStatus {
  /** true quando o doador nunca doou ou o intervalo mínimo já foi cumprido. */
  intervalCompleted: boolean;
  lastDonationDate: Date | null;
  /** Data estimada para nova doação (última doação + intervalo mínimo); null se nunca doou. */
  estimatedNextDonationDate: Date | null;
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Regra única do intervalo mínimo para nova doação.
 * Usada tanto pelo painel do doador quanto pela listagem do gestor.
 */
export class DonationIntervalService {
  calculate(lastDonation: Date | string | null | undefined, now: Date = new Date()): DonationIntervalStatus {
    if (!lastDonation) {
      return { intervalCompleted: true, lastDonationDate: null, estimatedNextDonationDate: null };
    }

    const last = new Date(lastDonation);
    const estimated = new Date(last.getTime() + MIN_INTERVAL_DAYS * MS_PER_DAY);

    return {
      intervalCompleted: now.getTime() >= estimated.getTime(),
      lastDonationDate: last,
      estimatedNextDonationDate: estimated
    };
  }
}
