import { POWERUPS } from "@/constants/gameConstants";
import { rectsOverlap } from "@/utils/math";

export class CollisionSystem {
  update(state) {
    const dino = {
      x: state.dino.x + 10,
      y: state.dino.y + 8,
      width: state.dino.width - 18,
      height: state.dino.height - 10
    };

    for (const obstacle of state.obstacles) {
      if (!obstacle.scored && obstacle.x + obstacle.width < state.dino.x) {
        obstacle.scored = true;
        state.combo += 1;
        state.bestCombo = Math.max(state.bestCombo, state.combo);
        state.score += 25 * state.multiplier;
        state.events.push({ type: "dodge", x: obstacle.x, y: obstacle.y });
      }
      if (rectsOverlap(dino, obstacle)) this.hit(state, obstacle.damage);
      else if (Math.abs(obstacle.x - state.dino.x) < 34 && Math.abs(obstacle.y - state.dino.y) < 100) state.nearMissTimer = 0.45;
    }

    for (const enemy of state.enemies) {
      if (!enemy.scored && enemy.x + enemy.width < state.dino.x) {
        enemy.scored = true;
        state.combo += 2;
        state.score += 40 * state.multiplier;
      }
      if (rectsOverlap(dino, enemy)) this.hit(state, 1);
    }

    state.coins = state.coins.filter((coin) => {
      const magnet = state.activePowerups.magnet;
      if (magnet && Math.abs(coin.x - state.dino.x) < 220) {
        coin.x += (state.dino.x - coin.x) * 0.12;
        coin.y += (state.dino.y - coin.y) * 0.12;
      }
      if (rectsOverlap(dino, coin)) {
        state.coinsCollected += coin.value;
        state.score += 10 * coin.value * state.multiplier;
        state.events.push({ type: "coin", x: coin.x, y: coin.y });
        return false;
      }
      return true;
    });

    state.powerups = state.powerups.filter((powerup) => {
      if (!rectsOverlap(dino, powerup)) return true;
      const definition = POWERUPS[powerup.key];
      if (definition) state.activePowerups[powerup.key] = definition.duration / 1000;
      state.events.push({ type: "powerup", key: powerup.key, x: powerup.x, y: powerup.y });
      return false;
    });
  }

  hit(state, damage) {
    if (state.dino.invulnerable > 0 || state.activePowerups.shield || state.activePowerups.ghost) {
      delete state.activePowerups.shield;
      state.events.push({ type: "block", x: state.dino.x, y: state.dino.y });
      return;
    }
    state.dino.health -= damage;
    state.damageTaken += damage;
    state.combo = 0;
    state.camera.shake = 0.55;
    state.dino.invulnerable = 1.1;
    state.events.push({ type: "hit", x: state.dino.x, y: state.dino.y });
    if (state.dino.health <= 0 || state.mode === "hardcore") state.status = "gameover";
  }
}
