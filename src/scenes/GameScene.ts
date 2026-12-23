import Phaser from 'phaser';
import { CONTROLS_H, GAME_HEIGHT, GAME_WIDTH, SPRITE_SCALE, TILE, view } from '../constants';
import { InputState } from '../input/InputState';
import { LEVELS } from '../levels';
import { platform } from '../platform';
import { SKIP_AFTER_DEATHS } from './PauseScene';
import { completeLevel, continueIndex } from '../progress';
import type { LevelData } from '../levels/types';
import { Player } from '../objects/Player';
import { createTrap } from '../traps';
import type { Trap } from '../traps/Trap';
import { TouchControls } from '../ui/TouchControls';
import { drawBackground, setupSharpView } from '../ui/sharp';
import { addFullscreenButton } from '../ui/fullscreen';
import { hex, type Theme } from '../theme';

type State = 'play' | 'dead' | 'won';

export class GameScene extends Phaser.Scene {
  player!: Player;
  door!: Phaser.Physics.Arcade.Image;
  /** Every solid '#' tile (for traps that roll or bounce along the terrain). */
  blocks!: Phaser.Physics.Arcade.StaticGroup;

  private levelIndex = 0;

  get theme(): Theme {
    return this.level.theme;
  }

  private level: LevelData = LEVELS[0];
  private traps: Trap[] = [];
  private state: State = 'play';
  private leaving = false;
  private worldW = GAME_WIDTH;
  private worldH = GAME_HEIGHT;
  private refreshView!: () => void;
  private menuBtn!: Phaser.GameObjects.Container;
  private fullscreenBtn?: Phaser.GameObjects.Container;
  private hintText?: Phaser.GameObjects.Text;
  private deaths = 0;
  private spawn = { x: 0, y: 0 };
  private doorHome = { x: 0, y: 0 };

  private touch!: TouchControls;
  private input2!: InputState;
  private text!: ReturnType<typeof setupSharpView>['text'];
  private hudLevel!: Phaser.GameObjects.Text;
  private hudDeaths!: Phaser.GameObjects.Text;
  private winBox!: Phaser.GameObjects.Container;
  private winDeaths!: Phaser.GameObjects.Text;
  private winPrompt!: Phaser.GameObjects.Text;
  private burst!: Phaser.GameObjects.Particles.ParticleEmitter;
  private debris!: Phaser.GameObjects.Particles.ParticleEmitter;
  private hudReverse!: Phaser.GameObjects.Text;
  /** One-off tips over the level, e.g. "Stuck? Pause to skip this level". */
  private hudTip!: Phaser.GameObjects.Text;
  /** Static spikes from the grid: '^' kill, 'h' are harmless look-alikes. */
  private spikeHits: Phaser.Geom.Rectangle[] = [];
  private fakeSpikeHits: Phaser.Geom.Rectangle[] = [];
  private fakeSpikesLaughed = false;
  private dark!: Phaser.GameObjects.Image;
  private gravityFactor = 1;
  /** Wind in px/s (+ right). With gusts it only blows for windOn ms out of every windOn + windOff. */
  private windX = 0;
  private windOn = 0;
  private windOff = 0;
  private windStart = 0;
  private windStreaks!: Phaser.GameObjects.Particles.ParticleEmitter;
  private winTitle!: Phaser.GameObjects.Text;
  private fakeWinTimers: Phaser.Time.TimerEvent[] = [];
  private darkTimer?: Phaser.Time.TimerEvent;
  /** Scene time until which left/right are swapped (reverseControls trap). */
  private reverseUntil = 0;
  /** Gravity points up (flipGravity trap). */
  private flipped = false;
  /** Scene time until which the view is upside down (flipScreen trap); Infinity = until respawn. */
  private screenFlipUntil = 0;
  private screenFlipped = false;
  /** Extra camera zoom from the zoom trap (1 = normal). */
  private zoomFactor = 1;
  /** Touched a fake checkpoint since the last respawn. */
  private fakeCp = false;
  /** No teleporting again until this time (so portals can't ping-pong). */
  private teleportUntil = 0;
  /** Invisible cat (invisible trap) until this time. */
  private invisUntil = 0;
  private lastPrint = 0;
  /** Inputs arrive `lagDelay` ms late until `lagUntil` (lag trap). */
  private lagDelay = 0;
  private lagUntil = 0;
  private lagBuf: { t: number; left: boolean; right: boolean; held: boolean; pressed: boolean }[] = [];
  private lagOut = { left: false, right: false, held: false };
  /** Swaying view (dizzy trap). */
  private dizzyStart = 0;
  private dizzyUntil = 0;
  private dizzyAmount = 0;
  private dizzyActive = false;

  constructor() {
    super('Game');
  }

