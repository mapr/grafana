import { useEffect } from 'react';

import { useFlagGrafanaMegaMenuResizable } from '@grafana/runtime/internal';
import { useGrafana } from 'app/core/context/GrafanaContext';

export const MENU_WIDTH_VARIABLE = '--mega-menu-width';

/** Sets the menu's width on the document, where the docked menu, the overlay and the page offsets all read it. */
export function useApplyMegaMenuWidth() {
  const enabled = useFlagGrafanaMegaMenuResizable();
  const { chrome } = useGrafana();
  const { megaMenuWidth } = chrome.useState();

  useEffect(() => {
    const root = document.documentElement;
    if (enabled) {
      root.style.setProperty(MENU_WIDTH_VARIABLE, `${megaMenuWidth}px`);
    }
    return () => {
      root.style.removeProperty(MENU_WIDTH_VARIABLE);
    };
  }, [enabled, megaMenuWidth]);
}
