import { useEffect } from 'react';
import { useWindowSize } from 'react-use';

import { useFlagGrafanaMegaMenuResizable } from '@grafana/runtime/internal';
import { useGrafana } from 'app/core/context/GrafanaContext';

import { clampMenuWidth, getMaxMenuWidth } from './menuWidth';

export const MENU_WIDTH_VARIABLE = '--mega-menu-width';

/** The saved width held to what the window allows now, and the most the window allows. */
export function useMegaMenuWidth() {
  const { chrome } = useGrafana();
  const { megaMenuWidth } = chrome.useState();
  const { width: viewportWidth } = useWindowSize();
  return { width: clampMenuWidth(megaMenuWidth, viewportWidth), max: getMaxMenuWidth(viewportWidth) };
}

/** Sets the menu's width on the document, where the docked menu, the overlay and the page offsets all read it. */
export function useApplyMegaMenuWidth() {
  const enabled = useFlagGrafanaMegaMenuResizable();
  const { width } = useMegaMenuWidth();

  useEffect(() => {
    const root = document.documentElement;
    if (enabled) {
      root.style.setProperty(MENU_WIDTH_VARIABLE, `${width}px`);
    }
    return () => {
      root.style.removeProperty(MENU_WIDTH_VARIABLE);
    };
  }, [enabled, width]);
}
