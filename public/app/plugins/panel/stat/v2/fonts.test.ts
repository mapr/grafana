import { existsSync } from 'fs';
import { join } from 'path';

import { getInterTightFontStyles, INTER_TIGHT_FONT_FAMILY } from './fonts';

describe('Inter Tight font styles', () => {
  it('declares only the 200 and 400 weights', () => {
    const { styles } = getInterTightFontStyles();

    expect(styles).toContain('font-weight:200');
    expect(styles).toContain('font-weight:400');
    expect(styles.match(/@font-face/g)).toHaveLength(2);
  });

  it('references font files that exist in public/fonts', () => {
    const { styles } = getInterTightFontStyles();
    const files = [...styles.matchAll(/fonts\/(inter-tight\/[\w-]+\.woff2)/g)].map((m) => m[1]);

    expect(files).toHaveLength(2);
    for (const file of files) {
      expect(existsSync(join(__dirname, '../../../../../fonts', file))).toBe(true);
    }
  });

  it('falls back to Inter', () => {
    expect(INTER_TIGHT_FONT_FAMILY).toMatch(/^'Inter Tight', 'Inter'/);
  });
});