  create(data: { index?: number }) {
    this.levelIndex = Phaser.Math.Clamp(data.index ?? continueIndex(), 0, LEVELS.length - 1);
    this.level = LEVELS[this.levelIndex];
    this.traps = [];
    this.deaths = 0;
    this.state = 'play';
    this.leaving = false;
    this.reverseUntil = 0;
    this.gravityFactor = 1;
    this.flipped = false;
    this.screenFlipUntil = 0;
    this.screenFlipped = false;
    this.zoomFactor = 1;
    this.fakeCp = false;
    this.teleportUntil = 0;
    this.invisUntil = 0;
    this.lagUntil = 0;
    this.lagBuf = [];
    this.dizzyUntil = 0;
    this.dizzyActive = false;
    this.windX = 0;
    this.fakeWinTimers = [];
    this.spikeHits = [];
    this.fakeSpikeHits = [];
    this.fakeSpikesLaughed = false;
    const sharp = setupSharpView(this);
    this.text = sharp.text;
    this.refreshView = sharp.refresh;
    this.hintText = undefined;
    drawBackground(this, this.theme.bg);
    this.cameras.main.fadeIn(160, ...rgb(this.theme.solid));

    // Walls on left/right/top, but falling off the bottom kills you.
    // Level size comes from the grid — wider levels scroll.
    this.worldW = this.level.tiles[0].length * TILE;
    this.worldH = this.level.tiles.length * TILE;
    this.physics.world.setBounds(0, 0, this.worldW, this.worldH);
    this.physics.world.setBoundsCollision(true, true, true, false);
    this.physics.world.gravity.y = 1400; // gravity traps change this; start every level normal

    // Build the level from the tile grid. Terrain is drawn as one flat shape (no seams between
    // tiles); each '#' also gets an invisible solid body for collisions.
    const blocks = (this.blocks = this.physics.add.staticGroup());
    const terrain = this.add.graphics().setDepth(2).fillStyle(this.theme.solid);
    this.level.tiles.forEach((line, row) => {
      [...line].forEach((ch, col) => {
        const cx = col * TILE + TILE / 2;
        if (ch === '#' || ch === 'F') {
          terrain.fillRect(col * TILE, row * TILE, TILE, TILE);
          // 'F' looks exactly like a block but has no body: walk right through.
          if (ch === '#') {
            const zone = this.add.zone(cx, row * TILE + TILE / 2, TILE, TILE);
            blocks.add(zone);
            // Faces touching another solid tile are inside the terrain: turn them off, or the
            // player snags on the seams (e.g. "standing" on a wall while falling against it).
            const solid = (r: number, c: number) => this.level.tiles[r]?.[c] === '#';
            const cc = (zone.body as Phaser.Physics.Arcade.StaticBody).checkCollision;
            cc.up = !solid(row - 1, col);
            cc.down = !solid(row + 1, col);
            cc.left = !solid(row, col - 1);
            cc.right = !solid(row, col + 1);
          }
        } else if (ch === '^' || ch === 'h') {
          const floorY = (row + 1) * TILE;
          this.add.image(cx, floorY, 'spike').setScale(SPRITE_SCALE).setOrigin(0.5, 1).setTint(this.theme.solid).setDepth(1);
          // Same forgiving hitbox as the other spikes.
          (ch === '^' ? this.spikeHits : this.fakeSpikeHits).push(new Phaser.Geom.Rectangle(col * TILE + 3, floorY - 12, TILE - 6, 12));
        } else if (ch === 'v') {
          // Hanging from the block above.
          const topY = row * TILE;
          this.add.image(cx, topY, 'spike').setScale(SPRITE_SCALE).setOrigin(0.5, 0).setFlipY(true).setTint(this.theme.solid).setDepth(1);
          this.spikeHits.push(new Phaser.Geom.Rectangle(col * TILE + 3, topY, TILE - 6, 12));
        } else if (ch === 'P') this.spawn = { x: cx, y: (row + 1) * TILE - 16 };
        else if (ch === 'D') this.doorHome = { x: cx, y: (row + 1) * TILE };
      });
    });

    this.drawOutside();

    this.door = this.physics.add
      .image(this.doorHome.x, this.doorHome.y, 'door')
      .setScale(SPRITE_SCALE)
      .setOrigin(0.5, 1)
      .setDepth(1);
    (this.door.body as Phaser.Physics.Arcade.Body).setAllowGravity(false).setImmovable(true);

    this.player = new Player(this, this.spawn.x, this.spawn.y);
    this.physics.add.collider(this.player, blocks);
    this.physics.add.overlap(this.player, this.door, () => this.win());

    this.traps = this.level.traps.map((def) => createTrap(this, def));

    this.burst = this.add.particles(0, 0, 'dot', {
      speed: { min: 120, max: 380 },
      lifespan: 550,
      scale: { start: SPRITE_SCALE * 1.2, end: 0 },
      tint: [0x15161c, 0x3a3c48, this.theme.solid],
      gravityY: 900,
      emitting: false,
    });
    this.burst.setDepth(6);
    this.debris = this.add.particles(0, 0, 'dot', {
      speed: { min: 60, max: 240 },
      angle: { min: 200, max: 340 },
      lifespan: 450,
      scale: { start: SPRITE_SCALE * 0.9, end: 0 },
      tint: this.theme.solid,
      gravityY: 900,
      emitting: false,
    });
    this.debris.setDepth(6);
    // Lights-out overlay: a huge dark sheet with a soft hole that follows the cat.
    // Wind streaks: thin dashes drifting across the view while the wind blows.
    this.windStreaks = this.add.particles(0, 0, 'dot', {
      x: { min: 0, max: view.w },
      y: { min: 40, max: GAME_HEIGHT - 20 },
      lifespan: 700,
      scaleX: SPRITE_SCALE * 4,
      scaleY: SPRITE_SCALE * 0.35,
      alpha: { start: 0.5, end: 0 },
      tint: this.theme.solid,
      frequency: 25,
      emitting: false,
    });
    this.windStreaks.setDepth(7);
    this.dark = this.add.image(0, 0, 'dark').setScale(10).setTint(this.theme.solid).setDepth(30).setVisible(false);

    this.touch = new TouchControls(this);
    this.input2 = new InputState(this, this.touch);
    this.buildHud();
    this.buildMenuButton();
    this.buildWinBox();
    this.showHint();
    this.setupCameras();
    // The sharp view resets the zoom when the window changes size; put the zoom trap back on top.
    // (and re-fit the view to the new screen shape).
    const rezoom = () => {
      this.cameras.main.setZoom(view.zoom * this.zoomFactor);
      this.layoutView();
    };
    this.game.events.on('zoom-changed', rezoom);
    this.events.once('shutdown', () => this.game.events.off('zoom-changed', rezoom));

    this.input.keyboard!.on('keydown-R', () => this.state === 'play' && this.killPlayer());
    this.input.keyboard!.on('keydown-ESC', () => this.openPause());
    this.input.keyboard!.on('keydown-M', () => this.goToMenu());
    // Back from the pause screen: playing again.
    this.events.off('resume', this.onResume, this);
    this.events.on('resume', this.onResume, this);
    platform.gameplayStart();
    // Developer shortcut while testing: number keys jump straight to a level.
    if (import.meta.env.DEV) {
      this.input.keyboard!.on('keydown', (e: KeyboardEvent) => {
        const n = Number(e.key);
        if (n >= 1 && n <= LEVELS.length) this.scene.restart({ index: n - 1 });
      });
    }
  }

