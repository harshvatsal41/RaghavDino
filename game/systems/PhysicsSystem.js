import { GROUND_Y } from "@/constants/gameConstants";
import { clamp } from "@/utils/math";

export class PhysicsSystem {
  update(state, input, dt, biome) {
    const dino = state.dino;
    const gravityDirection = state.activePowerups.gravityReverse ? -1 : 1;
    const ground = gravityDirection > 0 ? GROUND_Y - dino.height : 52;
    const gravity = biome.gravity * gravityDirection;

    dino.sliding = input.slide && dino.onGround;
    dino.height = dino.sliding ? 54 : state.activePowerups.giant ? 132 : 94;
    if (dino.sliding) dino.y = GROUND_Y - dino.height;

    if (input.jump && (dino.onGround || dino.jumps < dino.maxJumps || state.activePowerups.jetpack)) {
      dino.vy = state.activePowerups.jetpack ? -760 : -900 - state.progression.upgrades.jumpHeight * 32;
      dino.onGround = false;
      dino.jumps += 1;
      state.events.push({ type: "jump", x: dino.x + dino.width / 2, y: dino.y + dino.height });
    }

    if (input.dash && dino.energy >= 24 && dino.dashCooldown <= 0) {
      dino.vx = 760 + state.progression.upgrades.dashSpeed * 36;
      dino.energy -= 24;
      dino.dashCooldown = 0.45;
      dino.invulnerable = Math.max(dino.invulnerable, 0.18);
      state.events.push({ type: "dash", x: dino.x, y: dino.y + dino.height / 2 });
    }

    dino.vy += gravity * dt;
    dino.y += dino.vy * dt;
    dino.x += dino.vx * dt;
    dino.vx *= Math.pow(0.015, dt);
    dino.x = clamp(dino.x, 86, 310);
    dino.dashCooldown = Math.max(0, dino.dashCooldown - dt);
    dino.invulnerable = Math.max(0, dino.invulnerable - dt);

    if (gravityDirection > 0 && dino.y >= ground) {
      dino.y = ground;
      dino.vy = 0;
      dino.onGround = true;
      dino.jumps = 0;
    }
    if (gravityDirection < 0 && dino.y <= ground) {
      dino.y = ground;
      dino.vy = 0;
      dino.onGround = true;
      dino.jumps = 0;
    }

    const regen = 18 + state.progression.upgrades.energyRegen * 3;
    dino.energy = clamp(dino.energy + regen * dt, 0, 100);
    dino.overheat = clamp(dino.overheat + (dino.energy < 16 ? 12 * dt : -18 * dt), 0, 100);
  }
}
