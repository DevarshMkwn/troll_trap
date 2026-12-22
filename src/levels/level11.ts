import { THEMES } from '../theme';
import type { LevelData } from './types';

// DOWN. You start on an upper floor that ends at a fake door. The real door is in the tunnel below.
// Two patches of the upper floor fall away: look down to see which one has spikes under it.
// 70 columns, 6 traps. The camera follows the cat.
//            col: 0         1         2         3         4         5         6
//                 0123456789012345678901234567890123456789012345678901234567890123456789
export const level11: LevelData = {
  name: 'Level 11',
  hint: "Don't look down. Actually, do.",
  theme: THEMES.sand,
  tiles: [
    '######################################################################', // 0
    '.............................................................#########', // 1
    '.............................................................#########', // 2
    '.............................................................#########', // 3
    '.............................................................#########', // 4
    '.............................................................#########', // 5
    '.............................................................#########', // 6
    '..P..........................................................#########', // 7
    '##########################...############...##########################', // 8
    '##########################...############...##########################', // 9
    '####################..................................................', // 10
    '####################..................................................', // 11
    '####################..................................................', // 12
    '####################^^^^^^^^^^^^^^................................D...', // 13
    '######################################################################', // 14
    '######################################################################', // 15
    '######################################################################', // 16
  ],
  traps: [
    {
      // Falls into the spikes.
      id: 'holeA',
      type: 'fallingFloor',
      col: 26,
      row: 8,
      length: 3,
      height: 2,
      zone: { col: 26, row: 7, w: 3, h: 1 },
    },
    {
      // Crusher on the upper floor. Bait it.
      id: 'crusher1',
      type: 'crusher',
      col: 34,
      row: 1,
      toRow: 7,
      zone: { col: 33, row: 5, w: 4, h: 3 },
    },
    {
      // Falls into the safe part of the tunnel: the way to the door.
      id: 'holeB',
      type: 'fallingFloor',
      col: 41,
      row: 8,
      length: 3,
      height: 2,
      zone: { col: 41, row: 7, w: 3, h: 1 },
      say: 'down you go',
    },
    {
      // The upper floor "ends" at a door. Fake.
      id: 'fakeDoor1',
      type: 'fakeDoor',
      col: 58,
      row: 7,
    },
    {
      // Chakra rolling along the tunnel floor.
      id: 'saw1',
      type: 'saw',
      from: { col: 47.5, row: 14 },
      to: { col: 53.5, row: 14 },
      speed: 3,
    },
    {
      // The tunnel ceiling (the upper floor) drops spikes near the end.
      id: 'ceiling1',
      type: 'fallingSpikes',
      col: 59,
      row: 9,
      length: 2,
      zone: { col: 56, row: 10, w: 1, h: 4 },
    },
  ],
};
