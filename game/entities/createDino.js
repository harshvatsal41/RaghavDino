import { GROUND_Y } from "@/constants/gameConstants";

export function createDino(save = {}) {
  return {
    id: "player",
    type: "dino",
    x: 144,
    y: GROUND_Y - 96,
    width: 72,
    height: 94,
    vx: 0,
    vy: 0,
    onGround: true,
    sliding: false,
    jumps: 0,
    maxJumps: save.upgrades?.tripleJump ? 3 : 2,
    health: save.upgrades?.extraHealth ? 2 : 1,
    energy: 100,
    overheat: 0,
    invulnerable: 0,
    dashCooldown: 0,
    skin: save.equipped?.skin || "neon",
    trail: save.equipped?.trail || "spark"
  };
}
