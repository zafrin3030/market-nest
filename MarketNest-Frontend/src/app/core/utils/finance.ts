// Finance 1A / 2C / 3A / 4A & GAP-3A / 4A / 5A pure policy calculators
// All money values use integer paisa (1 BDT = 100 paisa) to eliminate floating-point drift.

export const FREE_DELIVERY_MIN_PAISA = 150000; // ৳1,500
export const DEFAULT_RETURN_WINDOW_DAYS = 7; // GAP-12A / FR-082
export const CHECKOUT_RESERVATION_TTL_MIN = 30; // GAP-12A / FR-043

// G-28 platform ceilings (FR-026, FR-036, FR-040, FR-083)
export const CASHIER_DISCOUNT_MAX_PCT = 5;
export const CASHIER_DISCOUNT_MAX_PAISA = 50000; // ৳500
export const MANAGER_DISCOUNT_MAX_PCT = 15;
export const MANAGER_DISCOUNT_MAX_PAISA = 500000; // ৳5,000
export const MANAGER_STOCK_ADJ_MAX_PAISA = 1000000; // ৳10,000
export const REFUND_MANAGER_MAX_PAISA = 100000; // ৳1,000
export const REFUND_COMBO_MAX_PAISA = 2000000; // ৳20,000

// GAP-3A / FR-103 offline POS limits
export const OFFLINE_MAX_HOURS = 12;
export const OFFLINE_MAX_QUEUE_TX = 500;
export const OFFLINE_MAX_QUEUE_PAISA = 20000000; // ৳200,000
export const OFFLINE_MAX_SINGLE_TX_PAISA = 5000000; // ৳50,000

/** Finance 1A: HALF_UP rounding on integer paisa ratio */
export function roundHalfUp(numerator: number): number {
  return Math.floor(numerator + 0.5);
}

export function pctOfPaisa(amountPaisa: number, pct: number): number {
  return roundHalfUp((amountPaisa * pct) / 100);
}

export function formatBdt(paisa: number, showDecimals = false): string {
  const neg = paisa < 0;
  const abs = Math.abs(paisa) / 100;
  const formatted = abs.toLocaleString('en-BD', {
    minimumFractionDigits: showDecimals ? 2 : abs % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  });
  return `${neg ? '-' : ''}৳${formatted}`;
}

/**
 * GAP-4A / FR-030 / FR-036:
 * Discount base = list amount - item promotions (before tax, before delivery, excluding coupon).
 */
export function evaluatePosDiscount(
  listAmountPaisa: number,
  itemPromoPaisa: number,
  requestedManualDiscountPaisa: number,
  role: string
) {
  const discountBasePaisa = Math.max(0, listAmountPaisa - itemPromoPaisa);
  const cashierPctCap = pctOfPaisa(discountBasePaisa, CASHIER_DISCOUNT_MAX_PCT);
  const cashierCapPaisa = Math.min(cashierPctCap, CASHIER_DISCOUNT_MAX_PAISA);
  const managerPctCap = pctOfPaisa(discountBasePaisa, MANAGER_DISCOUNT_MAX_PCT);
  const managerCapPaisa = Math.min(managerPctCap, MANAGER_DISCOUNT_MAX_PAISA);

  let requiredApprover: 'NONE' | 'LOCATION_MANAGER' | 'OWNER' = 'NONE';
  if (requestedManualDiscountPaisa > managerCapPaisa) {
    requiredApprover = 'OWNER';
  } else if (requestedManualDiscountPaisa > cashierCapPaisa) {
    requiredApprover = 'LOCATION_MANAGER';
  }

  const canSelfApprove =
    role === 'OWNER' ||
    (role === 'LOCATION_MANAGER' && requiredApprover !== 'OWNER') ||
    requiredApprover === 'NONE';

  return {
    discountBasePaisa,
    cashierCapPaisa,
    managerCapPaisa,
    requiredApprover,
    needsApproval: !canSelfApprove && requestedManualDiscountPaisa > 0,
  };
}

/**
 * GAP-5A / FR-083:
 * Refund approval tier uses rolling 30-day aggregate per customer+business.
 */
export function evaluateRefundTier(
  prior30DayRefundPaisa: number,
  requestedRefundPaisa: number
): 'LOCATION_MANAGER' | 'MANAGER_PLUS_OWNER' | 'OWNER' {
  const aggregate = prior30DayRefundPaisa + requestedRefundPaisa;
  if (aggregate > REFUND_COMBO_MAX_PAISA) return 'OWNER';
  if (aggregate > REFUND_MANAGER_MAX_PAISA) return 'MANAGER_PLUS_OWNER';
  return 'LOCATION_MANAGER';
}

/** Finance 3A / FR-065: Internal Delivery Personnel 10/90 split */
export function splitInternalDelivery(feePaisa: number) {
  const dmSharePaisa = pctOfPaisa(feePaisa, 10);
  const ownerSharePaisa = feePaisa - dmSharePaisa;
  return { dmSharePaisa, ownerSharePaisa };
}

/** Deterministic tamper-evident chain hash (FR-104 demonstration) */
export function computeAuditHash(prevHash: string, payload: string): string {
  const input = `${prevHash}|${payload}`;
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  const hex =
    (h2 >>> 0).toString(16).padStart(8, '0') +
    (h1 >>> 0).toString(16).padStart(8, '0');
  return `gg_${hex}`;
}

/** GAP-12A / FR-082: Days remaining in return window */
export function getReturnWindowStatus(deliveredAtIso: string | undefined, windowDays: number) {
  if (!deliveredAtIso) return { eligible: false, daysElapsed: 0, daysLeft: 0 };
  const elapsedMs = Date.now() - new Date(deliveredAtIso).getTime();
  const daysElapsed = Math.floor(elapsedMs / (1000 * 60 * 60 * 24));
  const daysLeft = windowDays - daysElapsed;
  return {
    eligible: daysElapsed <= windowDays,
    daysElapsed,
    daysLeft: Math.max(0, daysLeft),
  };
}
