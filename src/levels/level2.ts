import { THEMES } from '../theme';
import type { LevelData } from './types';

const EMPTY = '..............................';

//            col: 0         1         2
//                 012345678901234567890123456789
export const level2: LevelData = {
  name: 'Level 2',
  hint: 'This one is easier. Promise.',
  theme: THEMES.lilac,
  tiles: [
    '##############################', // 0  ceiling
    EMPTY, // 1
    EMPTY, // 2   crusher hangs from the ceiling here (cols 15-16, rows 1-2)
    EMPTY, // 3
    EMPTY, // 4
    EMPTY, // 5
    EMPTY, // 6
    EMPTY, // 7
    EMPTY, // 8
    EMPTY, // 9
    EMPTY, // 10
    EMPTY, // 11
    '.....................#........', // 12  small wall
    '.P...................#......D.', // 13  spawn, wall, door
    '#######.....##################', // 14  pit at 7-8, fake floor at 9-11
    '#######.....##################', // 15
    '#######.....##################', // 16
  ],
  traps: [
    {
      // Floor right after the pit collapses — must jump pit + fake floor in one go.
      id: 'floor1',
      type: 'fallingFloor',
      col: 9,
      row: 14,
      length: 3,
      height: 3,
      zone: { col: 9, row: 13, w: 3, h: 1 },
    },
    {
      // Zone is wider than the block so you can bait it.
      id: 'crusher1',
      type: 'crusher',
      col: 15,
      row: 1,
      toRow: 13,
      zone: { col: 14, row: 11, w: 4, h: 3 },
    },
    {
      // Jumping over the wall pops spikes right where you land.
      id: 'spikes1',
      type: 'popSpikes',
      col: 22,
      row: 13,
      length: 2,
      zone: { col: 20, row: 8, w: 2, h: 4 },
    },
    {
      // Chakra rolling back and forth in the floor between the crusher and the wall — jump it.
      id: 'saw1',
      type: 'saw',
      from: { col: 17.6, row: 14 },
      to: { col: 20.2, row: 14 },
      speed: 2.2,
    },
    {
      // SURPRISE: hidden in the floor until you clear the wall, then it bursts out
      // in front of the door and moves up and down. Wait for it to go up, then run.
      id: 'saw2',
      say: 'Surprise!',
      type: 'saw',
      hidden: true,
      from: { col: 26.5, row: 14 },
      to: { col: 26.5, row: 8.5 },
      speed: 4.5,
      zone: { col: 22, row: 0, w: 2, h: 14 },
    },
    {
      // Clearing the wall also loosens the ceiling: wait for the saw here and you get spiked.
      id: 'ceiling1',
      type: 'fallingSpikes',
      col: 24,
      row: 0,
      length: 2,
      zone: { col: 22, row: 0, w: 2, h: 14 },
    },
  ],
};
