import { VizOrientation } from '@grafana/data';

import { getMinBandHeight, getSeriesLayout } from './seriesLayout';

describe('getMinBandHeight', () => {
  it('fits the padding, label, stat and badge of each size', () => {
    expect(getMinBandHeight('medium')).toBe(119);
    expect(getMinBandHeight('large')).toBe(140);
  });
});

describe('getSeriesLayout', () => {
  it('leaves a single series as the format asks', () => {
    expect(getSeriesLayout('medium', 'tall', 1)).toEqual({ orientation: VizOrientation.Vertical, format: 'tall' });
  });

  it('puts wide series in columns with a leading divider', () => {
    const layout = getSeriesLayout('medium', 'wide', 3);

    expect(layout).toMatchObject({ orientation: VizOrientation.Vertical, format: 'wide', divider: 'left' });
    expect(layout.minWidth).toBeGreaterThan(0);
  });

  it('moves the chart below the text in large columns', () => {
    expect(getSeriesLayout('large', 'wide', 2).format).toBe('tall');
  });

  it('stacks tall series as bands with the chart beside the text', () => {
    const layout = getSeriesLayout('large', 'tall', 2);

    expect(layout).toMatchObject({
      orientation: VizOrientation.Horizontal,
      format: 'wide',
      chartPlacement: 'beside',
      divider: 'top',
    });
    expect(layout.minHeight).toBeGreaterThan(0);
  });
});
