import { css } from '@emotion/css';
import { type KeyboardEvent, type PointerEvent, useId, useRef } from 'react';

import { type GrafanaTheme2 } from '@grafana/data';
import { selectors } from '@grafana/e2e-selectors';
import { t } from '@grafana/i18n';
import { reportInteraction } from '@grafana/runtime';
import { useStyles2 } from '@grafana/ui';

import { clampMenuWidth, DEFAULT_MENU_WIDTH, MIN_MENU_WIDTH } from './menuWidth';
import { MENU_WIDTH_VARIABLE } from './useApplyMegaMenuWidth';

const KEY_STEP = 16;
const KEY_STEP_LARGE = 64;
const RESIZING_ATTRIBUTE = 'data-mega-menu-resizing';

interface Props {
  width: number;
  /** The most the window allows right now. */
  maxWidth: number;
  onWidthChange: (width: number) => void;
}

/**
 * The menu's right edge, which resizes its width. A drag writes the width to the document as it goes and saves it
 * on release, so the app doesn't render for every move. Arrow keys step it; Home or a double-click goes back to
 * the default.
 */
export function MegaMenuResizeHandle({ width, maxWidth, onWidthChange }: Props) {
  const styles = useStyles2(getStyles);
  const hintId = useId();
  const drag = useRef<{ pointerId: number; startX: number; startWidth: number; width: number } | null>(null);

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) {
      return;
    }
    event.preventDefault();
    event.currentTarget.setPointerCapture?.(event.pointerId);
    drag.current = { pointerId: event.pointerId, startX: event.clientX, startWidth: width, width };
    document.documentElement.setAttribute(RESIZING_ATTRIBUTE, '');
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const active = drag.current;
    if (!active || active.pointerId !== event.pointerId) {
      return;
    }
    active.width = clampMenuWidth(active.startWidth + (event.clientX - active.startX));
    document.documentElement.style.setProperty(MENU_WIDTH_VARIABLE, `${active.width}px`);
  };

  const onPointerEnd = (event: PointerEvent<HTMLDivElement>) => {
    const active = drag.current;
    if (!active || active.pointerId !== event.pointerId) {
      return;
    }
    drag.current = null;
    event.currentTarget.releasePointerCapture?.(event.pointerId);
    document.documentElement.removeAttribute(RESIZING_ATTRIBUTE);
    if (active.width !== active.startWidth) {
      onWidthChange(active.width);
      reportInteraction('grafana_mega_menu_resized', { method: 'drag', width: active.width });
    }
  };

  const reset = () => {
    onWidthChange(DEFAULT_MENU_WIDTH);
    reportInteraction('grafana_mega_menu_resized', { method: 'reset', width: DEFAULT_MENU_WIDTH });
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? KEY_STEP_LARGE : KEY_STEP;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      const next = clampMenuWidth(width + (event.key === 'ArrowRight' ? step : -step));
      onWidthChange(next);
      reportInteraction('grafana_mega_menu_resized', { method: 'keyboard', width: next });
    } else if (event.key === 'Home') {
      event.preventDefault();
      reset();
    }
  };

  return (
    <>
      {/* Read out with the handle, since the keys can't be seen. */}
      <span id={hintId} hidden>
        {t(
          'navigation.megamenu.resize-hint',
          'Use the left and right arrow keys to resize. Hold Shift for larger steps. Press Home to reset.'
        )}
      </span>
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- a focusable separator is the ARIA window splitter pattern */}
      <div
        role="separator"
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- as above
        tabIndex={0}
        aria-orientation="vertical"
        aria-label={t('navigation.megamenu.resize', 'Resize menu')}
        aria-valuenow={width}
        aria-valuetext={t('navigation.megamenu.resize-value', '{{width}} pixels wide', { width })}
        aria-keyshortcuts="ArrowLeft ArrowRight Shift+ArrowLeft Shift+ArrowRight Home"
        aria-describedby={hintId}
        aria-valuemin={MIN_MENU_WIDTH}
        aria-valuemax={maxWidth}
        className={styles.handle}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onDoubleClick={reset}
        onKeyDown={onKeyDown}
        data-testid={selectors.components.NavMenu.resizeHandle}
      />
    </>
  );
}

const getStyles = (theme: GrafanaTheme2) => {
  const hitArea = theme.spacing(0.5);
  // A line over the page's left border that brightens towards the middle of the edge and fades out at both ends.
  const highlight = (color: string) => `linear-gradient(to bottom, transparent, ${color} 50%, transparent)`;
  return {
    // Straddles the menu's right edge, full height. The line shows faintly while the pointer is over the menu, and
    // in full on the handle itself, with focus, or while dragging.
    handle: css({
      position: 'absolute',
      top: 0,
      bottom: 0,
      right: `calc(${hitArea} / -2)`,
      width: hitArea,
      zIndex: 3,
      cursor: 'col-resize',
      touchAction: 'none',
      '&::after': {
        content: '""',
        position: 'absolute',
        top: 0,
        bottom: 0,
        left: 'calc(50% - 0.5px)',
        width: '1px',
        background: highlight(theme.colors.border.strong),
        opacity: 0,
        [theme.transitions.handleMotion('no-preference')]: {
          transition: theme.transitions.create(['opacity'], { duration: theme.transitions.duration.shortest }),
        },
      },
      ':hover > &::after': {
        opacity: 0.6,
      },
      '&:hover::after, &:focus-visible::after': {
        background: highlight(theme.colors.primary.border),
        opacity: 1,
      },
      '&:focus-visible': {
        outline: 'none',
      },
      [`html[${RESIZING_ATTRIBUTE}] &::after`]: {
        background: highlight(theme.colors.primary.border),
        opacity: 1,
      },
    }),
  };
};
