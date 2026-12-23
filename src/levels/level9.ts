import { THEMES } from '../theme';
import type { LevelData } from './types';

// INVISIBLE. A fake patch in plain flat floor, an invisible bridge over an impossible pit
// (with a hole in the middle), and a hidden spring that is the only way up to the door.
// 72 columns, 6 traps. The camera follows the cat.
//            col: 0         1         2         3         4         5         6         7
//                 012345678901234567890123456789012345678901234567890123456789012345678901
export const level9: LevelData = {
  name: 'Level 9',
  hint: 'Count the tiles.',
  theme: THEMES.coral,
  tiles: [
    '########################################################################', // 0
    '........................................................................', // 1
    '........................................................................', // 2
    '........................................................................', // 3
    '........................................................................', // 4
    '........................................................................', // 5
    '...............................................D........................', // 6
    '........................................##########......................', // 7
    '........................................##########......................', // 8
    '........................................................................', // 9
    '........................................................................', // 10
    '........................................................................', // 11
    '........................................................................', // 12
    '..P.....................................................................', // 13
    '#########...######..........############################################', // 14
    '#########...######..........############################################', // 15
    '#########...######..........############################################', // 16
  ],
  traps: [
    {
      // Flat floor, no gap, nothing to see. It falls anyway.
      id: 'floor1',
      type: 'fallingFloor',
      col: 9,
      row: 14,
      length: 3,
      height: 3,
      zone: { col: 9, row: 13, w: 3, h: 1 },
    },
    {
      // A 10-tile pit nobody can jump. There is an invisible bridge...
      id: 'bridge1',
      type: 'hiddenBlock',
      col: 18,
      row: 14,
      length: 5,
      revealAfterFall: true,
      say: '...huh?',
    },
    {
      // ...with a one-tile hole in it, then more invisible bridge. Jump into the unknown.
      id: 'bridge2',
      type: 'hiddenBlock',
      col: 24,
      row: 14,
      length: 4,
      revealAfterFall: true,
      say: 'trust issues?',
    },
    {
      // Hidden spring next to the high ledge: the only way up.
      id: 'spring1',
      type: 'spring',
      col: 39,
      row: 14,
      launch: { x: 0, y: 26 },
    },
    {
      // Crusher on the ledge between you and the door.
      id: 'crusher1',
      type: 'crusher',
      col: 43,
      row: 1,
      toRow: 6,
      zone: { col: 41, row: 4, w: 2, h: 3 },
    },
    {
      // The door at the end of the floor is the fake one.
      id: 'fakeDoor1',
      type: 'fakeDoor',
      col: 62,
      row: 13,
    },
  ],
};
