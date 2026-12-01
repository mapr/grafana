import { css } from '@emotion/react';

export const INTER_TIGHT_FONT_FAMILY = "'Inter Tight', 'Inter', 'Helvetica', 'Arial', sans-serif";

// Inter Tight is not part of the shared Grafana font styles, so Stat v2 declares it here to keep the
// font out of the base bundle. Only weights 200 and 400 are used by the design.
export function getInterTightFontStyles() {
  const grafanaPublicPath = typeof window !== 'undefined' && window.__grafana_public_path__;
  const fontRoot = grafanaPublicPath ? `${grafanaPublicPath}fonts/` : 'public/fonts/';

  return css([
    {
      '@font-face': {
        fontFamily: 'Inter Tight',
        fontStyle: 'normal',
        fontWeight: 200,
        fontDisplay: 'swap',
        src: `url('${fontRoot}inter-tight/InterTight-ExtraLight.woff2') format('woff2')`,
      },
    },
    {
      '@font-face': {
        fontFamily: 'Inter Tight',
        fontStyle: 'normal',
        fontWeight: 400,
        fontDisplay: 'swap',
        src: `url('${fontRoot}inter-tight/InterTight-Regular.woff2') format('woff2')`,
      },
    },
  ]);
}
