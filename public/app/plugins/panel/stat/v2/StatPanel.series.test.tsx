import { render } from '@testing-library/react';

import {
  type DataFrame,
  type FieldConfigSource,
  FieldType,
  LoadingState,
  getDefaultTimeRange,
  toDataFrame,
  VizOrientation,
} from '@grafana/data';

import { getPanelProps } from '../../test-utils';
import { defaultOptions } from '../panelcfg.gen';

import { StatPanel } from './StatPanel';
import { type StatV2Options } from './types';

function makeFrame(name: string, color: string, values: number[]): DataFrame {
  return toDataFrame({
    fields: [
      { name: 'time', type: FieldType.time, values: [1, 2, 3], config: {} },
      { name, type: FieldType.number, values, config: { color: { mode: 'fixed', fixedColor: color } } },
    ],
  });
}

const series = [makeFrame('cpu', 'green', [10, 20, 30]), makeFrame('mem', 'red', [30, 20, 10])];

function renderPanel(options: Partial<StatV2Options>, data: DataFrame[] = series) {
  const props = getPanelProps<StatV2Options>(
    {
      ...defaultOptions,
      reduceOptions: { calcs: ['lastNotNull'], values: false },
      orientation: VizOrientation.Auto,
      text: {},
      size: 'medium',
      ...options,
    } as StatV2Options,
    {
      width: 528,
      height: 260,
      data: { state: LoadingState.Done, series: data, timeRange: getDefaultTimeRange() },
      fieldConfig: { defaults: {}, overrides: [] } as FieldConfigSource,
      replaceVariables: (v: string) => v,
    }
  );
  return render(<StatPanel {...props} />);
}

function getPanels(container: HTMLElement) {
  return Array.from(container.querySelectorAll<HTMLElement>('[data-layout]'));
}

describe('StatPanel v2 multiple series', () => {
  it('lays wide series out as equal columns', () => {
    const { container } = renderPanel({ layout: 'wide' });
    const panels = getPanels(container);

    expect(panels).toHaveLength(2);
    expect(panels.map((p) => p.style.width)).toEqual(['264px', '264px']);
    expect(panels.map((p) => p.style.height)).toEqual(['260px', '260px']);
  });

  it('stacks tall series as bands', () => {
    const { container } = renderPanel({ layout: 'tall' });
    const panels = getPanels(container);

    expect(panels.map((p) => p.style.width)).toEqual(['528px', '528px']);
    expect(panels.map((p) => p.style.height)).toEqual(['130px', '130px']);
    expect(panels.every((p) => p.dataset.layout === 'wide')).toBe(true);
  });

  it('never makes a band shorter than the minimum, so the panel scrolls', () => {
    const many = ['a', 'b', 'c', 'd', 'e'].map((n) => makeFrame(n, 'green', [1, 2, 3]));
    const { container } = renderPanel({ layout: 'tall' }, many);

    expect(getPanels(container)[0].style.height).toBe('119px');
  });

  it('keeps small series in columns even when the layout says tall', () => {
    const { container } = renderPanel({ size: 'small', layout: 'tall' });

    expect(getPanels(container).map((p) => p.style.width)).toEqual(['264px', '264px']);
  });

  it('divides every series but the first from the one before it', () => {
    const { container } = renderPanel({ layout: 'wide' });
    const [first, second] = getPanels(container);

    expect(first.dataset.divider).toBeUndefined();
    expect(second.dataset.divider).toBe('left');
  });

  it('colors each series independently', () => {
    const { container } = renderPanel({ layout: 'wide', colorStyle: 'solid' });
    const [first, second] = getPanels(container).map((p) => getComputedStyle(p).background);

    expect(first).not.toBe(second);
  });

  it('shares the panel background in the default style', () => {
    const { container } = renderPanel({ layout: 'wide' });
    const [first, second] = getPanels(container).map((p) => getComputedStyle(p).background);

    expect(first).toBe(second);
  });
});
