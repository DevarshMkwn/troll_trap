import Phaser from 'phaser';
import { TILE } from '../constants';
import type { CrusherDef } from '../levels/types';
import type { GameScene } from '../scenes/GameScene';
import { Trap } from './Trap';

type Phase = 'idle' | 'drop' | 'rest' | 'rise' | 'done';

/**
 * A 2x2 chunk of ceiling — same colour as the walls, so it looks like part of the level —
 * that slams down when you get close, rests, then slowly rises.
 * Beat it by baiting it: step into its zone, step back, wait for it to go up, then run under.
 */
export class Crusher extends Trap<CrusherDef> {
  private block: Phaser.GameObjects.Rectangle;
  private collider: Phaser.Physics.Arcade.Collider;
  private homeY: number;
  private downY: number;
  private phase: Phase = 'idle';
  private timer?: Phaser.Time.TimerEvent;

  constructor(scene: GameScene, def: CrusherDef) {
    super(scene, def);
    const x = (def.col + 1) * TILE;
    this.homeY = def.row * TILE + TILE; // centre of the 2x2 block
    this.downY = (def.toRow + 1) * TILE - TILE;
    this.block = scene.add.rectangle(x, this.homeY, TILE * 2, TILE * 2, scene.theme.solid).setDepth(3);
    scene.physics.add.existing(this.block);
    (this.block.body as Phaser.Physics.Arcade.Body).setAllowGravity(false).setImmovable(true);
    this.collider = scene.physics.add.collider(scene.player, this.block);
  }

  protected onTrigger() {
    this.phase = 'drop';
    this.collider.active = false; // while falling it's lethal, not solid
    this.scene.tweens.add({
      targets: this.block,
      y: this.downY,
      duration: 200,
      ease: 'Quad.In',
      onComplete: () => {
        this.phase = 'rest';
        this.collider.active = true;
        this.scene.cameras.main.shake(120, 0.006);
        this.timer = this.scene.time.delayedCall(700, () => {
          this.phase = 'rise';
          this.scene.tweens.add({
            targets: this.block,
            y: this.homeY,
            duration: 1300,
            ease: 'Sine.InOut',
            onComplete: () => (this.phase = 'done'),
          });
        });
      },
    });
  }

  update(playerBounds: Phaser.Geom.Rectangle, alive: boolean) {
    if (alive && this.phase === 'drop') {
      const b = this.block.getBounds();
      Phaser.Geom.Rectangle.Inflate(b, -3, -2); // a little forgiving
      if (Phaser.Geom.Intersects.RectangleToRectangle(b, playerBounds)) this.scene.killPlayer();
    }
  }

  protected onReset() {
    this.scene.tweens.killTweensOf(this.block);
    this.timer?.remove();
    this.phase = 'idle';
    this.collider.active = true;
    (this.block.body as Phaser.Physics.Arcade.Body).reset(this.block.x, this.homeY);
  }
}
