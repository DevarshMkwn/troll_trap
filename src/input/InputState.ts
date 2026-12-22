import Phaser from 'phaser';
import type { TouchControls } from '../ui/TouchControls';

type Keys = Record<'LEFT' | 'RIGHT' | 'UP' | 'A' | 'D' | 'W' | 'SPACE', Phaser.Input.Keyboard.Key>;

/** One place that merges keyboard + touch into simple flags the player reads. */
export class InputState {
  left = false;
  right = false;
  jumpHeld = false;
  /** True only on the frame jump was first pressed. */
  jumpPressed = false;

  private prevJump = false;
  private keys: Keys;

  constructor(scene: Phaser.Scene, private touch: TouchControls) {
    this.keys = scene.input.keyboard!.addKeys('LEFT,RIGHT,UP,A,D,W,SPACE') as Keys;
  }

  update() {
    const k = this.keys;
    this.left = k.LEFT.isDown || k.A.isDown || this.touch.left;
    this.right = k.RIGHT.isDown || k.D.isDown || this.touch.right;
    const jump = k.SPACE.isDown || k.UP.isDown || k.W.isDown || this.touch.jump;
    this.jumpPressed = jump && !this.prevJump;
    this.jumpHeld = jump;
    this.prevJump = jump;
  }
}
