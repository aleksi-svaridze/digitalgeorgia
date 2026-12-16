import type { Currency } from "./constants";

const number = new Intl.NumberFormat("ka-GE", {
  maximumFractionDigits: 0,
  useGrouping: "always",
});

export const formatNumber = (value: number) => number.format(value);

export const formatPrice = (value: number, currency: Currency) =>
  currency === "USD" ? `$${number.format(value)}` : `${number.format(value)} ₾`;
