export const DEFAULT_MENU_WIDTH = 320;
export const MIN_MENU_WIDTH = 240;
export const MAX_MENU_WIDTH = 560;
// Follows the resizable menu's width. The variable is only set while `grafana.megaMenuResizable` is on.
export const MENU_WIDTH = `var(--mega-menu-width, ${DEFAULT_MENU_WIDTH}px)`;
// What the menu is while it cannot be resized.
export const FIXED_MENU_WIDTH = `${DEFAULT_MENU_WIDTH}px`;

// The scopes dashboards panel keeps its own width beside the menu.
export const SCOPES_PANEL_WIDTH = '320px';

// The menu leaves at least 60% of the window for the page.
export const getMaxMenuWidth = (viewportWidth = window.innerWidth): number =>
  Math.max(MIN_MENU_WIDTH, Math.min(MAX_MENU_WIDTH, Math.round(viewportWidth * 0.4)));

export const clampMenuWidth = (width: number, viewportWidth = window.innerWidth): number =>
  Math.round(Math.max(MIN_MENU_WIDTH, Math.min(getMaxMenuWidth(viewportWidth), width)));
