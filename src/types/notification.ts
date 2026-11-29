export const NOTIFICATION_CHANNELS = ['EMAIL', 'SMS', 'WHATSAPP'] as const;

export type NotificationChannel = (typeof NOTIFICATION_CHANNELS)[number];

/** Normaliza um valor livre (ex.: "whatsapp ", "Sms") para um canal válido, ou undefined. */
export function parseChannel(raw: unknown): NotificationChannel | undefined {
  if (typeof raw !== 'string') return undefined;
  const value = raw.trim().toUpperCase();
  return (NOTIFICATION_CHANNELS as readonly string[]).includes(value)
    ? (value as NotificationChannel)
    : undefined;
}

export interface NotificationResult {
  success: boolean;
  previewUrl?: string | null;
}
