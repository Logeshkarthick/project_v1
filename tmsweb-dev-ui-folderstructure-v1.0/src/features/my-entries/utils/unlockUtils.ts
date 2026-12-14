import { UnlockConfig } from '@/services/my_entries/MyEntriesService';

export function calculateUnlockExpiry(
  unlockStart: string | Date,
  cfg: UnlockConfig
): Date {
  const start = new Date(unlockStart);
  const expiry = new Date(start);

  expiry.setDate(expiry.getDate() + cfg.validityDays);
  expiry.setHours(expiry.getHours() + cfg.validityHours);

  return expiry;
}

export function getRemainingUnlockTime(expiry: Date): {
  expired: boolean;
  label: string;
} {
  const now = new Date();
  const diffMs = expiry.getTime() - now.getTime();

  if (diffMs <= 0) {
    return { expired: true, label: 'Expired' };
  }

  const totalMinutes = Math.floor(diffMs / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  return {
    expired: false,
    label:
      hours > 0
        ? `${hours}h ${minutes}m left`
        : `${minutes}m left`,
  };
}