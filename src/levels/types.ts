import type { Theme } from '../theme';

/** A rectangle in TILE units (col, row, width, height). */
export interface TileRect {
  col: number;
  row: number;
  w: number;
  h: number;
}

interface TrapBase {
  /** Unique id — later, Twitch chat will fire traps by this id. */
  id: string;
  /** Player entering this area fires the trap. Omit for chat-only traps. */
  zone?: TileRect;
  /** Optional taunt that pops up over the player when the trap fires (e.g. "lol"). */
  say?: string;
  /** If set, the zone only works once the trap with this id has fired (e.g. traps for the trip back). */
  after?: string;
  /** Ids of other traps to fire at the same moment as this one. */
  chain?: string[];
}

export interface FallingFloorDef extends TrapBase {
  type: 'fallingFloor';
  /** Row of tiles that looks like normal floor but falls away. */
  col: number;
  row: number;
  length: number;
  /** How many tiles deep (match the real floor so it can't be spotted). Default 1. */
  height?: number;
}

export interface PopSpikesDef extends TrapBase {
  type: 'popSpikes';
  /** Row the spikes stand on top of floor in (usually the row above the floor). */
  col: number;
  row: number;
  length: number;
}

export interface RunawayDoorDef extends TrapBase {
  type: 'runawayDoor';
  /** Tile the door moves to (door's bottom sits on the bottom of this tile). */
  toCol: number;
  toRow: number;
  /** How long the door takes to move, ms. Default 220. */
  duration?: number;
}

export interface CrusherDef extends TrapBase {
  type: 'crusher';
  /** Top-left tile of the 2x2 crusher block while it hangs. */
  col: number;
  row: number;
  /** Row its bottom lands in (the row just above the floor). */
  toRow: number;
}

export interface SawDef extends TrapBase {
  type: 'saw';
  /** Spinning chakra that moves back and forth between two points (in tiles; fractions OK). */
  from: { col: number; row: number };
  to: { col: number; row: number };
  /** Tiles per second. */
  speed: number;
  /** Radius in pixels. Default 20. */
  radius?: number;
  /** If true, the saw is invisible and harmless until its zone is entered — then it bursts out. */
  hidden?: boolean;
}

export interface FakeDoorDef extends TrapBase {
  type: 'fakeDoor';
  /** Looks exactly like the exit. Touch it and you die. (Tile the door stands in.) */
  col: number;
  row: number;
}

export interface PlatformDef extends TrapBase {
  type: 'platform';
  /** Moving platform (top-left tile) shuttling between two points. */
  from: { col: number; row: number };
  to: { col: number; row: number };
  /** Width in tiles. */
  width: number;
  /** Tiles per second. */
  speed: number;
}

export interface RunningSpikesDef extends TrapBase {
  type: 'runningSpikes';
  /**
   * Spikes hidden in the floor at (col,row). When triggered they pop up and run back and forth
   * along the floor forever, turning around at walls (or where the floor ends).
   */
  col: number;
  row: number;
  length: number;
  /** Tiles per second. */
  speed: number;
}

export interface FallingSpikesDef extends TrapBase {
  type: 'fallingSpikes';
  /**
   * Spikes hidden inside the ceiling tiles at (col,row) — usually row 0. When triggered they poke
   * out, shake for a moment, then drop straight down and shatter on the floor.
   */
  col: number;
  row: number;
  length: number;
}

export interface HiddenBlockDef extends TrapBase {
  type: 'hiddenBlock';
  /** Invisible solid block(s). Bump into one and it appears ("BONK!"). Great over pits. */
  col: number;
  row: number;
  /** Width in tiles. Default 1. */
  length?: number;
  /**
   * For invisible bridges over pits: once you've fallen into the pit next to it, it stays faintly
   * visible (with a hint), so the trick can be solved after it got you once.
   */
  revealAfterFall?: boolean;
}

export interface SpringDef extends TrapBase {
  type: 'spring';
  /**
   * Floor tile (col,row) that looks normal but is a hidden spring: stand on it and you get
   * flung. Hopping over it is safe. Re-arms after a moment, so it can bounce you again.
   */
  col: number;
  row: number;
  /** Launch velocity in tiles per second (y is upward). */
  launch: { x: number; y: number };
}

export interface ReverseControlsDef extends TrapBase {
  type: 'reverseControls';
  /** Left and right swap for this long, ms. Default 3000. */
  duration?: number;
}

