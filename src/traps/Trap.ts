import Phaser from 'phaser';
import { TILE } from '../constants';
import type { TrapDef } from '../levels/types';
import type { GameScene } from '../scenes/GameScene';

/** Base for every trap. Fired by the player walking into `zone`, or by id (chat sabotage later). */
export abstract class Trap<D extends TrapDef = TrapDef> {
  triggered = false;
  private zone?: Phaser.Geom.Rectangle;
  /** Taunt shown when the trap fires, unless the level gives its own `say`. */
  protected defaultSay?: string;

  constructor(protected scene: GameScene, readonly def: D) {
    if (def.zone) {
      const z = def.zone;
      this.zone = new Phaser.Geom.Rectangle(z.col * TILE, z.row * TILE, z.w * TILE, z.h * TILE);
    }
  }

  get id() {
    return this.def.id;
  }

  checkTrigger(playerBounds: Phaser.Geom.Rectangle) {
    if (!this.triggered && this.zone && this.armed() && Phaser.Geom.Intersects.RectangleToRectangle(this.zone, playerBounds)) {
      this.trigger();
    }
  }

  /** False while waiting for the trap named in `after` to fire. */
  protected armed() {
    return !this.def.after || this.scene.trapFired(this.def.after);
  }

  trigger() {
    if (this.triggered) return;
    this.triggered = true;
    this.onTrigger();
    for (const id of this.def.chain ?? []) this.scene.triggerById(id);
    const say = this.def.say ?? this.defaultSay;
    if (say) {
      const p = this.scene.player;
      this.scene.popText(p.x, p.y - 44, say);
    }
  }

  reset() {
    this.triggered = false;
    this.onReset();
  }

  /** Called every frame. `alive` is false while the player is dead or the level is won. */
  update(_playerBounds: Phaser.Geom.Rectangle, _alive: boolean) {}

  protected abstract onTrigger(): void;
  protected abstract onReset(): void;
}
