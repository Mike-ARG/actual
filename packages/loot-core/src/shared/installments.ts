import type { TransactionEntity } from '#types/models';

import * as monthUtils from './months';

export type InstallmentOptions = {
  count: number;
  firstMonth: 'current' | 'next';
  day: number;
};

export const MAX_INSTALLMENTS = 120;

export function isInstallmentExpense(transaction: TransactionEntity): boolean {
  return (
    Number.isSafeInteger(transaction.amount) &&
    transaction.amount <= -2 &&
    !transaction.transfer_id &&
    !transaction.schedule &&
    !transaction.is_parent &&
    !transaction.is_child &&
    !transaction.parent_id &&
    !transaction.subtransactions?.length &&
    !transaction.starting_balance_flag &&
    !transaction.reconciled &&
    !transaction.imported_id &&
    !transaction.tombstone &&
    monthUtils.isValidYearMonthDay(transaction.date)
  );
}

export function calculateInstallments(
  amount: number,
  date: string,
  { count, firstMonth, day }: InstallmentOptions,
) {
  if (
    !Number.isSafeInteger(amount) ||
    !Number.isInteger(count) ||
    count < 2 ||
    count > MAX_INSTALLMENTS ||
    -amount < count ||
    !Number.isInteger(day) ||
    day < 1 ||
    day > 31 ||
    (firstMonth !== 'current' && firstMonth !== 'next') ||
    !monthUtils.isValidYearMonthDay(date)
  ) {
    throw new RangeError('Invalid installment plan');
  }

  const base = Math.floor(-amount / count);
  const remainder = -amount % count;
  const offset = firstMonth === 'next' ? 1 : 0;
  return Array.from({ length: count }, (_, index) => {
    // Anchor each month to the purchase so February doesn't shift later dates.
    const month = monthUtils.addMonths(date, offset + index);
    const requested = month + '-' + String(day).padStart(2, '0');
    const last = monthUtils.lastDayOfMonth(month);
    const due = requested > last ? last : requested;
    return {
      date: due < date ? date : due,
      amount: -(base + (index < remainder ? 1 : 0)),
    };
  });
}
