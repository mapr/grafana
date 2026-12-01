import { clampMenuWidth, getMaxMenuWidth } from './menuWidth';

describe('menu width limits', () => {
  it('leaves 60% of a narrow window to the page', () => {
    expect(getMaxMenuWidth(1000)).toBe(400);
    expect(getMaxMenuWidth(800)).toBe(320);
  });

  it('caps the width on a wide window and never goes below the minimum', () => {
    expect(getMaxMenuWidth(3000)).toBe(560);
    expect(getMaxMenuWidth(300)).toBe(240);
  });

  it('holds a saved width to what the window allows', () => {
    expect(clampMenuWidth(560, 800)).toBe(320);
    expect(clampMenuWidth(560, 1600)).toBe(560);
    expect(clampMenuWidth(100, 1600)).toBe(240);
  });
});
