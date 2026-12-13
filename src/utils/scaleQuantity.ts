export function scaleQuantity(
  quantity: number,
  baseServings: number,
  targetServings: number,
): number {
  if (
    !Number.isFinite(quantity) ||
    !Number.isFinite(baseServings) ||
    !Number.isFinite(targetServings) ||
    baseServings <= 0 ||
    targetServings <= 0 ||
    quantity <= 0
  ) {
    return 0;
  }

  const raw = (quantity * targetServings) / baseServings;
  return Math.round(raw * 100) / 100;
}

export function formatQuantity(value: number): string {
  if (!Number.isFinite(value) || value <= 0) {
    return '0';
  }
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}