  update(time: number, delta: number) {
    this.touch.update();
    this.input2.update();
    this.applyLag();
    const reversed = this.state === 'play' && this.time.now < this.reverseUntil;
    const status: string[] = [];
    if (reversed) {
      const { left, right } = this.input2;
      this.input2.left = right;
      this.input2.right = left;
      status.push(`CONTROLS REVERSED  ${((this.reverseUntil - this.time.now) / 1000).toFixed(1)}`);
    }
    if (this.screenFlipped && this.screenFlipUntil !== Infinity) {
      if (this.time.now >= this.screenFlipUntil) this.unflipScreen();
      else status.push(`UPSIDE DOWN  ${((this.screenFlipUntil - this.time.now) / 1000).toFixed(1)}`);
    }
    if (this.flipped) status.push('GRAVITY FLIPPED');
    if (this.state === 'play' && this.time.now < this.invisUntil) status.push('INVISIBLE');
    if (this.state === 'play' && this.time.now < this.lagUntil) status.push('LAG');
    if (this.player.speedFactor > 1) status.push('TOO FAST');
    else if (this.player.speedFactor < 1) status.push('SLOW LEGS');
    if (this.player.grip < 1) status.push('SLIPPERY');
    if (this.gravityFactor < 1) status.push('LOW GRAVITY');
    else if (this.gravityFactor > 1) status.push('HEAVY');
    const wind = this.currentWind();
    if (wind !== 0) status.push(wind > 0 ? 'WIND >>>' : '<<< WIND');
    this.player.wind = this.state === 'play' ? wind : 0;
    this.updateWindStreaks(wind);
    this.hudReverse.setText(status.join('   ·   ')).setVisible(status.length > 0);
    if (this.dark.visible) this.dark.setPosition(this.player.x, this.player.y);
    this.updateInvisible();
    this.updateDizzy();

    if (this.state === 'play') {
      this.player.tick(this.input2, time, delta / 1000);
      const bounds = this.player.getBounds();
      for (const trap of this.traps) trap.checkTrigger(bounds);
      for (const trap of this.traps) trap.update(bounds, true);
      this.checkStaticSpikes(bounds);
      if (this.player.y > this.worldH + 40 || this.player.y < -40) this.killPlayer();
    } else {
      const bounds = this.player.getBounds();
      for (const trap of this.traps) trap.update(bounds, false);
      if (this.state === 'won' && this.input2.jumpPressed) this.nextLevel();
    }
  }