export interface SpikeWallDef extends TrapBase {
  type: 'spikeWall';
  /** A wall of spikes appears with its tips at column `col` and chases right until its tips reach `toCol`. */
  col: number;
  toCol: number;
  /** Tiles per second (the cat runs about 8). */
  speed: number;
  /** Rows the wall covers. Default 1 to 13. */
  topRow?: number;
  bottomRow?: number;
}

export interface RisingSpikesDef extends TrapBase {
  type: 'risingSpikes';
  /** A floor of spikes across columns col..toCol that rises from `row` up to `toRow` (tip rows). */
  col: number;
  toCol: number;
  row: number;
  toRow: number;
  /** Tiles per second. */
  speed: number;
}

export interface LightsOutDef extends TrapBase {
  type: 'lightsOut';
  /** Everything goes dark except a small circle around the cat, for this long (ms). Default 3500. */
  duration?: number;
}

export interface CrushingCeilingDef extends TrapBase {
  type: 'crushingCeiling';
  /** A spiked ceiling across columns col..toCol that comes down from `row` to `toRow` (tip rows). */
  col: number;
  toCol: number;
  row: number;
  toRow: number;
  /** Tiles per second. */
  speed: number;
}

export interface GravityDef extends TrapBase {
  type: 'gravity';
  /** Multiplies gravity until another gravity trap changes it (or you respawn). 0.35 = moon, 2 = heavy, 1 = normal. */
  factor: number;
}

export interface WindDef extends TrapBase {
  type: 'wind';
  /** Sideways push in tiles per second (+ right, - left). 0 stops the wind. Lasts until changed or respawn. */
  x: number;
  /** Optional gusts: blows for `on` ms, rests for `off` ms, repeat. */
  on?: number;
  off?: number;
}

export interface HomingSawDef extends TrapBase {
  type: 'homingSaw';
  /** Appears at (col,row) and flies straight at the cat, through walls. */
  col: number;
  row: number;
  /** Tiles per second (the cat runs about 8). */
  speed: number;
  /** It gives up once the cat gets past this column. */
  untilCol: number;
  radius?: number;
}

export interface DoorPatrolDef extends TrapBase {
  type: 'doorPatrol';
  /** The real exit door glides back and forth between its home and this tile, forever. Catch it. */
  to: { col: number; row: number };
  /** Tiles per second. */
  speed: number;
  /** Don't start on its own: only when chained from another trap (or its zone). */
  manual?: boolean;
}

export interface FakeWinDef extends TrapBase {
  type: 'fakeWin';
  /** Shows the "LEVEL COMPLETE" box... for about a second. Chain a trap to it for maximum pain. */
}

export interface CheckpointDef extends TrapBase {
  type: 'checkpoint';
  /** A flag standing in this tile. Touch it and you respawn here from now on. */
  col: number;
  row: number;
  /** Looks and acts exactly like a real checkpoint... until you die and start from the beginning. */
  fake?: boolean;
  /** Runaway flag: when you enter `zone`, it slides away to this column ("not yet"). Catch it there. */
  runTo?: number;
}

export interface ArrowsDef extends TrapBase {
  type: 'arrows';
  /** A turret in this tile (usually inside a wall) that shoots darts in `dir`. */
  col: number;
  row: number;
  dir: 'left' | 'right' | 'up' | 'down';
  /** ms between shots. */
  every: number;
  /** Tiles per second. */
  speed: number;
  /** Delay before the first shot, ms (to put several turrets out of step). Default 0. */
  delay?: number;
  /** Turret is drawn as a slot in the wall; hidden turrets give no sign at all. */
  hidden?: boolean;
}

export interface BlinkBlocksDef extends TrapBase {
  type: 'blinkBlocks';
  /** A row of blocks that vanish and come back on a timer. They flicker just before vanishing. */
  col: number;
  row: number;
  length: number;
  /** ms solid, ms gone. */
  on: number;
  off: number;
  /** Where in the cycle they start, ms. Default 0. */
  offset?: number;
}

export interface FlipScreenDef extends TrapBase {
  type: 'flipScreen';
  /** Turns the whole view upside down for this long, ms. 0 = until respawn. Default 4000. */
  duration?: number;
}

