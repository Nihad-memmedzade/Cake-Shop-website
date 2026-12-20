export function isValidEmail(value: string) {
  const email = value.trim();
  return email.length <= 160 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
