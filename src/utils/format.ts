export const formatCurrency = (amount: number | string | undefined | null): string => {
  if (amount === undefined || amount === null) return "0 SO'M";
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  if (isNaN(num)) return "0 SO'M";
  
  // So'm is usually an integer, but if decimals are needed, we can adjust.
  // Using toLocaleString adds thousand separators.
  return `${num.toLocaleString("uz-UZ")} SO'M`;
};
