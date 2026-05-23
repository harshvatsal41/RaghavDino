import { ObjectPool } from "@/game/engine/ObjectPool";
import { makeCoin, makeEnemy, makeObstacle, makePowerup } from "@/game/entities/factories";
import { choice, rand } from "@/utils/math";

export class SpawnSystem {
  constructor() {
    this.obstaclePool = new ObjectPool(makeObstacle, Object.assign, 24);
    this.enemyPool = new ObjectPool(makeEnemy, Object.assign, 16);
    this.powerPool = new ObjectPool(makePowerup, Object.assign, 12);
    this.coinPool = new ObjectPool(makeCoin, Object.assign, 64);
    this.nextObstacle = 1;
    this.nextPowerup = 7;
    this.nextEnemy = 5;
    this.nextPattern = 2.5;
  }

  update(state, dt, biome) {
    const difficulty = state.ai.difficulty;
    this.nextObstacle -= dt;
    this.nextPowerup -= dt;
    this.nextEnemy -= dt;
    this.nextPattern -= dt;

    if (this.nextObstacle <= 0) {
      state.obstacles.push(this.obstaclePool.acquire(makeObstacle({ kind: choice(["cactus", "rock", "laser", biome.id]) })));
      this.nextObstacle = rand(0.64, 1.25) / difficulty;
    }

    if (this.nextEnemy <= 0 && state.distance > 550) {
      state.enemies.push(this.enemyPool.acquire(makeEnemy({ kind: choice(["bird", "snake", "drone", "robot", "turret"]) })));
      this.nextEnemy = rand(3.4, 6.8) / difficulty;
    }

    if (this.nextPowerup <= 0) {
      state.powerups.push(this.powerPool.acquire(makePowerup()));
      this.nextPowerup = rand(8, 14);
    }

    if (this.nextPattern <= 0) {
      const baseX = 1320;
      for (let i = 0; i < 8; i += 1) {
        state.coins.push(this.coinPool.acquire(makeCoin({ x: baseX + i * 42, y: rand(250, 420), value: state.activePowerups.coinMultiplier ? 2 : 1 })));
      }
      this.nextPattern = rand(2.3, 4.2);
    }
  }

  recycle(state) {
    state.obstacles = state.obstacles.filter((item) => (item.x + item.width < -80 ? (this.obstaclePool.release(item), false) : true));
    state.enemies = state.enemies.filter((item) => (item.x + item.width < -80 ? (this.enemyPool.release(item), false) : true));
    state.powerups = state.powerups.filter((item) => (item.x + item.width < -80 ? (this.powerPool.release(item), false) : true));
    state.coins = state.coins.filter((item) => (item.x + item.width < -80 ? (this.coinPool.release(item), false) : true));
  }
}
