import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../constants';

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

  private leftBtn: Button = { x: 80, y: GAME_HEIGHT - 75, r: 52 };
  private rightBtn: Button = { x: 200, y: GAME_HEIGHT - 75, r: 52 };
  private jumpBtn: Button = { x: GAME_WIDTH - 90, y: GAME_HEIGHT - 80, r: 60 };
  private icons = new Map<Button, Phaser.GameObjects.Graphics>();

  /** Display objects (so the game can put them on the fixed UI camera). */
  get objects() {
    return [...this.icons.values()];
  }

  constructor(private scene: Phaser.Scene) {
    this.enabled = scene.sys.game.device.input.touch;
    if (!this.enabled) return;

    // Vector shapes (not images) so they're always sharp.
    const draw = (btn: Button, icon: 'left' | 'right' | 'up') => {
      const g = scene.add.graphics().setDepth(100);
      // Dark see-through buttons: readable on every light, flat theme.
      g.fillStyle(0x000000, 0.12).fillCircle(btn.x, btn.y, btn.r);
      g.fillStyle(0x000000, 0.45);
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
      else if (w.x > GAME_WIDTH / 2 && w.y > 70) this.jump = true; // right half = jump (top strip is for the menu button)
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
