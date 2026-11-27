import { parsePhoneNumberWithError } from 'libphonenumber-js';

export function normalizePhone(phone: string): string {
  return parsePhoneNumberWithError(phone, 'PL').number;
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}
