import "server-only";

import { Prisma } from "@prisma/client";

const ZERO = new Prisma.Decimal("0.00");

type BillingCalculationInput = {
  lineItems: Array<{
    description: string;
    quantity: string;
    unitPrice: string;
    sortOrder?: number;
  }>;
  discountAmount: string;
  taxAmount: string;
  amountPaid?: string;
};

type CalculatedBillingLineItem = {
  description: string;
  quantity: Prisma.Decimal;
  unitPrice: Prisma.Decimal;
  lineTotal: Prisma.Decimal;
  sortOrder: number;
};

type BillingTotals = {
  lineItems: CalculatedBillingLineItem[];
  subtotalAmount: Prisma.Decimal;
  discountAmount: Prisma.Decimal;
  taxAmount: Prisma.Decimal;
  totalAmount: Prisma.Decimal;
  amountPaid: Prisma.Decimal;
  balanceDue: Prisma.Decimal;
};

function toBillingDecimal(value: string) {
  return new Prisma.Decimal(value).toDecimalPlaces(2);
}

function assertNonNegative(value: Prisma.Decimal) {
  if (value.lessThan(ZERO)) {
    throw new Error("Billing amounts cannot be negative.");
  }
}

export function calculateBillingTotals(
  input: BillingCalculationInput,
): BillingTotals {
  if (input.lineItems.length === 0) {
    throw new Error("Billing records require at least one line item.");
  }

  const lineItems = input.lineItems.map((lineItem, index) => {
    const quantity = toBillingDecimal(lineItem.quantity);
    const unitPrice = toBillingDecimal(lineItem.unitPrice);

    if (quantity.lessThanOrEqualTo(ZERO)) {
      throw new Error("Billing amounts cannot be negative.");
    }

    assertNonNegative(unitPrice);

    const lineTotal = quantity.mul(unitPrice).toDecimalPlaces(2);
    assertNonNegative(lineTotal);

    return {
      description: lineItem.description,
      quantity,
      unitPrice,
      lineTotal,
      sortOrder: lineItem.sortOrder ?? index + 1,
    };
  });

  const subtotalAmount = lineItems
    .reduce((total, lineItem) => total.plus(lineItem.lineTotal), ZERO)
    .toDecimalPlaces(2);
  const discountAmount = toBillingDecimal(input.discountAmount);
  const taxAmount = toBillingDecimal(input.taxAmount);
  const amountPaid = toBillingDecimal(input.amountPaid ?? "0.00");

  assertNonNegative(subtotalAmount);
  assertNonNegative(discountAmount);
  assertNonNegative(taxAmount);
  assertNonNegative(amountPaid);

  const totalAmount = subtotalAmount
    .minus(discountAmount)
    .plus(taxAmount)
    .toDecimalPlaces(2);

  assertNonNegative(totalAmount);

  if (amountPaid.greaterThan(totalAmount)) {
    throw new Error("Amount paid cannot exceed total amount.");
  }

  const balanceDue = totalAmount.minus(amountPaid).toDecimalPlaces(2);
  assertNonNegative(balanceDue);

  return {
    lineItems,
    subtotalAmount,
    discountAmount,
    taxAmount,
    totalAmount,
    amountPaid,
    balanceDue,
  };
}
