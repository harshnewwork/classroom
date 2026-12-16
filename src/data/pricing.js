// ─── Mentors Studio Pricing Data & Configuration ─────────────────────
import { getOfferDateStatus } from './earlyBird';

export const EDUCATOR_TYPES = [
  { id: 'adult',  label: 'Adult Educators',  baseRate: 250, desc: 'Starting from ₹212.50 to ₹250 / seat / session (55 min)' },
  { id: 'school', label: 'School Educators', baseRate: 200, desc: 'Starting from ₹170 to ₹200 / seat / session (55 min)' },
];

export const PACKAGES = [
  {
    id: 'starter',
    label: 'Starter',
    sessions: 24,
    months: 2,
    durationLabel: '2 months',
    discount: 0,
    discountLabel: 'No discount',
    depositPercent: 30,
    depositRate: 0.30,
    depositLabel: '30% refundable deposit',
    rates: {
      school: 200,
      adult: 250,
    },
    hasFreeLocker: false,
  },
  {
    id: 'growth',
    label: 'Growth',
    sessions: 60,
    months: 3,
    durationLabel: '3 months',
    discount: 0.05,
    discountLabel: '5% off',
    depositPercent: 25,
    depositRate: 0.25,
    depositLabel: '25% refundable deposit',
    rates: {
      school: 190,
      adult: 237.50,
    },
    hasFreeLocker: false,
  },
  {
    id: 'pro',
    label: 'Pro',
    sessions: 140,
    months: 6,
    durationLabel: '6 months',
    discount: 0.10,
    discountLabel: '10% off',
    depositPercent: 20,
    depositRate: 0.20,
    depositLabel: '20% refundable deposit',
    rates: {
      school: 180,
      adult: 225,
    },
    hasFreeLocker: false,
  },
  {
    id: 'elite',
    label: 'Elite',
    badge: 'Best Value',
    sessions: 240,
    months: 12,
    durationLabel: '12 months',
    discount: 0.15,
    discountLabel: '15% off',
    depositPercent: 15,
    depositRate: 0.15,
    depositLabel: '15% refundable deposit + Free locker',
    rates: {
      school: 170,
      adult: 212.50,
    },
    hasFreeLocker: true,
  },
];

export const GST_RATE = 0.18;
export const MIN_BILLABLE_PCT = 0.8; // 80% of cabin capacity, rounded to nearest seat

/**
 * Calculate minimum billable seats for a given cabin capacity.
 * Rule: round(capacity × 80%), except the 26-seat Lotus which bills a minimum of 20.
 * Examples: 4 → 3, 8 → 6, 12 → 10, 26 → 20 seats minimum
 */
export function getMinBillable(cabinCapacity) {
  if (Number(cabinCapacity) === 26) return 20;
  return Math.round(cabinCapacity * MIN_BILLABLE_PCT);
}

/**
 * Calculate full pricing breakdown.
 *
 * Applies the single larger discount when package and Early Bird are both selected:
 * - Package discount applies to base rate (Starter: 0%, Growth: 5%, Pro: 10%, Elite: 15%).
 * - Early Bird discount applies 30% off.
 * - Package sessions, duration, and deposit rates still come from the selected package.
 */
export function calculatePricing({
  educatorType,
  cabinCapacity,
  packageId,
  numStudents,
  discountType,
  applyPackageDiscount = true,
  applyEarlyBird = false,
}) {
  const eduKey = educatorType === 'school' ? 'school' : 'adult';
  const educator = EDUCATOR_TYPES.find(e => e.id === eduKey) || EDUCATOR_TYPES[0];
  const pkg      = PACKAGES.find(p => p.id === packageId) || PACKAGES[0];
  if (!educator || !pkg || !cabinCapacity) return null;

  const cap         = Number(cabinCapacity);
  const students    = Number(numStudents) || 0;
  const minBillable = getMinBillable(cap);

  // Seats billed = max(minBillable, actual students), capped at cabin capacity
  const seatsForBilling = Math.min(Math.max(minBillable, students), cap);

  // Reconcile discountType flag for backward compatibility
  let hasPkg = applyPackageDiscount;
  let hasEB  = applyEarlyBird;

  if (discountType === 'both') {
    hasPkg = true;
    hasEB = true;
  } else if (discountType === 'earlybird') {
    hasEB = true;
    if (applyPackageDiscount === undefined) hasPkg = false;
  } else if (discountType === 'package') {
    hasPkg = true;
    hasEB = false;
  } else if (discountType === 'none') {
    hasPkg = false;
    hasEB = false;
  }

  const baseRate = educator.baseRate;

  // Rate determination:
  // 1. Package tier rate if hasPkg, else baseRate
  const packageRate = hasPkg ? pkg.rates[eduKey] : baseRate;
  const activeTier = getOfferDateStatus().tier;
  const earlyBirdRate = hasEB && activeTier ? baseRate * (1 - activeTier.rate) : baseRate;
  const ratePerSeat = Number(Math.min(packageRate, earlyBirdRate).toFixed(2));

  const perSession     = seatsForBilling * ratePerSeat;
  const costPerStudent = students > 0 ? perSession / students : 0;

  const packageSessions = pkg.sessions;
  const packageSubtotal = perSession * packageSessions;
  const gst             = packageSubtotal * GST_RATE;
  const securityDeposit = packageSubtotal * pkg.depositRate;
  const totalWithGst    = packageSubtotal + gst + securityDeposit;

  // Base undiscounted comparison
  const baseSubtotal    = seatsForBilling * baseRate * packageSessions;
  const savingsVsBase   = baseSubtotal - packageSubtotal;

  // Format descriptive label
  let discountLabel = 'No discount';
  let activeDiscountType = 'none';

  if (hasPkg && hasEB && earlyBirdRate < packageRate) {
    activeDiscountType = 'earlybird';
    discountLabel = `${activeTier?.percent ?? 30}% off (Early Bird)`;
  } else if (hasPkg && hasEB) {
    activeDiscountType = 'package';
    discountLabel = pkg.discountLabel;
  } else if (hasEB) {
    activeDiscountType = 'earlybird';
    discountLabel = '30% off (Early Bird)';
  } else if (hasPkg) {
    activeDiscountType = 'package';
    discountLabel = pkg.discountLabel;
  }

  return {
    minBillable,
    seatsForBilling,
    ratePerSeat,
    baseRate,
    discountedRate: ratePerSeat, // alias for consistency
    effectiveRate: ratePerSeat,
    perSession,
    costPerStudent,
    packageSessions,
    packageSubtotal,
    packageTotal: packageSubtotal, // alias for backwards compatibility
    gst,
    securityDeposit,
    totalWithGst,
    depositPercent: pkg.depositPercent,
    depositRate:    pkg.depositRate,
    depositLabel:   pkg.depositLabel,
    discount:       1 - (ratePerSeat / baseRate),
    discountLabel,
    discountType:   activeDiscountType,
    hasPackageDiscount: hasPkg,
    hasEarlyBird:   hasEB,
    label:          pkg.label,
    months:         pkg.months,
    durationLabel:  pkg.durationLabel,
    hasFreeLocker:  pkg.hasFreeLocker,
    baseSubtotal,
    savingsVsBase,
  };
}