  /** Fire a trap by id. Phase 2: Twitch chat will call this. */
  triggerById(id: string) {
    this.traps.find((t) => t.id === id)?.trigger();
  }

  /** Swap left and right for `ms` (reverseControls trap). */
  reverseControls(ms: number) {
    this.reverseUntil = this.time.now + ms;
    this.cameras.main.flash(140, ...rgb(this.theme.bg));
  }

  /** Little burst of wall-coloured chips (spikes shattering, etc). */
  puff(x: number, y: number, count = 10) {
    this.debris.explode(count, x, y);
  }

  killPlayer() {
    if (this.state !== 'play') return;
    this.state = 'dead';
    this.deaths++;
    this.updateHud(true);
    if (platform.hasAds && this.deaths === SKIP_AFTER_DEATHS && this.levelIndex < LEVELS.length - 1) {
      this.showTip(`Stuck? ${this.touch.enabled ? 'Tap the menu button' : 'Press ESC'} to skip this level`);
    }
    this.burst.explode(28, this.player.x, Math.min(this.player.y, this.worldH - 10));
    this.player.kill();
    this.cameras.main.shake(180, 0.012);
    this.cameras.main.flash(120, 255, 60, 60);
    this.time.delayedCall(450, () => this.resetLevel());
  }

  // ---------------------------------------------------------------- view

  /**
   * Two cameras: 'world' follows the cat through the (possibly wide) level; 'ui' stays fixed
   * and only draws the HUD, menu button, win box, hint and touch buttons.
   */
  private setupCameras() {
    const ui: Phaser.GameObjects.GameObject[] = [this.hudLevel, this.hudDeaths, this.hudReverse, this.hudTip, this.menuBtn, this.winBox, ...this.touch.objects];
    if (this.fullscreenBtn) ui.push(this.fullscreenBtn);
    if (this.hintText) ui.push(this.hintText);

    const world = this.cameras.main;
    world.setName('world');

    world.startFollow(this.player, true, 0.12, 0.12);
    world.centerOn(this.spawn.x, this.spawn.y);
    world.ignore(ui);

    const uiCam = this.cameras.add(0, 0, this.scale.width, this.scale.height, false, 'ui');
    uiCam.ignore(this.children.list.filter((o) => !ui.includes(o)));
    this.refreshView();
    this.layoutView();
  }

  /**
   * Fit everything to the screen's shape. The camera may scroll past the level's edges only as far
   * as needed to fill a screen that's wider or taller than the level (the level stays centred),
   * and the HUD and touch buttons go to the real screen edges.
   */
  private layoutView() {
    const visW = view.w;
    const visH = view.h - CONTROLS_H;
    const ex = Math.max(0, visW - this.worldW);
    const ey = Math.max(0, visH - this.worldH);
    this.cameras.main.setBounds(-ex / 2, -ey / 2, this.worldW + ex, this.worldH + ey);

    const cx = view.w / 2;
    if (this.touch.enabled) {
      // Phones: in the controls strip, big and away from the screen's rounded corners (and from
      // the top edge, where iPhone Safari takes taps to show its toolbar).
      const y = view.h - CONTROLS_H / 2;
      this.menuBtn.setPosition(cx + 45, y);
      this.fullscreenBtn?.setPosition(cx - 45, y);
      this.touch.exclude.length = 0;
      for (const b of [this.menuBtn, this.fullscreenBtn]) {
        if (!b) continue;
        b.setSize(64, 64);
        (b.input!.hitArea as Phaser.Geom.Rectangle).setSize(64, 64);
        (b.list[0] as Phaser.GameObjects.Graphics).setScale(1.5);
        this.touch.exclude.push({ x: b.x, y: b.y, r: 32 });
      }
    } else {
      this.menuBtn.x = view.w - 28;
      this.fullscreenBtn?.setX(view.w - 72);
    }
    this.hudReverse.x = cx;
    this.hudTip.x = cx;
    if (this.hintText) this.hintText.x = cx;
    this.winBox.setPosition(cx, visH / 2 - 30);
    this.touch.layout();
  }

