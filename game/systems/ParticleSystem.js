import { rand } from "@/utils/math";

export class ParticleSystem {
  constructor() {
    this.items = [];
  }

  emit(type, x, y, amount = 10, color = "#39e7ff") {
    for (let i = 0; i < amount; i += 1) {
      this.items.push({
        type,
        x,
        y,
        vx: rand(-220, 220),
        vy: rand(-280, 80),
        radius: rand(2, 7),
        life: rand(0.3, 0.95),
        maxLife: 1,
        color
      });
    }
  }

  update(dt) {
    for (const item of this.items) {
      item.x += item.vx * dt;
      item.y += item.vy * dt;
      item.vy += 680 * dt;
      item.life -= dt;
    }
    this.items = this.items.filter((item) => item.life > 0);
  }
}
