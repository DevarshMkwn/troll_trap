import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH, SPRITE_SCALE, view } from '../constants';
import { LEVELS } from '../levels';
import { platform } from '../platform';
import { bestDeaths, continueIndex, isCleared, isUnlocked } from '../progress';
import { hex, MENU_THEME } from '../theme';
import { drawBackground, setupSharpView } from '../ui/sharp';
import { addFullscreenButton } from '../ui/fullscreen';

const SLOTS = 40; // 4 rows of 10 — empty slots show "soon"
const COLS = 10;
const SIZE = 58;
const GAP = 13;
const T = MENU_THEME;

export class MenuScene extends Phaser.Scene {
  private starting = false;

  constructor() {
    super('Menu');
  }

  create() {
    this.starting = false;
    const { text } = setupSharpView(this);
    drawBackground(this, T.bg);
    this.cameras.main.fadeIn(160, (T.solid >> 16) & 255, (T.solid >> 8) & 255, T.solid & 255);

    // Flat frame: solid band at the top and bottom
    const frame = this.add.graphics().fillStyle(T.solid);
    // (Extended far past the edges: the screen can be wider or taller than the menu.)
    frame.fillRect(-4000, -4000, GAME_WIDTH + 8000, 4032).fillRect(-4000, GAME_HEIGHT - 64, GAME_WIDTH + 8000, 4064);
    // The real screen edges, in menu coordinates (the 960x544 menu sits in the middle).
    const left = GAME_WIDTH / 2 - view.w / 2;
    const right = GAME_WIDTH / 2 + view.w / 2;
    // Screen changed shape (rotated, resized, fullscreen): lay the menu out again.
    const relayout = () => this.scene.restart();
    this.game.events.on('zoom-changed', relayout);
    this.events.once('shutdown', () => this.game.events.off('zoom-changed', relayout));

    // Title
    const title = text(GAME_WIDTH / 2, 100, 'TROLL TRAP', 72, hex(T.solid)).setOrigin(0.5);
    this.tweens.add({ targets: title, angle: { from: -1.5, to: 1.5 }, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    text(GAME_WIDTH / 2, 158, 'The platformer that hates you', 20, hex(T.solid), false).setOrigin(0.5).setAlpha(0.75);

    // Our runner, bouncing next to the title (whole art pixels: 2x scale)
    const cat = this.add.image(GAME_WIDTH / 2 + 235, 108, 'player', 'jump').setScale(SPRITE_SCALE * 2);
    this.tweens.add({ targets: cat, y: 78, duration: 380, yoyo: true, repeat: -1, ease: 'Quad.Out' });

    // Level grid
    const gridW = COLS * SIZE + (COLS - 1) * GAP;
    const startX = GAME_WIDTH / 2 - gridW / 2 + SIZE / 2;
    for (let i = 0; i < SLOTS; i++) {
      const x = startX + (i % COLS) * (SIZE + GAP);
      const y = 214 + Math.floor(i / COLS) * (SIZE + GAP);
      this.levelButton(i, x, y, text);
    }

    // Bottom prompt, on the solid band
    const touch = this.sys.game.device.input.touch;
    const prompt = text(
      GAME_WIDTH / 2,
      GAME_HEIGHT - 32,
      touch ? 'Tap a level to play' : `Click a level  ·  SPACE to continue (Level ${continueIndex() + 1})`,
      18,
      hex(T.bg),
      false,
    ).setOrigin(0.5);
    this.tweens.add({ targets: prompt, alpha: 0.45, duration: 900, yoyo: true, repeat: -1 });

    // "Support the dev" link (web builds only, when a tip URL is configured).
    if (platform.tipUrl) {
      // (Phones: on the bottom band, away from the top edge where iPhone Safari takes taps.)
      const tip = text(right - 16, touch ? GAME_HEIGHT - 32 : 16, '♥ Support the dev', touch ? 20 : 16, hex(T.bg)).setOrigin(1, 0.5);
      tip.setInteractive({ useHandCursor: true });
      tip.on('pointerover', () => tip.setAlpha(0.75));
      tip.on('pointerout', () => tip.setAlpha(1));
      tip.on('pointerup', () => window.open(platform.tipUrl, '_blank', 'noopener'));
    }

    const fs = addFullscreenButton(this, touch ? left + 80 : left + 28, touch ? GAME_HEIGHT - 32 : 16, T.bg);
    if (fs && touch) {
      // Bigger for thumbs.
      fs.setSize(64, 64);
      (fs.input!.hitArea as Phaser.Geom.Rectangle).setSize(64, 64);
      (fs.list[0] as Phaser.GameObjects.Graphics).setScale(1.5);
    }

    // Ignore held-down key repeats (e.g. Space still held from finishing a level).
    const go = (e: KeyboardEvent) => !e.repeat && this.play(continueIndex());
    this.input.keyboard!.on('keydown-SPACE', go);
    this.input.keyboard!.on('keydown-ENTER', go);
  }

  private levelButton(i: number, x: number, y: number, text: ReturnType<typeof setupSharpView>['text']) {
    const exists = i < LEVELS.length;
    const unlocked = exists && isUnlocked(i);
    const cleared = exists && isCleared(i);
    const current = exists && i === continueIndex();

    const g = this.add.graphics();
    const parts: Phaser.GameObjects.GameObject[] = [g];
    const half = SIZE / 2;

    if (!exists) {
      // Future level: just an outline
      g.lineStyle(3, T.solid, 0.35).strokeRect(-half, -half, SIZE, SIZE);
      parts.push(text(0, 0, 'soon', 14, hex(T.solid), false).setOrigin(0.5).setAlpha(0.45));
    } else if (!unlocked) {
      g.fillStyle(T.solid, 0.3).fillRect(-half, -half, SIZE, SIZE);
      parts.push(text(0, 0, String(i + 1), 22, hex(T.bg)).setOrigin(0.5));
    } else {
      g.fillStyle(T.solid).fillRect(-half, -half, SIZE, SIZE);
      if (current && !cleared) g.lineStyle(4, 0xff8a3d).strokeRect(-half - 6, -half - 6, SIZE + 12, SIZE + 12);
      parts.push(text(0, cleared ? -7 : 0, String(i + 1), 25, hex(T.bg)).setOrigin(0.5));
      const best = bestDeaths(i);
      if (best !== undefined) parts.push(text(0, 16, `☠ ${best}`, 12, hex(T.bg), false).setOrigin(0.5).setAlpha(0.85));
    }

    const box = this.add.container(x, y, parts);
    if (!unlocked) return;

    box.setSize(SIZE, SIZE).setInteractive({ useHandCursor: true });
    box.on('pointerover', () => this.tweens.add({ targets: box, scale: 1.08, duration: 120 }));
    box.on('pointerout', () => this.tweens.add({ targets: box, scale: 1, duration: 120 }));
    box.on('pointerup', () => this.play(i));
  }

  private play(index: number) {
    if (this.starting) return;
    this.starting = true;
    this.cameras.main.fadeOut(160, (T.solid >> 16) & 255, (T.solid >> 8) & 255, T.solid & 255);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Game', { index }));
  }
}