  /**
   * Solid wall colour around the level, so screens bigger than the level never show empty space.
   * Above the ceiling and below the floor it only continues solid tiles: holes stay holes.
   */
  private drawOutside() {
    const T = this.level.tiles;
    const cols = T[0].length;
    const rows = T.length;
    const B = 4000;
    const g = this.add.graphics().setDepth(2).fillStyle(this.theme.solid);
    const solid = (r: number, c: number) => T[r][c] === '#' || T[r][c] === 'F';
    for (const [r, y] of [[0, -B], [rows - 1, this.worldH]]) {
      let run = -1;
      for (let c = 0; c <= cols; c++) {
        const s = c < cols && solid(r, c);
        if (s && run < 0) run = c;
        if (!s && run >= 0) {
          g.fillRect(run * TILE, y, (c - run) * TILE, B);
          run = -1;
        }
      }
    }
    // Walls left and right of the level, top to bottom.
    g.fillRect(-B, -B, B, this.worldH + 2 * B);
    g.fillRect(this.worldW, -B, B, this.worldH + 2 * B);
  }

  /** True once the trap with this id has fired (and the level hasn't reset since). */
  trapFired(id: string) {
    return this.traps.find((t) => t.id === id)?.triggered ?? false;
  }

  /** Turn the lights off for `ms` (lightsOut trap). */
  lightsOut(ms: number) {
    this.darkTimer?.remove();
    this.tweens.killTweensOf(this.dark);
    this.dark.setVisible(true).setPosition(this.player.x, this.player.y);
    this.tweens.add({ targets: this.dark, alpha: { from: this.dark.alpha < 1 ? this.dark.alpha : 0, to: 0.97 }, duration: 120 });
    this.darkTimer = this.time.delayedCall(ms, () =>
      this.tweens.add({ targets: this.dark, alpha: 0, duration: 400, onComplete: () => this.dark.setVisible(false) }),
    );
  }

  private checkStaticSpikes(b: Phaser.Geom.Rectangle) {
    for (const r of this.spikeHits) {
      if (Phaser.Geom.Intersects.RectangleToRectangle(r, b)) return this.killPlayer();
    }
    if (this.fakeSpikesLaughed) return;
    for (const r of this.fakeSpikeHits) {
      if (Phaser.Geom.Intersects.RectangleToRectangle(r, b)) {
        this.fakeSpikesLaughed = true;
        this.popText(this.player.x, this.player.y - 44, 'fake lol');
        return;
      }
    }
  }

  /** Multiply gravity (gravity trap). 1 = normal. */
  setGravity(factor: number) {
    this.gravityFactor = factor;
    this.physics.world.gravity.y = 1400 * factor * (this.flipped ? -1 : 1);
  }

  /** Gravity up (true) or down (false). Falling off the TOP of the world kills you while flipped. */
  setFlipped(flipped: boolean) {
    if (flipped === this.flipped) return;
    this.flipped = flipped;
    this.player.setFlipped(flipped);
    this.physics.world.setBoundsCollision(true, true, !flipped, false);
    this.setGravity(this.gravityFactor);
  }

  /** View upside down for `ms` (0 = until respawn). */
  flipScreen(ms: number) {
    this.screenFlipped = true;
    this.screenFlipUntil = ms > 0 ? this.time.now + ms : Infinity;
    const cam = this.cameras.main;
    this.tweens.killTweensOf(cam);
    this.tweens.add({ targets: cam, rotation: Math.PI, duration: 450, ease: 'Sine.InOut' });
  }

  private unflipScreen(instant = false) {
    this.screenFlipped = false;
    this.screenFlipUntil = 0;
    const cam = this.cameras.main;
    this.tweens.killTweensOf(cam);
    if (instant) cam.setRotation(0);
    else this.tweens.add({ targets: cam, rotation: 0, duration: 450, ease: 'Sine.InOut' });
  }

  /** Extra camera zoom (zoom trap); 1 = normal. */
  setZoomFactor(factor: number, instant = false) {
    this.zoomFactor = factor;
    const cam = this.cameras.main;
    if (instant) cam.setZoom(view.zoom * factor);
    else this.tweens.add({ targets: cam, zoom: view.zoom * factor, duration: 600, ease: 'Sine.InOut' });
  }

  /** The cat turns invisible for `ms` (0 = until respawn); it leaves faint footprints. */
  setInvisible(ms: number) {
    this.invisUntil = ms > 0 ? this.time.now + ms : Infinity;
    this.puff(this.player.x, this.player.y, 14);
  }

