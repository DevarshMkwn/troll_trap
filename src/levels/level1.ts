import { THEMES } from '../theme';
import type { LevelData } from './types';

const EMPTY = '..............................';

//            col: 0         1         2
//                 012345678901234567890123456789
export const level1: LevelData = {
  name: 'Level 1',
  hint: 'Just reach the door. Easy.',
  theme: THEMES.mint,
  tiles: [
    '##############################', // 0  ceiling
    EMPTY, // 1
    EMPTY, // 2
    EMPTY, // 3
    EMPTY, // 4
    EMPTY, // 5
    EMPTY, // 6
    EMPTY, // 7
    EMPTY, // 8
    EMPTY, // 9
    EMPTY, // 10
    '..........................####', // 11  ledge
    EMPTY, // 12
    '..P....................#....D.', // 13  spawn, step, door
    '########..##....##############', // 14  floor (gap at 8-9, trap tiles at 12-15)
    '########..##....##############', // 15
    '########..##....##############', // 16
  ],
  traps: [
    {
      id: 'floor1',
      type: 'fallingFloor',
      col: 12,
      row: 14,
      length: 4,
      height: 3,
      zone: { col: 12, row: 13, w: 4, h: 1 },
    },
    {
      id: 'spikes1',
      type: 'popSpikes',
      col: 19,
      row: 13,
      length: 2,
      zone: { col: 17, row: 12, w: 2, h: 2 },
    },
    {
      id: 'door1',
      say: 'Too slow!',
      type: 'runawayDoor',
      toCol: 28,
      toRow: 10,
      zone: { col: 24, row: 12, w: 2, h: 2 },
    },
    {
      // Spikes drop from the ceiling on anyone who stops at the pit edge to think. Don't stop.
      id: 'ceiling1',
      type: 'fallingSpikes',
      col: 6,
      row: 0,
      length: 2,
      zone: { col: 5, row: 11, w: 1, h: 3 },
    },
    {
      // A hidden spring where the door used to be: a trampoline up to the door's new spot.
      id: 'spring1',
      type: 'spring',
      col: 25,
      row: 14,
      launch: { x: 0, y: 22 },
    },
  ],
};
