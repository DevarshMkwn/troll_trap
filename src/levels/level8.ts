import { THEMES } from '../theme';
import type { LevelData } from './types';

// THERE AND BACK. Reach the door and it flies back to the ledge above the start.
// Traps marked after: runDoor1 only wake up for the trip back, in places that were safe.
// 60 columns, 7 traps. The camera follows the cat.
//            col: 0         1         2         3         4         5
//                 012345678901234567890123456789012345678901234567890123456789
export const level8: LevelData = {
  name: 'Level 8',
  hint: 'Halfway there. Probably.',
  theme: THEMES.slate,
  tiles: [
    '############################################################', // 0
    '............................................................', // 1
    '............................................................', // 2
    '............................................................', // 3
    '............................................................', // 4
    '............................................................', // 5
    '............................................................', // 6
    '............................................................', // 7
    '............................................................', // 8
    '............................................................', // 9
    '#####.......................................................', // 10
    '............................................................', // 11
    '.......#..............#.....................................', // 12
    '..P....#..............#...............................D.....', // 13
    '#############....#############....############...###########', // 14
    '#############....#############....############...###########', // 15
    '#############....#############....############...###########', // 16
  ],
  traps: [
    {
      // Chakra pumping in the pit.
      id: 'saw1',
      type: 'saw',
      from: { col: 31.5, row: 16 },
      to: { col: 31.5, row: 9 },
      speed: 4,
    },
    {
      // Crusher. Bait it.
      id: 'crusherA',
      type: 'crusher',
      col: 40,
      row: 1,
      toRow: 13,
      zone: { col: 39, row: 11, w: 4, h: 3 },
    },
    {
      // Floor you walked over is solid... until the door runs. Coming back, it drops.
      id: 'floorBack',
      type: 'fallingFloor',
      col: 46,
      row: 14,
      length: 3,
      height: 3,
      zone: { col: 46, row: 13, w: 3, h: 1 },
      after: 'runDoor1',
    },
    {
      // The door flies all the way back to the start.
      id: 'runDoor1',
      type: 'runawayDoor',
      toCol: 2,
      toRow: 9,
      duration: 1400,
      zone: { col: 50, row: 8, w: 1, h: 6 },
      say: 'Wrong way!',
    },
    {
      // A second crusher that sleeps on the way there and wakes up on the way back.
      id: 'crusherB',
      type: 'crusher',
      col: 35,
      row: 1,
      toRow: 13,
      zone: { col: 34, row: 11, w: 4, h: 3 },
      after: 'runDoor1',
    },
    {
      // Jumping back over the wall now pops spikes where you land.
      id: 'spikesBack',
      type: 'popSpikes',
      col: 20,
      row: 13,
      length: 2,
      zone: { col: 23, row: 7, w: 1, h: 4 },
      after: 'runDoor1',
    },
    {
      // And the ceiling over the last step lets go. Climb up without stopping.
      id: 'ceilingBack',
      type: 'fallingSpikes',
      col: 7,
      row: 0,
      length: 1,
      zone: { col: 10, row: 10, w: 1, h: 4 },
      after: 'runDoor1',
    },
  ],
};
