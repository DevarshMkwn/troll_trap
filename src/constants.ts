export const TILE = 32;
export const GAME_WIDTH = 960; // 30 tiles — the "world" size all game logic uses
export const GAME_HEIGHT = 544; // 17 tiles

/**
 * Phones get a strip below the game for the touch buttons, so they never cover the level.
 * Height in world pixels (0 on devices without a touch screen).
 */
export const IS_TOUCH = typeof window !== 'undefined' && ('ontouchstart' in window || navigator.maxTouchPoints > 0);
export const CONTROLS_H = IS_TOUCH ? 120 : 0;
/** Full logical screen height: the game plus the controls strip. */
export const SCREEN_HEIGHT = GAME_HEIGHT + CONTROLS_H;

export const FONT = '"Segoe UI", "Helvetica Neue", Arial, sans-serif';

/**
 * The canvas always fills the whole window, rendered at the device's true resolution
 * (window size x devicePixelRatio), and the cameras zoom in, so nothing is stretched by the
 * browser — that's what keeps everything sharp.
 *
 * `zoom` = real screen pixels per world pixel, chosen so the 960x544 game area (plus the
 * touch strip) always fits. Whatever room is left over is extra view: wider screens see more
 * of the level to the sides, taller ones more ceiling and floor.
 * `w`/`h` = the whole screen size in world pixels (at least 960 x SCREEN_HEIGHT).
 */
export function computeView() {
  const dpr = window.devicePixelRatio || 1;
  const pw = Math.max(1, Math.round(window.innerWidth * dpr));
  const ph = Math.max(1, Math.round(window.innerHeight * dpr));
  const zoom = Math.max(0.5, Math.min(Math.min(pw / GAME_WIDTH, ph / SCREEN_HEIGHT), 4));
  return { zoom, pw, ph, w: pw / zoom, h: ph / zoom };
}

export const view = computeView();

/** Textures are drawn this many times bigger than their world size, then shown scaled down. */
export const TEX_RES = Math.min(4, Math.max(2, Math.ceil(view.zoom)));
export const SPRITE_SCALE = 1 / TEX_RES;
