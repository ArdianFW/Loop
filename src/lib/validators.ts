export function normalizePhoneInput(value: string) {
  return value.replace(/\D/g, "");
}

export function isValidIndonesianPhone(value: string) {
  return /^(08\d{8,12}|62\d{8,13})$/.test(value);
}
