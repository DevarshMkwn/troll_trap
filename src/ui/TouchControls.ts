import Phaser from 'phaser';
import { CONTROLS_H, GAME_HEIGHT, GAME_WIDTH } from '../constants';

interface Button {
  x: number;
  y: number;
  r: number;
}

/** On-screen buttons for phones. Supports holding a direction and jumping at the same time. */
export class TouchControls {
  left = false;
  right = false;
  jump = false;
  readonly enabled: boolean;

  // In the strip below the game (phones), so the buttons never cover the level.
  private leftBtn: Button = { x: 78, y: GAME_HEIGHT + CONTROLS_H / 2, r: 48 };
  private rightBtn: Button = { x: 196, y: GAME_HEIGHT + CONTROLS_H / 2, r: 48 };
  private jumpBtn: Button = { x: GAME_WIDTH - 90, y: GAME_HEIGHT + CONTROLS_H / 2, r: 50 };
  private icons = new Map<Button, Phaser.GameObjects.Graphics>();

  /** Display objects (so the game can put them on the fixed UI camera). */
  get objects() {
    return [...this.icons.values()];
  }

  constructor(private scene: Phaser.Scene) {
    this.enabled = scene.sys.game.device.input.touch && CONTROLS_H > 0;
    if (!this.enabled) return;

    // Vector shapes (not images) so they're always sharp.
    const draw = (btn: Button, icon: 'left' | 'right' | 'up') => {
      const g = scene.add.graphics().setDepth(100);
      // Light buttons on the dark strip.
      g.fillStyle(0xffffff, 0.14).fillCircle(btn.x, btn.y, btn.r);
      g.lineStyle(2, 0xffffff, 0.35).strokeCircle(btn.x, btn.y, btn.r);
      g.fillStyle(0xffffff, 0.85);
      const s = btn.r * 0.38;
      if (icon === 'left') g.fillTriangle(btn.x - s, btn.y, btn.x + s * 0.7, btn.y - s, btn.x + s * 0.7, btn.y + s);
      if (icon === 'right') g.fillTriangle(btn.x + s, btn.y, btn.x - s * 0.7, btn.y - s, btn.x - s * 0.7, btn.y + s);
      if (icon === 'up') g.fillTriangle(btn.x, btn.y - s, btn.x - s, btn.y + s * 0.7, btn.x + s, btn.y + s * 0.7);
      this.icons.set(btn, g);
    };
    draw(this.leftBtn, 'left');
    draw(this.rightBtn, 'right');
    draw(this.jumpBtn, 'up');
  }

  update() {
    this.left = this.right = this.jump = false;
    if (!this.enabled) return;
    const cam = this.scene.cameras.getCamera('ui') ?? this.scene.cameras.main;
    for (const p of this.scene.input.manager.pointers) {
      if (!p.isDown) continue;
      const w = cam.getWorldPoint(p.x, p.y); // screen pixels -> world coordinates
      if (this.hit(w, this.leftBtn)) this.left = true;
      else if (this.hit(w, this.rightBtn)) this.right = true;
      else if (w.x > GAME_WIDTH / 2 && w.y > 70) this.jump = true; // right half = jump (top strip is for the HUD buttons)
    }
    for (const [btn, g] of this.icons) {
      const pressed = (btn === this.leftBtn && this.left) || (btn === this.rightBtn && this.right) || (btn === this.jumpBtn && this.jump);
      g.setAlpha(pressed ? 1 : 0.6);
    }
  }

  // Generous hit areas (1.4x radius) so thumbs don't miss.
  private hit(p: { x: number; y: number }, b: Button) {
    return Phaser.Math.Distance.Between(p.x, p.y, b.x, b.y) <= b.r * 1.4;
  }
}
