import Phaser from 'phaser';
import { SPRITE_SCALE, TILE } from '../constants';
import type { SawDef } from '../levels/types';
import type { GameScene } from '../scenes/GameScene';
import { Trap } from './Trap';

/**
 * Spinning chakra that moves back and forth forever. Touch it and you die.
 * With `hidden: true` it stays invisible and harmless until its zone is entered, then bursts out.
 */
export class Saw extends Trap<SawDef> {
  private disc: Phaser.GameObjects.Image;
  private hit = new Phaser.Geom.Circle();
  private radius: number;
  private scaleBase: number;
  private from: { x: number; y: number };
  private to: { x: number; y: number };
  private active = false;

  constructor(scene: GameScene, def: SawDef) {
    super(scene, def);
    this.radius = def.radius ?? 20;
    this.scaleBase = (SPRITE_SCALE * this.radius) / 20;
    this.from = { x: def.from.col * TILE, y: def.from.row * TILE };
    this.to = { x: def.to.col * TILE, y: def.to.row * TILE };

    // Depth 1 = behind floor blocks, so a saw at floor level looks half-buried.
    // Same colour as the walls, so a half-buried saw looks like part of the floor.
    this.disc = scene.add.image(this.from.x, this.from.y, 'saw').setScale(this.scaleBase).setTint(scene.theme.solid).setDepth(1);
    this.onReset();
  }

  update(playerBounds: Phaser.Geom.Rectangle, alive: boolean) {
    if (!this.active) return;
    this.disc.angle += 9;
    if (!alive) return;
    // Slightly smaller than the drawing so near-misses feel fair.
    this.hit.setTo(this.disc.x, this.disc.y, this.radius * 0.82);
    if (Phaser.Geom.Intersects.CircleToRectangle(this.hit, playerBounds)) this.scene.killPlayer();
  }

  /** Hidden saw bursts out. */
  protected onTrigger() {
    if (!this.def.hidden) return;
    this.disc.setVisible(true).setScale(0);
    this.scene.tweens.add({ targets: this.disc, scale: this.scaleBase, duration: 160, ease: 'Back.Out' });
    this.scene.cameras.main.shake(100, 0.005);
    this.startMoving();
  }

  /** Every respawn puts the saw back to the start of its path, so each attempt is the same. */
  protected onReset() {
    this.scene.tweens.killTweensOf(this.disc);
    this.disc.setPosition(this.from.x, this.from.y).setScale(this.scaleBase).setAngle(0);
    if (this.def.hidden) {
      this.active = false;
      this.disc.setVisible(false);
    } else {
      this.disc.setVisible(true);
      this.startMoving();
    }
  }

  private startMoving() {
    this.active = true;
    const dist = Phaser.Math.Distance.Between(this.from.x, this.from.y, this.to.x, this.to.y);
    this.scene.tweens.add({
      targets: this.disc,
      x: this.to.x,
      y: this.to.y,
      duration: (dist / (this.def.speed * TILE)) * 1000,
      ease: 'Sine.InOut',
      yoyo: true,
      repeat: -1,
    });
  }
}