  private updateInvisible() {
    const invisible = this.state === 'play' && this.time.now < this.invisUntil;
    this.player.setAlpha(invisible ? 0 : 1);
    if (!invisible || this.time.now - this.lastPrint < 130) return;
    this.lastPrint = this.time.now;
    const b = this.player.arcadeBody;
    const grounded = b.blocked.down || b.touching.down || b.blocked.up;
    if (grounded && Math.abs(b.velocity.x) < 20) return;
    const y = grounded ? (this.flipped ? b.top + 2 : b.bottom - 2) : b.center.y;
    const dot = this.add.rectangle(b.center.x, y, grounded ? 7 : 5, grounded ? 3 : 5, this.theme.solid, grounded ? 0.7 : 0.35).setDepth(4);
    this.cameras.getCamera('ui')?.ignore(dot);
    this.tweens.add({ targets: dot, alpha: 0, duration: 900, onComplete: () => dot.destroy() });
  }

  /** Controls arrive `delay` ms late, for `ms`. */
  setLag(delay: number, ms: number) {
    this.lagDelay = delay;
    this.lagUntil = this.time.now + ms;
    this.lagBuf = [];
    this.lagOut = { left: this.input2.left, right: this.input2.right, held: this.input2.jumpHeld };
  }

  private applyLag() {
    const now = this.time.now;
    if (this.state !== 'play' || now >= this.lagUntil) {
      this.lagBuf.length = 0;
      return;
    }
    const i = this.input2;
    this.lagBuf.push({ t: now, left: i.left, right: i.right, held: i.jumpHeld, pressed: i.jumpPressed });
    let pressed = false;
    while (this.lagBuf.length && this.lagBuf[0].t <= now - this.lagDelay) {
      const e = this.lagBuf.shift()!;
      this.lagOut = { left: e.left, right: e.right, held: e.held };
      pressed ||= e.pressed;
    }
    i.left = this.lagOut.left;
    i.right = this.lagOut.right;
    i.jumpHeld = this.lagOut.held;
    i.jumpPressed = pressed;
  }

  /** The view sways side to side for `ms`. */
  setDizzy(ms: number, amount: number) {
    this.dizzyStart = this.time.now;
    this.dizzyUntil = this.time.now + ms;
    this.dizzyAmount = amount;
    this.dizzyActive = true;
  }

  private updateDizzy() {
    if (!this.dizzyActive) return;
    const now = this.time.now;
    const base = this.screenFlipped ? Math.PI : 0;
    if (now >= this.dizzyUntil) {
      this.dizzyActive = false;
      this.cameras.main.setRotation(base);
      return;
    }
    // Eases in and out so it doesn't snap.
    const env = Math.min(1, (now - this.dizzyStart) / 700, (this.dizzyUntil - now) / 700);
    const t = (now - this.dizzyStart) / 1000;
    this.cameras.main.setRotation(base + this.dizzyAmount * env * Math.sin(t * Math.PI * 1.2));
  }

  /** Running speed x factor (speed trap). */
  setSpeed(factor: number) {
    this.player.speedFactor = factor;
  }

  /** Ground grip (ice trap): 1 = normal. */
  setGrip(grip: number) {
    this.player.grip = grip;
  }

  /** Respawn here from now on (checkpoint). */
  setCheckpoint(x: number, y: number) {
    this.spawn = { x, y };
    this.fakeCp = false;
  }

  /** A fake checkpoint was touched: you'll find out on your next death. */
  fakeCheckpoint() {
    this.fakeCp = true;
  }

  /** Move the cat (portals), keeping its speed. False if it just teleported. */
  teleport(x: number, y: number) {
    if (this.time.now < this.teleportUntil || this.state !== 'play') return false;
    this.teleportUntil = this.time.now + 400;
    const body = this.player.arcadeBody;
    const vx = body.velocity.x;
    const vy = body.velocity.y;
    this.puff(this.player.x, this.player.y, 12);
    body.reset(x, y);
    body.setVelocity(vx, vy);
    this.cameras.main.centerOn(x, y);
    this.puff(x, y, 12);
    return true;
  }

  /** Start (or stop, with 0) the wind, in px/s. Optional gusts: blow `on` ms, rest `off` ms. */
  setWind(x: number, on = 0, off = 0) {
    this.windX = x;
    this.windOn = on;
    this.windOff = off;
    this.windStart = this.time.now;
  }

  private currentWind() {
    if (this.windX === 0) return 0;
    if (this.windOn <= 0 || this.windOff <= 0) return this.windX;
    const t = (this.time.now - this.windStart) % (this.windOn + this.windOff);
    return t < this.windOn ? this.windX : 0;
  }

  private updateWindStreaks(wind: number) {
    const cam = this.cameras.main;
    this.windStreaks.setPosition(cam.worldView.x, 0);
    if (wind === 0) {
      if (this.windStreaks.emitting) this.windStreaks.stop();
      return;
    }
    this.windStreaks.speedX = { min: wind * 3, max: wind * 4 } as unknown as number;
    if (!this.windStreaks.emitting) this.windStreaks.start();
  }

