import "server-only";

import { BillingStatus, Prisma } from "@prisma/client";

const ZERO = new Prisma.Decimal("0.00");

export const terminalBillingStatuses: readonly BillingStatus[] = [
  BillingStatus.PAID,
  BillingStatus.VOID,
] as const;

export function isTerminalBillingStatus(status: BillingStatus) {
  return terminalBillingStatuses.includes(status);
}

export function canEditBillingRecord(status: BillingStatus) {
  return status === BillingStatus.DRAFT;
}

export function canUpdateBillingPayment(status: BillingStatus) {
  return (
    status === BillingStatus.ISSUED ||
    status === BillingStatus.PARTIALLY_PAID
  );
}

export function getPaymentStatus(input: {
  currentStatus: BillingStatus;
  totalAmount: Prisma.Decimal;
  amountPaid: Prisma.Decimal;
}): BillingStatus {
  if (input.currentStatus === BillingStatus.VOID) {
    return BillingStatus.VOID;
  }

  if (input.currentStatus === BillingStatus.PAID) {
    return BillingStatus.PAID;
  }

  if (input.amountPaid.equals(ZERO)) {
    return BillingStatus.ISSUED;
  }

  if (input.amountPaid.greaterThanOrEqualTo(input.totalAmount)) {
    return BillingStatus.PAID;
  }

  return BillingStatus.PARTIALLY_PAID;
}
