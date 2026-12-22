import type { FakeWinDef } from '../levels/types';
import type { GameScene } from '../scenes/GameScene';
import { Trap } from './Trap';

/** "LEVEL COMPLETE"... just kidding. Pairs nicely with `chain`. */
export class FakeWin extends Trap<FakeWinDef> {
  protected onTrigger() {
    this.scene.fakeWin();
  }

  protected onReset() {
    // GameScene hides the box on respawn.
  }
}
