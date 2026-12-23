/**
 * Pure inline validation helpers for Template 2 reservation, event, and contact forms.
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_DIGIT_RE = /\d/g;

export function validateName(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return "Please enter your name.";
  if (trimmed.length < 2) return "Enter at least 2 characters.";
  return null;
}

export function validateEmail(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return "Please enter your email address.";
  if (!EMAIL_RE.test(trimmed)) return "Enter a valid email address (e.g. name@domain.com).";
  return null;
}

export function validatePhone(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return "Please enter a phone number.";
  const digits = trimmed.match(PHONE_DIGIT_RE)?.length ?? 0;
  if (digits < 7) return "Enter a complete phone number.";
  return null;
}

export function validateMessage(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return "Please write a short message.";
  if (trimmed.length < 8) return "Add a little more detail so our team can help.";
  return null;
}

export function validateGuestCount(
  value: string,
  min = 8,
  max = 90
): string | null {
  const num = Number(value);
  if (!value.trim() || !Number.isFinite(num) || !Number.isInteger(num)) {
    return "Enter a whole number of guests.";
  }
  if (num < min || num > max) {
    return `Enter between ${min} and ${max} guests.`;
  }
  return null;
}
