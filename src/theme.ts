/** Flat two-colour look: a light background and one solid colour for walls AND traps (so traps blend in). */
export interface Theme {
  bg: number;
  solid: number;
}

export const THEMES = {
  mint: { bg: 0xa8ead2, solid: 0x2f7d6c },
  lilac: { bg: 0xcdbff4, solid: 0x5a47a8 },
  sky: { bg: 0xbfe1f5, solid: 0x2d5c86 },
  rose: { bg: 0xf7c9d4, solid: 0x9c2f55 },
  peach: { bg: 0xfbd5b5, solid: 0xa8501f },
  lemon: { bg: 0xf4ebab, solid: 0x7a6a12 },
  sage: { bg: 0xd3e4c0, solid: 0x4d6b2a },
  slate: { bg: 0xd6d9e2, solid: 0x3a4152 },
  coral: { bg: 0xfcc6b8, solid: 0xb23a2a },
  ice: { bg: 0xd2f1f2, solid: 0x1f6f78 },
  sand: { bg: 0xefdcb8, solid: 0x7d5a2c },
  mauve: { bg: 0xe6c8e6, solid: 0x7a2f7a },
  ember: { bg: 0xf0b3a6, solid: 0x5c1212 },
  moon: { bg: 0xdfe3f3, solid: 0x2b2f5c },
  breeze: { bg: 0xc9efe0, solid: 0x1d6b52 },
  rust: { bg: 0xf3d2bf, solid: 0x8a3b12 },
  stone: { bg: 0xe0dcd3, solid: 0x4a443a },
  berry: { bg: 0xf5c3dc, solid: 0x8a1f55 },
  gold: { bg: 0xf6e3a4, solid: 0x8a5a00 },
  night: { bg: 0xc4c9e8, solid: 0x1b1d3a },
  fern: { bg: 0xcfeec4, solid: 0x2e6b1f },
  dusk: { bg: 0xf7d3b0, solid: 0x6b2c11 },
  candy: { bg: 0xfbd0e8, solid: 0xa3146a },
  grape: { bg: 0xe3d4f7, solid: 0x45207a },
  void: { bg: 0xd6d0ef, solid: 0x241650 },
  tide: { bg: 0xbfe6ef, solid: 0x135a6e },
  fog: { bg: 0xe4e6e8, solid: 0x2b3036 },
  lava: { bg: 0xffc9a3, solid: 0x8f1d06 },
  royal: { bg: 0xf2e2a6, solid: 0x3c1d6e },
  laser: { bg: 0xffdde3, solid: 0x9e1035 },
  quarry: { bg: 0xeadfcf, solid: 0x5e4630 },
  ghost: { bg: 0xe9e4f5, solid: 0x3d3466 },
  wifi: { bg: 0xd5ecff, solid: 0x0d4a8a },
  glacier: { bg: 0xdaf4fa, solid: 0x13606f },
  turbo: { bg: 0xfff0b8, solid: 0x9a3d00 },
  seasick: { bg: 0xd2f0d8, solid: 0x24603a },
  mixtape: { bg: 0xf6d6f0, solid: 0x6a1b6a },
  gauntlet: { bg: 0xe2e2e2, solid: 0x222222 },
  finale: { bg: 0xffe0b3, solid: 0x7a1f00 },
} satisfies Record<string, Theme>;

export const MENU_THEME: Theme = THEMES.sky;

/** 0x2f7d6c -> '#2f7d6c' for text colours. */
export function hex(n: number) {
  return '#' + n.toString(16).padStart(6, '0');
}