  /** Show the LEVEL COMPLETE box... and take it away again (fakeWin trap). */
  fakeWin() {
    this.winTitle.setText('LEVEL COMPLETE');
    this.winDeaths.setText(this.deaths === 0 ? 'Zero deaths?! Suspicious.' : `You died ${this.deaths} time${this.deaths === 1 ? '' : 's'}`);
    this.winPrompt.setText(`${this.touch.enabled ? 'Tap' : 'Press SPACE'} for Level ${this.levelIndex + 2}  ·  ESC menu`);
    this.tweens.killTweensOf(this.winBox);
    this.winBox.setVisible(true).setScale(0.7).setAlpha(0);
    this.tweens.add({ targets: this.winBox, scale: 1, alpha: 1, duration: 260, ease: 'Back.Out' });
    this.fakeWinTimers.push(
      this.time.delayedCall(1300, () => {
        this.winTitle.setText('...JUST KIDDING');
        this.winDeaths.setText('lol');
        this.winPrompt.setText('');
      }),
      this.time.delayedCall(2100, () => this.hideFakeWin()),
    );
  }

  private hideFakeWin() {
    for (const t of this.fakeWinTimers) t.remove();
    this.fakeWinTimers = [];
    if (this.state === 'won') return;
    this.tweens.killTweensOf(this.winBox);
    this.winBox.setVisible(false);
    this.winTitle.setText('LEVEL COMPLETE');
  }

  /** Number of tile rows in the level. */
  get levelRows() {
    return this.level.tiles.length;
  }

  /** True if the level grid has a solid block at this tile. */
  isSolid(col: number, row: number) {
    return this.level.tiles[row]?.[col] === '#';
  }

  /** Floating text in the level (e.g. "NOPE!"), drawn by the world camera only. */
  popText(x: number, y: number, str: string) {
    const t = this.text(x, y, str, 30, hex(this.theme.solid)).setOrigin(0.5).setDepth(40);
    this.cameras.getCamera('ui')?.ignore(t);
    this.tweens.add({ targets: t, y: y - 40, alpha: 0, delay: 300, duration: 700, onComplete: () => t.destroy() });
  }

  private buildHud() {
    // Levels have a solid ceiling row, so HUD text uses the background colour on top of it.
    const c = hex(this.theme.bg);
    this.hudLevel = this.text(20, 16, this.level.name.toUpperCase(), 18, c).setOrigin(0, 0.5).setDepth(51);
    this.hudDeaths = this.text(0, 16, '', 18, c).setOrigin(0, 0.5).setDepth(51);
    this.hudReverse = this.text(GAME_WIDTH / 2, 16, '', 18, c).setOrigin(0.5).setDepth(51).setVisible(false);
    // Outlined, so it stays readable over gaps in the ceiling (and an upside-down view).
    for (const t of [this.hudLevel, this.hudDeaths, this.hudReverse]) t.setStroke(hex(this.theme.solid), 5);
    this.hudTip = this.text(GAME_WIDTH / 2, 62, '', 20, c).setOrigin(0.5).setDepth(51).setStroke(hex(this.theme.solid), 6).setVisible(false);
    this.updateHud(false);
  }

  private updateHud(bump: boolean) {
    this.hudDeaths.setText(`☠ ${this.deaths}`);
    this.hudDeaths.x = this.hudLevel.x + this.hudLevel.width + 24;
    if (bump) {
      this.tweens.killTweensOf(this.hudDeaths);
      this.hudDeaths.setScale(1.5);
      this.tweens.add({ targets: this.hudDeaths, scale: 1, duration: 250, ease: 'Back.Out' });
    }
  }

  /** Top-right button (and ESC / M) back to the level select. */
  private buildMenuButton() {
    const size = 32;
    const g = this.add.graphics();
    g.fillStyle(this.theme.bg);
    for (let i = -1; i <= 1; i++) g.fillRect(-10, i * 6 - 1.5, 20, 3);
    const btn = (this.menuBtn = this.add.container(GAME_WIDTH - 28, 16, [g]).setDepth(55).setSize(size, size));
    btn.setInteractive({ useHandCursor: true });
    btn.on('pointerover', () => btn.setScale(1.1));
    btn.on('pointerout', () => btn.setScale(1));
    btn.on('pointerup', () => this.openPause());
    this.fullscreenBtn = addFullscreenButton(this, GAME_WIDTH - 72, 16, this.theme.bg);
  }

  /** Pause screen (resume / skip level / level select). After a win the button just goes to the menu. */
  private openPause() {
    if (this.leaving || this.scene.isPaused()) return;
    if (this.state === 'won') return this.goToMenu();
    platform.gameplayStop();
    this.scene.launch('Pause', { index: this.levelIndex, deaths: this.deaths, theme: this.theme });
    this.scene.pause();
  }

  private onResume() {
    platform.gameplayStart();
  }

