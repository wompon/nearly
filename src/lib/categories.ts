export const CATEGORIES = [
  "Food",
  "Retail",
  "Services",
  "Fun",
] as const;

export type Category = (typeof CATEGORIES)[number];
