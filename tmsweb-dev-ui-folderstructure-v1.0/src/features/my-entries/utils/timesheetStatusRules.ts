export function normalizeStatus(status?: string): string {
  return (status ?? '').toUpperCase();
}

export function canEditDay(status?: string): boolean {
  const S = normalizeStatus(status);

  return (
    S.endsWith('_REJECTED') || 
    S === 'UNLOCKED'||
    S == 'PENDING'
  );
}
export const getStatusFlags = (
  dayStatus?: string,
  entryStatus?: string
) => {
  const S = normalizeStatus(
    dayStatus ??
      (entryStatus === 'FULLY_APPROVED'
        ? 'APPROVED'
        : entryStatus)
  );

  const isApproved  = S === 'APPROVED' || S === 'FULLY_APPROVED';
  const isRejected  = S.endsWith('_REJECTED');   // ✅ L1–L5
  const isPending   = S.endsWith('_PENDING') || S === 'PENDING';
  const isUnlocked  = S === 'UNLOCKED';
  const isLocked    = S === 'LOCKED';

  return {
    status: S,
    isApproved,
    isRejected,
    isPending,
    isUnlocked,
    isLocked,
  };
};
export function getDayColumnClass(status?: string): string {
  const S = normalizeStatus(status);

  if (S === 'FULLY_APPROVED' || S === 'APPROVED') {
    return 'col-approved';
  }

  if (S.endsWith('_REJECTED')) {
    return 'col-rejected';
  }

  if (S.endsWith('_PENDING')) {
    return 'col-pending';
  }
   if (S === "UNLOCKED") return "col-unlocked";

  return 'col-default';
}

export function getDayStatusTooltip(status?: string): string {
  const S = normalizeStatus(status);

  if (S === 'FULLY_APPROVED' || S === 'APPROVED') {
    return 'Approved';
  }

  if (S.endsWith('_REJECTED')) {
    const level = S.split('_')[0]; 
    return `Rejected by ${level} approver`;
  }

  if (S.endsWith('_PENDING')) {
    const level = S.split('_')[0];
    return `Pending ${level} approval`;
  }
   if (S === "UNLOCKED") return "Unlocked";

  return S.replaceAll('_', ' ');
}
