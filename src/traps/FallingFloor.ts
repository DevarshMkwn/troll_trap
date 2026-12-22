import Phaser from 'phaser';
import { TILE } from '../constants';
import type { FallingFloorDef } from '../levels/types';
import type { GameScene } from '../scenes/GameScene';
import { Trap } from './Trap';

/** Floor tiles that look exactly like normal floor, shake for a moment, then drop out from under you. */
export class FallingFloor extends Trap<FallingFloorDef> {
  private tiles: Phaser.GameObjects.Rectangle[] = [];
  private homes: { x: number; y: number }[] = [];

  constructor(scene: GameScene, def: FallingFloorDef) {
    super(scene, def);
    const group = scene.physics.add.group({ allowGravity: false, immovable: true });
    const height = def.height ?? 1;
    for (let r = 0; r < height; r++) {
      for (let i = 0; i < def.length; i++) {
        const x = (def.col + i) * TILE + TILE / 2;
        const y = (def.row + r) * TILE + TILE / 2;
        // Same flat colour as the terrain, so it can't be told apart.
        const tile = scene.add.rectangle(x, y, TILE, TILE, scene.theme.solid).setDepth(2);
        group.add(tile);
        (tile.body as Phaser.Physics.Arcade.Body).setAllowGravity(false).setImmovable(true);
        this.tiles.push(tile);
        this.homes.push({ x, y });
      }
    }
    scene.physics.add.collider(scene.player, group);
  }

  protected onTrigger() {
    this.tiles.forEach((tile, i) => {
      const home = this.homes[i];
      this.scene.tweens.add({
        targets: tile,
        x: home.x + 2,
        duration: 40,
        yoyo: true,
        repeat: 2,
        onComplete: () => {
          tile.x = home.x;
          const body = tile.body as Phaser.Physics.Arcade.Body;
          body.checkCollision.none = true; // player falls with it
          body.setAllowGravity(true);
          body.setVelocityY(50);
        },
      });
    });
  }

  protected onReset() {
    this.tiles.forEach((tile, i) => {
      this.scene.tweens.killTweensOf(tile);
      const body = tile.body as Phaser.Physics.Arcade.Body;
      body.setAllowGravity(false);
      body.checkCollision.none = false;
      body.reset(this.homes[i].x, this.homes[i].y);
    });
  }
}
