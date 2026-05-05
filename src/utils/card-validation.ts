import type { CardBrand } from '@/data/payment-methods';

/**
 * Luhn algorithm: validates that a card number is mathematically valid.
 * Doesn't validate that the card exists or is active — only structural validity.
 */
export function isValidLuhn(cardNumber: string): boolean {
  const digits = cardNumber.replace(/\s/g, '');
  if (digits.length < 13 || digits.length > 19) return false;
  if (!/^\d+$/.test(digits)) return false;

  let sum = 0;
  let shouldDouble = false;

  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = parseInt(digits[i] ?? '0', 10);

    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }

    sum += digit;
    shouldDouble = !shouldDouble;
  }

  return sum % 10 === 0;
}

/**
 * Detect card brand from the first digits (BIN).
 * Returns 'otro' if no brand matches.
 */
export function detectCardBrand(cardNumber: string): CardBrand {
  const digits = cardNumber.replace(/\s/g, '');

  if (/^4/.test(digits)) return 'visa';
  if (/^5[1-5]/.test(digits)) return 'mastercard';
  if (/^2[2-7]/.test(digits)) return 'mastercard';
  if (/^3[47]/.test(digits)) return 'amex';
  if (/^3(?:0[0-5]|[68])/.test(digits)) return 'diners';

  return 'otro';
}

/**
 * Validates expiry date is in the future.
 * Month: 1-12. Year: 2-digit (e.g., 26 = 2026).
 */
export function isValidExpiry(month: number, year: number): boolean {
  if (month < 1 || month > 12) return false;
  if (year < 0 || year > 99) return false;

  const fullYear = 2000 + year;
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  if (fullYear < currentYear) return false;
  if (fullYear === currentYear && month < currentMonth) return false;

  return true;
}

/**
 * Format card number with spaces every 4 digits for display.
 * Input: "4111111111111111" → Output: "4111 1111 1111 1111"
 */
export function formatCardNumber(value: string): string {
  const digits = value.replace(/\s/g, '').replace(/\D/g, '');
  const groups = digits.match(/.{1,4}/g) ?? [];
  return groups.join(' ');
}

/**
 * Format expiry date as MM/AA.
 * Input: "0526" → Output: "05/26"
 * Input: "5"    → Output: "5"  (waits for second digit)
 */
export function formatExpiry(value: string): string {
  const digits = value.replace(/\D/g, '');
  if (digits.length < 3) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}`;
}
