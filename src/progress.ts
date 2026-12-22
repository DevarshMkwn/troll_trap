import { LEVELS } from './levels';

/** Saved on the player's device (localStorage). */
interface Progress {
  /** Highest level index the player may play. */
  unlocked: number;
  /** Fewest deaths it took to clear each level, by level index. */
  best: Record<number, number>;
}

const KEY = 'trolltrap.progress.v1';

function load(): Progress {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) ?? '') as Progress;
    if (typeof p.unlocked === 'number' && p.best) return p;
  } catch {
    /* no save yet */
  }
  return { unlocked: 0, best: {} };
}

function save(p: Progress) {
  localStorage.setItem(KEY, JSON.stringify(p));
}

export function isUnlocked(index: number) {
  // While developing, every level is open so we can test any of them.
  return import.meta.env.DEV || index <= load().unlocked;
}

export function bestDeaths(index: number): number | undefined {
  return load().best[index];
}

export function isCleared(index: number) {
  return bestDeaths(index) !== undefined;
}

/** The level "Continue" should start: the furthest one reached. */
export function continueIndex() {
  return Math.min(load().unlocked, LEVELS.length - 1);
}

export function completeLevel(index: number, deaths: number) {
  const p = load();
  p.unlocked = Math.max(p.unlocked, index + 1);
  p.best[index] = Math.min(p.best[index] ?? Infinity, deaths);
  save(p);
}
