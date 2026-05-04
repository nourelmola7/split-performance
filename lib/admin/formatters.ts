export function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    currency: "USD",
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
    style: "currency"
  }).format(value);
}

export function formatDisplayDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }).format(new Date(value));
}

export function isRenewalSoon(value: string, windowDays = 10) {
  const now = new Date();
  now.setHours(0, 0, 0, 0);

  const renewalDate = new Date(value);
  renewalDate.setHours(0, 0, 0, 0);

  const diffInDays = Math.ceil(
    (renewalDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
  );

  return diffInDays >= 0 && diffInDays <= windowDays;
}
