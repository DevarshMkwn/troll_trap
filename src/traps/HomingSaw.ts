import Phaser from 'phaser';
import { SPRITE_SCALE, TILE } from '../constants';
import type { HomingSawDef } from '../levels/types';
import type { GameScene } from '../scenes/GameScene';
import { Trap } from './Trap';

/** A chakra that hunts you: flies straight at the cat, through walls, until you get past `untilCol`. */
export class HomingSaw extends Trap<HomingSawDef> {
  private disc: Phaser.GameObjects.Image;
  private hit = new Phaser.Geom.Circle();
  private radius: number;
  private scaleBase: number;
  private hunting = false;

  constructor(scene: GameScene, def: HomingSawDef) {
    super(scene, def);
    this.defaultSay = 'it sees you';
    this.radius = def.radius ?? 20;
    this.scaleBase = (SPRITE_SCALE * this.radius) / 20;
    // In front of the terrain: it goes through walls and you should see it do it.
    this.disc = scene.add.image(0, 0, 'saw').setTint(scene.theme.solid).setDepth(4);
    this.onReset();
  }

  protected onTrigger() {
    this.disc.setVisible(true).setScale(0);
    this.scene.tweens.add({ targets: this.disc, scale: this.scaleBase, duration: 200, ease: 'Back.Out' });
    this.hunting = true;
  }

  update(playerBounds: Phaser.Geom.Rectangle, alive: boolean) {
    if (!this.disc.visible) return;
    this.disc.angle += 9;
    if (!this.hunting) return;
    const p = this.scene.player;
    if (p.x > this.def.untilCol * TILE) {
      // Gives up.
      this.hunting = false;
      this.scene.tweens.add({ targets: this.disc, scale: 0, duration: 250, onComplete: () => this.disc.setVisible(false) });
      return;
    }
    if (!alive) return;
    const dt = this.scene.game.loop.delta / 1000;
    const dx = p.x - this.disc.x;
    const dy = p.y - this.disc.y;
    const d = Math.hypot(dx, dy) || 1;
    const step = Math.min(d, this.def.speed * TILE * dt);
    this.disc.x += (dx / d) * step;
    this.disc.y += (dy / d) * step;
    this.hit.setTo(this.disc.x, this.disc.y, this.radius * 0.8);
    if (Phaser.Geom.Intersects.CircleToRectangle(this.hit, playerBounds)) this.scene.killPlayer();
  }

  protected onReset() {
    this.scene.tweens.killTweensOf(this.disc);
    this.hunting = false;
    this.disc.setPosition(this.def.col * TILE + TILE / 2, this.def.row * TILE + TILE / 2).setScale(this.scaleBase).setVisible(false);
  }
}
