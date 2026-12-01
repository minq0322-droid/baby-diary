import { describe, expect, it } from 'vitest';
import { carouselRatio } from './PhotoCarousel';

describe('carouselRatio', () => {
  it('follows the first photo within Instagram limits', () => {
    expect(carouselRatio(1080, 1080)).toBe(1);
    expect(carouselRatio(1080, 1920)).toBe(0.8);
    expect(carouselRatio(4000, 1000)).toBe(1.91);
    expect(carouselRatio(0, 0)).toBe(1);
  });
});
