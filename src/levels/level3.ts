import { THEMES } from '../theme';
import type { LevelData } from './types';

// 60 columns = two screens wide; the camera follows the cat.
//            col: 0         1         2         3         4         5
//                 012345678901234567890123456789012345678901234567890123456789
export const level3: LevelData = {
  name: 'Level 3',
  hint: "It's bigger. That's the only warning.",
  theme: THEMES.rose,
  tiles: [
    '############################################################', // 0  ceiling
    '............................................................', // 1  crushers hang in rows 1-2
    '............................................................', // 2
    '............................................................', // 3
    '............................................................', // 4
    '............................................................', // 5
    '............................................................', // 6
    '............................................................', // 7
    '............................................................', // 8
    '............................................................', // 9
    '............................................................', // 10
    '................................................###.........', // 11  top of the 3-high ledge (48-50); fake ledge 51-52
    '.............................................##.###.........', // 12
    '..P.................................#......#.##.###......D..', // 13  spawn, spike-corridor wall (36), steps, real door
    '######...##...........#############################....#####', // 14  floor: fake floor 6-8, platform pit 11-21, pit 51-54
    '######...##...........#############################....#####', // 15
    '######...##...........#############################....#####', // 16
  ],
  traps: [
    {
      // 1. Fake floor right at the start, while you still feel safe.
      id: 'floorA',
      type: 'fallingFloor',
      col: 6,
      row: 14,
      length: 3,
      height: 3,
      zone: { col: 6, row: 13, w: 3, h: 1 },
    },
    {
      // 2. Moving platform across the big pit.
      id: 'platform',
      type: 'platform',
      from: { col: 11, row: 13 },
      to: { col: 18, row: 13 },
      width: 3,
      speed: 3,
    },
    {
      // 3. SURPRISE chakra over the pit once you're riding — it comes down through your path.
      //    Walk back along the platform and wait for it to go up.
      id: 'sawPit',
      type: 'saw',
      hidden: true,
      from: { col: 18.5, row: 6 },
      to: { col: 18.5, row: 13.5 },
      speed: 5,
      zone: { col: 14, row: 8, w: 2, h: 6 },
    },
    {
      // 4. Crusher A — bait it (its zone is wider than it).
      id: 'crusherA',
      type: 'crusher',
      col: 25,
      row: 1,
      toRow: 13,
      zone: { col: 24, row: 11, w: 4, h: 3 },
    },
    {
      // 5. Crusher B right behind it — punishes anyone who sprints out from under A.
      id: 'crusherB',
      type: 'crusher',
      col: 29,
      row: 1,
      toRow: 13,
      zone: { col: 28, row: 11, w: 4, h: 3 },
    },
    {
      // 6. Chakra rolling in the floor.
      id: 'sawFloor',
      type: 'saw',
      from: { col: 32.5, row: 14 },
      to: { col: 35.5, row: 14 },
      speed: 2.5,
    },
    {
      // 7. Climb the small wall (col 36): spikes burst out of the floor and run back and forth
      //    between that wall and the stairs forever. Time your drop, dodge them, get onto step 1.
      id: 'runSpikes',
      type: 'runningSpikes',
      col: 40,
      row: 13,
      length: 2,
      speed: 6,
      zone: { col: 35, row: 9, w: 2, h: 3 },
    },
    {
      // 8. Spikes pop on the middle step as you climb — jump from step 1 straight to step 3.
      id: 'stepSpikes',
      type: 'popSpikes',
      col: 45,
      row: 11,
      length: 2,
      zone: { col: 43, row: 9, w: 2, h: 4 },
    },
    {
      // 9. The end of the high ledge is fake and drops you into the pit.
      id: 'floorB',
      type: 'fallingFloor',
      col: 51,
      row: 11,
      length: 2,
      height: 3,
      zone: { col: 51, row: 10, w: 2, h: 1 },
    },
    {
      // 10. SURPRISE chakra in the last pit, appears when you reach the top of the ledge.
      //     Watch its rhythm, then jump over to the door.
      id: 'sawLast',
      say: 'Peekaboo!',
      type: 'saw',
      hidden: true,
      from: { col: 53, row: 7 },
      to: { col: 53, row: 14.5 },
      speed: 6,
      zone: { col: 48, row: 9, w: 3, h: 2 },
    },
    {
      // The first floor tile after the platform pit is a spring that throws you back into the pit.
      // Jump off the platform a little further.
      id: 'spring1',
      type: 'spring',
      col: 22,
      row: 14,
      launch: { x: -7, y: 15 },
      say: 'BOING! Bye!',
    },
  ],
};