  private showTip(str: string) {
    this.tweens.killTweensOf(this.hudTip);
    this.hudTip.setText(str).setAlpha(1).setVisible(true);
    this.tweens.add({ targets: this.hudTip, alpha: 0, delay: 3500, duration: 600, onComplete: () => this.hudTip.setVisible(false) });
  }

  /** On to the next level, with an ad break in between (the portal decides how often one plays). */
  private nextLevel() {
    if (this.leaving) return;
    this.leaving = true;
    const go = () => {
      if (this.levelIndex + 1 < LEVELS.length) this.scene.restart({ index: this.levelIndex + 1 });
      else {
        this.leaving = false;
        this.goToMenu();
      }
    };
    if (this.levelIndex + 1 < LEVELS.length) void platform.midgame().then(go);
    else go();
  }

  private goToMenu() {
    if (this.leaving) return;
    this.leaving = true;
    platform.gameplayStop();
    this.cameras.main.fadeOut(160, ...rgb(this.theme.solid));
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Menu'));
  }

  private showHint() {
    if (!this.level.hint) return;
    const hint = (this.hintText = this.text(GAME_WIDTH / 2, 130, this.level.hint, 24, hex(this.theme.solid), false).setOrigin(0.5).setDepth(50));
    this.tweens.add({ targets: hint, alpha: 0, delay: 2800, duration: 800 });
  }

  private buildWinBox() {
    const w = 440;
    const h = 220;
    const bg = this.add.graphics();
    bg.fillStyle(this.theme.solid).fillRect(-w / 2, -h / 2, w, h);
    const c = hex(this.theme.bg);
    const title = (this.winTitle = this.text(0, -56, 'LEVEL COMPLETE', 36, c).setOrigin(0.5));
    this.winDeaths = this.text(0, 2, '', 22, c, false).setOrigin(0.5);
    const prompt = (this.winPrompt = this.text(0, 62, '', 18, c, false).setOrigin(0.5));
    this.tweens.add({ targets: prompt, alpha: 0.4, duration: 700, yoyo: true, repeat: -1 });
    this.winBox = this.add.container(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 30, [bg, title, this.winDeaths, prompt]).setDepth(60).setVisible(false);
  }

  // ---------------------------------------------------------------- flow

  private win() {
    if (this.state !== 'play') return;
    for (const t of this.fakeWinTimers) t.remove();
    this.fakeWinTimers = [];
    this.winTitle.setText('LEVEL COMPLETE');
    this.state = 'won';
    platform.gameplayStop();
    this.player.arcadeBody.stop();
    this.player.arcadeBody.enable = false;
    this.winDeaths.setText(this.deaths === 0 ? 'Zero deaths?! Suspicious.' : `You died ${this.deaths} time${this.deaths === 1 ? '' : 's'}`);
    const action = this.touch.enabled ? 'Tap' : 'Press SPACE';
    const isLast = this.levelIndex === LEVELS.length - 1;
    this.winPrompt.setText(
      isLast ? `More levels coming soon!\n${action} for the menu` : `${action} for Level ${this.levelIndex + 2}  ·  ESC menu`,
    );
    completeLevel(this.levelIndex, this.deaths);
    this.winBox.setVisible(true).setScale(0.7).setAlpha(0);
    this.tweens.add({ targets: this.winBox, scale: 1, alpha: 1, duration: 260, ease: 'Back.Out' });
  }

  private resetLevel() {
    this.reverseUntil = 0;
    this.fakeSpikesLaughed = false;
    this.darkTimer?.remove();
    this.tweens.killTweensOf(this.dark);
    this.dark.setVisible(false).setAlpha(0);
    this.setFlipped(false);
    this.setGravity(1);
    this.setWind(0);
    this.unflipScreen(true);
    this.tweens.killTweensOf(this.cameras.main);
    this.invisUntil = 0;
    this.lagUntil = 0;
    this.lagBuf = [];
    this.dizzyActive = false;
    this.dizzyUntil = 0;
    this.cameras.main.setRotation(0);
    this.setSpeed(1);
    this.setGrip(1);
    this.setZoomFactor(1, true);
    this.hideFakeWin();
    // Door first, so traps that move the door (patrols) start from home.
    this.door.setPosition(this.doorHome.x, this.doorHome.y);
    for (const trap of this.traps) trap.reset();
    this.cameras.main.centerOn(this.spawn.x, this.spawn.y); // snap back instead of a long pan
    this.player.respawn(this.spawn.x, this.spawn.y);
    this.state = 'play';
    if (this.fakeCp) {
      this.fakeCp = false;
      this.time.delayedCall(250, () => this.popText(this.player.x, this.player.y - 44, 'that checkpoint was fake lol'));
    }
  }
}

function rgb(n: number): [number, number, number] {
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
