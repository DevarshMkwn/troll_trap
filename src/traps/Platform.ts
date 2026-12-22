import Phaser from 'phaser';
import { TILE } from '../constants';
import type { PlatformDef } from '../levels/types';
import type { GameScene } from '../scenes/GameScene';
import { Trap } from './Trap';

const THICKNESS = 16;

/** A platform that shuttles back and forth. The player rides along when standing on it. */
export class Platform extends Trap<PlatformDef> {
  private plat: Phaser.GameObjects.Rectangle;
  private body: Phaser.Physics.Arcade.Body;
  private from: Phaser.Math.Vector2;
  private to: Phaser.Math.Vector2;
  private speed: number;
  private towardTo = true;

  constructor(scene: GameScene, def: PlatformDef) {
    super(scene, def);
    const w = def.width * TILE;
    // Positions are the platform centre; `row` is the tile row its top edge sits at.
    this.from = new Phaser.Math.Vector2(def.from.col * TILE + w / 2, def.from.row * TILE + THICKNESS / 2);
    this.to = new Phaser.Math.Vector2(def.to.col * TILE + w / 2, def.to.row * TILE + THICKNESS / 2);
    this.speed = def.speed * TILE;
    this.plat = scene.add.rectangle(this.from.x, this.from.y, w, THICKNESS, scene.theme.solid).setDepth(2);
    scene.physics.add.existing(this.plat);
    this.body = this.plat.body as Phaser.Physics.Arcade.Body;
    this.body.setAllowGravity(false).setImmovable(true);
    this.body.friction.set(1, 0); // carry the rider sideways
    scene.physics.add.collider(scene.player, this.plat);
    this.onReset();
  }

  update() {
    const target = this.towardTo ? this.to : this.from;
    const toTarget = target.clone().subtract(new Phaser.Math.Vector2(this.plat.x, this.plat.y));
    // Reached (or just passed) the end: snap to it and turn around.
    if (toTarget.dot(this.body.velocity) <= 0 || toTarget.length() < 1) {
      this.body.reset(target.x, target.y);
      this.towardTo = !this.towardTo;
      this.headTo(this.towardTo ? this.to : this.from);
    }
  }

  protected onTrigger() {}

  protected onReset() {
    this.body.reset(this.from.x, this.from.y);
    this.towardTo = true;
    this.headTo(this.to);
  }

  private headTo(target: Phaser.Math.Vector2) {
    const dir = target.clone().subtract(new Phaser.Math.Vector2(this.plat.x, this.plat.y)).normalize();
    this.body.setVelocity(dir.x * this.speed, dir.y * this.speed);
  }
}