export interface PortalDef extends TrapBase {
  type: 'portal';
  /** A portal in this tile (2 tall: this row and the one above). Step in, come out at `to`. */
  col: number;
  row: number;
  to: { col: number; row: number };
  /** Invisible: just a stretch of normal-looking level that teleports you. */
  hidden?: boolean;
  /** Width in tiles, starting at `col` (e.g. a whole pit). Default 1. */
  width?: number;
}

export interface FlipGravityDef extends TrapBase {
  type: 'flipGravity';
  /** true: you fall UP and walk on the ceiling. false: back to normal. */
  flip: boolean;
}

export interface ZoomDef extends TrapBase {
  type: 'zoom';
  /** Camera zoom-in, 1 = normal, 2 = see half as much. Lasts until another zoom trap or respawn. */
  factor: number;
}

export interface LaserDef extends TrapBase {
  type: 'laser';
  /** A beam starting in tile (col,row): across `length` tiles to the right (h) or down (v). */
  col: number;
  row: number;
  dir: 'h' | 'v';
  length: number;
  /** ms on (deadly), ms off. A thin flickering line warns just before it turns on. */
  on: number;
  off: number;
  /** Where in the cycle it starts, ms. Default 0. Counted from the level start, or from the zone. */
  offset?: number;
}

export interface BoulderDef extends TrapBase {
  type: 'boulder';
  /** A big rolling ball that appears in tile (col,row) and rolls `dir` along the ground (falls into pits). */
  col: number;
  row: number;
  dir: 'left' | 'right';
  /** Tiles per second. */
  speed: number;
  /** Keep sending another one every this many ms. Default: just one. */
  every?: number;
  /** Radius in pixels. Default 22 (jumpable). */
  radius?: number;
  /** Don't start on its own without a zone: only when chained from another trap. */
  manual?: boolean;
}

export interface InvisibleDef extends TrapBase {
  type: 'invisible';
  /** The cat turns invisible (only faint footprints) for this long, ms. 0 = until respawn. Default 5000. */
  duration?: number;
}

export interface LagDef extends TrapBase {
  type: 'lag';
  /** Your controls arrive this many ms late ("lag spike")... */
  delay: number;
  /** ...for this long, ms. */
  duration: number;
}

export interface DizzyDef extends TrapBase {
  type: 'dizzy';
  /** The view sways from side to side for this long, ms. */
  duration: number;
  /** How far it tilts, radians. Default 0.18. */
  amount?: number;
}

export interface SpeedDef extends TrapBase {
  type: 'speed';
  /** Running speed x this (1.7 = way too fast, 0.5 = slow legs). Lasts until changed or respawn. */
  factor: number;
}

export interface IceDef extends TrapBase {
  type: 'ice';
  /** Grip on the ground: 1 = normal, 0.1 = ice (slow to start, slow to stop). Lasts until changed or respawn. */
  grip: number;
}

export type TrapDef =
  | FallingFloorDef
  | PopSpikesDef
  | RunawayDoorDef
  | CrusherDef
  | SawDef
  | FakeDoorDef
  | PlatformDef
  | RunningSpikesDef
  | FallingSpikesDef
  | HiddenBlockDef
  | SpringDef
  | ReverseControlsDef
  | SpikeWallDef
  | RisingSpikesDef
  | LightsOutDef
  | CrushingCeilingDef
  | GravityDef
  | WindDef
  | HomingSawDef
  | DoorPatrolDef
  | FakeWinDef
  | CheckpointDef
  | ArrowsDef
  | BlinkBlocksDef
  | FlipScreenDef
  | PortalDef
  | FlipGravityDef
  | ZoomDef
  | LaserDef
  | BoulderDef
  | InvisibleDef
  | LagDef
  | DizzyDef
  | SpeedDef
  | IceDef;

export interface LevelData {
  name: string;
  /** Colours for this level (see src/theme.ts). */
  theme: Theme;
  hint?: string;
  /**
   * Grid, 17 rows tall and at least 30 columns wide (wider levels scroll).
   * '#' = block, 'P' = player spawn, 'D' = exit door, '.' = empty,
   * '^' = spikes (deadly), 'v' = spikes hanging from the block above (deadly),
   * 'h' = spikes that look the same as '^' but are harmless,
   * 'F' = fake block (looks solid, you walk straight through it).
   */
  tiles: string[];
  traps: TrapDef[];
}
