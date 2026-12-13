// Shared display formatters.

const currencyFormatters = new Map();

function currencyFormatter(currency) {
  if (!currencyFormatters.has(currency)) {
    currencyFormatters.set(
      currency,
      new Intl.NumberFormat("en-EG", {
        style: "currency",
        currency,
        maximumFractionDigits: 0,
      })
    );
  }
  return currencyFormatters.get(currency);
}

export function formatPrice(price, currency = "EGP") {
  const value = Number(price);
  if (!Number.isFinite(value)) return "—";
  try {
    return currencyFormatter(currency).format(value);
  } catch {
    return `${currency} ${new Intl.NumberFormat("en-US").format(value)}`;
  }
}

export function formatRent(price, currency = "EGP") {
  return `${formatPrice(price, currency)} /mo`;
}

export function formatArea(areaSqm) {
  const value = Number(areaSqm);
  if (!Number.isFinite(value)) return "—";
  return `${new Intl.NumberFormat("en-US").format(value)} m²`;
}

export function formatCount(value) {
  const n = Number(value);
  return Number.isFinite(n) ? new Intl.NumberFormat("en-US").format(n) : "0";
}

export function formatDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
