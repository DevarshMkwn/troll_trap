import { THEMES } from '../theme';
import type { LevelData } from './types';

// STAIRS over a spike pit, up and down. One step collapses, the top step flings you,
// and landing on step 8 pops spikes on step 9: long-jump from step 8 straight to step 10.
// 66 columns, 4 traps. The camera follows the cat.
//            col: 0         1         2         3         4         5         6
//                 012345678901234567890123456789012345678901234567890123456789012345
export const level6: LevelData = {
  name: 'Level 6',
  hint: 'Trust nothing. Especially stairs.',
  theme: THEMES.sky,
  tiles: [
    '##################################################################', // 0
    '..................................................................', // 1
    '..................................................................', // 2
    '..................................................................', // 3
    '..................................................................', // 4
    '..................................................................', // 5
    '..................................................................', // 6
    '..................................................................', // 7
    '.............................##...................................', // 8
    '.........................##..##..##...............................', // 9
    '.........................##..##..##..##...........................', // 10
    '.................##......##..##..##..##..##.......................', // 11
    '.............##..##......##..##..##..##..##..##...................', // 12
    '..P..........##..##......##..##..##..##..##..##..##............D..', // 13
    '############.##..##......##..##..##..##..##..##..##...############', // 14
    '############^##^^##^^^^^^##^^##^^##^^##^^##^^##^^##^^^############', // 15
    '##################################################################', // 16
  ],
  traps: [
    {
      // Step 3 is not attached to anything. Land and jump straight off.
      id: 'step3',
      type: 'fallingFloor',
      col: 21,
      row: 10,
      length: 2,
      height: 6,
      zone: { col: 21, row: 9, w: 2, h: 1 },
    },
    {
      // The top step is a spring. Let go of the keys and it drops you on the next step;
      // keep holding right and you sail into the pit.
      id: 'spring1',
      type: 'spring',
      col: 30,
      row: 8,
      launch: { x: 6, y: 14 },
    },
    {
      // Land on step 8 and spikes pop on step 9 (you see them come up, standing safely).
      // Long-jump from step 8 over them to step 10. Skipping step 8 (7 -> 9) also works.
      id: 'step9',
      type: 'popSpikes',
      col: 45,
      row: 11,
      length: 2,
      zone: { col: 41, row: 10, w: 2, h: 1 },
    },
    {
      // Safe at last... BONK. An invisible block in front of the door.
      id: 'block1',
      type: 'hiddenBlock',
      col: 60,
      row: 13,
    },
  ],
};
