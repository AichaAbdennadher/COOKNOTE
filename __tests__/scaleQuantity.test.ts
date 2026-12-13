import { formatQuantity, scaleQuantity } from '@/utils/scaleQuantity';

describe('scaleQuantity', () => {
  it('scales ingredient quantities proportionally', () => {
    expect(scaleQuantity(200, 2, 4)).toBe(400);
    expect(scaleQuantity(200, 4, 1)).toBe(50);
    expect(scaleQuantity(1, 2, 3)).toBe(1.5);
  });

  it('returns 0 for invalid base or target servings', () => {
    expect(scaleQuantity(100, 0, 2)).toBe(0);
    expect(scaleQuantity(100, 2, 0)).toBe(0);
    expect(scaleQuantity(-50, 2, 4)).toBe(0);
  });

  it('formats quantities cleanly', () => {
    expect(formatQuantity(200)).toBe('200');
    expect(formatQuantity(1.5)).toBe('1.5');
    expect(formatQuantity(0)).toBe('0');
  });
});
