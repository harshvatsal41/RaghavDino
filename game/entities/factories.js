import { GROUND_Y, POWERUPS } from "@/constants/gameConstants";
import { choice, uid } from "@/utils/math";

export function makeObstacle(seed = {}) {
  const kind = seed.kind || choice(["cactus", "rock", "laser", "lava", "vine", "ice"]);
  const height = seed.height || (kind === "laser" ? 44 : 56 + Math.random() * 82);
  return {
    id: uid("obs"),
    type: "obstacle",
    kind,
    x: seed.x || 1320,
    y: GROUND_Y - height,
    width: seed.width || 40 + Math.random() * 42,
    height,
    vx: seed.vx || 0,
    damage: 1,
    scored: false,
    active: true
  };
}

export function makeEnemy(seed = {}) {
  const kind = seed.kind || choice(["bird", "snake", "drone", "robot", "turret"]);
  return {
    id: uid("enemy"),
    type: "enemy",
    kind,
    x: seed.x || 1360,
    y: seed.y || (kind === "snake" ? GROUND_Y - 42 : 220 + Math.random() * 210),
    width: kind === "turret" ? 58 : 64,
    height: kind === "snake" ? 38 : 48,
    phase: Math.random() * Math.PI * 2,
    health: kind === "robot" ? 2 : 1,
    active: true,
    scored: false
  };
}

export function makePowerup(seed = {}) {
  const key = seed.key || choice(Object.keys(POWERUPS));
  return {
    id: uid("pwr"),
    type: "powerup",
    key,
    x: seed.x || 1380,
    y: seed.y || 260 + Math.random() * 210,
    width: 42,
    height: 42,
    active: true
  };
}

export function makeCoin(seed = {}) {
  return {
    id: uid("coin"),
    type: "coin",
    x: seed.x || 1300,
    y: seed.y || 210 + Math.random() * 260,
    width: 24,
    height: 24,
    value: seed.value || 1,
    active: true
  };
}
