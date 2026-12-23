import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../constants';
import { LEVELS } from '../levels';
import { platform } from '../platform';
import { completeLevel } from '../progress';
import { hex, type Theme } from '../theme';
import { setupSharpView } from '../ui/sharp';

/** Deaths on a level before "skip this level" is offered (portals: not on every death). */
export const SKIP_AFTER_DEATHS = 5;

interface PauseData {
  index: number;
  deaths: number;
  theme: Theme;
}

/**
 * Pause screen over the (paused) level: resume, level select, and — after a few deaths, in builds
 * with ads — skip the level by watching a rewarded ad. Ads are never offered during gameplay.
 */
export class PauseScene extends Phaser.Scene {
  private busy = false;
  private text!: ReturnType<typeof setupSharpView>['text'];

  constructor() {
    super('Pause');
  }

  create(data: PauseData) {
    this.busy = false;
    const { text } = setupSharpView(this);
    this.text = text;
    const T = data.theme;
    const bg = hex(T.bg);

    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH * 3, GAME_HEIGHT * 3, T.solid, 0.55); // whole screen, strip too
    const w = 400;
    const canSkip = platform.hasAds && data.deaths >= SKIP_AFTER_DEATHS && data.index < LEVELS.length - 1;
    const h = canSkip ? 300 : 230;
    const top = GAME_HEIGHT / 2 - h / 2;
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, w, h, T.solid);
    text(GAME_WIDTH / 2, top + 44, 'PAUSED', 34, bg).setOrigin(0.5);

    let y = top + 108;
    this.button(text, y, 'Resume', T, () => this.resume());
    y += 62;
    if (canSkip) {
      this.button(text, y, 'Skip this level  ▶ watch an ad', T, () => this.skip(data), true);
      y += 62;
    }
    this.button(text, y, 'Level select', T, () => this.toMenu());

    const kb = this.input.keyboard!;
    kb.on('keydown-ESC', () => this.resume());
    kb.on('keydown-SPACE', () => this.resume());
    kb.on('keydown-ENTER', () => this.resume());
    kb.on('keydown-M', () => this.toMenu());
  }

  private button(
    text: ReturnType<typeof setupSharpView>['text'],
    y: number,
    label: string,
    T: Theme,
    onClick: () => void,
    highlight = false,
  ) {
    const bw = 320;
    const bh = 46;
    const g = this.add.graphics();
    g.fillStyle(highlight ? 0xff8a3d : T.bg).fillRect(-bw / 2, -bh / 2, bw, bh);
    const t = text(0, 0, label, 20, highlight ? '#ffffff' : hex(T.solid)).setOrigin(0.5);
    const box = this.add.container(GAME_WIDTH / 2, y, [g, t]).setSize(bw, bh).setInteractive({ useHandCursor: true });
    box.on('pointerover', () => box.setScale(1.04));
    box.on('pointerout', () => box.setScale(1));
    box.on('pointerup', onClick);
  }

  private resume() {
    if (this.busy) return;
    this.busy = true;
    this.scene.stop();
    this.scene.resume('Game');
  }

  private toMenu() {
    if (this.busy) return;
    this.busy = true;
    this.scene.stop('Game');
    this.scene.start('Menu');
  }

  private async skip(data: PauseData) {
    if (this.busy) return;
    this.busy = true;
    const watched = await platform.rewarded();
    if (!watched) {
      // No ad available (or closed early): no skip, back to the pause screen.
      this.busy = false;
      const t = this.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 175, 'No ad right now. Try again later!', 18).setOrigin(0.5);
      this.time.delayedCall(2200, () => t.destroy());
      return;
    }
    completeLevel(data.index, data.deaths);
    this.scene.stop('Game');
    this.scene.start('Game', { index: data.index + 1 }); // also closes this pause screen
  }
}
