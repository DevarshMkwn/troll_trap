import { THEMES } from '../theme';
import type { LevelData } from './types';

// VERTICAL. Zig-zag up the ledges while a floor of spikes rises behind you.
// The door on the ground is fake; the real one is at the top.
// 30 columns, 5 traps. The camera follows the cat.
//            col: 0         1         2
//                 012345678901234567890123456789
export const level5: LevelData = {
  name: 'Level 5',
  hint: 'Going up!',
  theme: THEMES.lemon,
  tiles: [
    '##############################', // 0
    '..............................', // 1
    '..............................', // 2
    '...D..........................', // 3
    '..######......................', // 4
    '..............................', // 5
    '...........#####..............', // 6
    '..............................', // 7
    '....................######....', // 8
    '..............................', // 9
    '........###########...........', // 10
    '..............................', // 11
    '...####.......................', // 12
    '.P............................', // 13
    '##############################', // 14
    '##############################', // 15
    '##############################', // 16
  ],
  traps: [
    {
      // The obvious door, on the ground floor. Nope.
      id: 'fakeDoor1',
      type: 'fakeDoor',
      col: 26,
      row: 13,
    },
    {
      // Reach the second ledge and the floor starts rising. It stops just under ledge D.
      id: 'rise1',
      type: 'risingSpikes',
      col: 0,
      toCol: 29,
      row: 15,
      toRow: 7,
      speed: 1.5,
      zone: { col: 7, row: 6, w: 4, h: 4 },
    },
    {
      // A spring on the long ledge. Annoying... or a shortcut straight up to ledge D.
      id: 'spring1',
      type: 'spring',
      col: 16,
      row: 10,
      launch: { x: 0, y: 22 },
    },
    {
      // Chakra patrolling ledge C. Time your landing.
      id: 'saw1',
      type: 'saw',
      from: { col: 20.5, row: 7.4 },
      to: { col: 25.5, row: 7.4 },
      speed: 3,
    },
    {
      // At the top, a crusher right in front of the door. Bait it.
      id: 'crusher1',
      type: 'crusher',
      col: 4,
      row: 1,
      toRow: 3,
      zone: { col: 6, row: 2, w: 2, h: 2 },
    },
  ],
};
