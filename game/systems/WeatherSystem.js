import { rand } from "@/utils/math";

export class WeatherSystem {
  constructor() {
    this.particles = [];
  }

  update(state, dt, biome) {
    state.weather = biome.weather;
    const count = state.settings.graphics === "low" ? 1 : 4;
    for (let i = 0; i < count; i += 1) {
      this.particles.push({
        x: rand(0, 1280),
        y: -20,
        vx: biome.weather === "sandstorm" ? rand(-420, -180) : rand(-50, 25),
        vy: biome.weather === "snow" ? rand(80, 160) : rand(260, 620),
        life: rand(1, 2.4),
        weather: biome.weather
      });
    }
    for (const particle of this.particles) {
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.life -= dt;
    }
    this.particles = this.particles.filter((particle) => particle.life > 0 && particle.y < 760);
  }
}
