import { BIOMES, GAME_HEIGHT, GAME_WIDTH, GROUND_Y, POWERUPS } from "@/constants/gameConstants";

export class RenderSystem {
  constructor(canvas, particles, weather) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d", { alpha: false });
    this.particles = particles;
    this.weather = weather;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.resize();
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    this.canvas.width = Math.floor(rect.width * this.dpr);
    this.canvas.height = Math.floor(rect.height * this.dpr);
    this.ctx.setTransform(this.canvas.width / GAME_WIDTH, 0, 0, this.canvas.height / GAME_HEIGHT, 0, 0);
  }

  draw(state) {
    const ctx = this.ctx;
    const biome = state.biome || BIOMES[0];
    const gradient = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
    gradient.addColorStop(0, biome.sky[0]);
    gradient.addColorStop(1, biome.sky[1]);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    ctx.save();
    const shake = state.camera.shake * 16;
    ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    this.drawParallax(ctx, state, biome);
    this.drawWeather(ctx, biome);
    this.drawGround(ctx, state, biome);
    this.drawCoins(ctx, state);
    this.drawPowerups(ctx, state);
    this.drawObstacles(ctx, state, biome);
    this.drawEnemies(ctx, state);
    this.drawBoss(ctx, state);
    this.drawDino(ctx, state, biome);
    this.drawParticles(ctx);
    this.drawGhosts(ctx, state);
    if (state.settings.showHitboxes) this.drawHitboxes(ctx, state);
    ctx.restore();

    this.drawScreenEffects(ctx, state);
  }

  drawParallax(ctx, state, biome) {
    for (let layer = 0; layer < 3; layer += 1) {
      const speed = (state.distance * (0.08 + layer * 0.08)) % 420;
      ctx.globalAlpha = 0.22 + layer * 0.16;
      ctx.fillStyle = biome.accent;
      for (let x = -speed; x < GAME_WIDTH + 420; x += 420) {
        const y = 390 - layer * 78;
        ctx.beginPath();
        ctx.moveTo(x, y + 90);
        ctx.lineTo(x + 140, y - 30 - layer * 18);
        ctx.lineTo(x + 320, y + 90);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  drawGround(ctx, state, biome) {
    ctx.fillStyle = biome.ground;
    ctx.fillRect(0, GROUND_Y, GAME_WIDTH, GAME_HEIGHT - GROUND_Y);
    ctx.strokeStyle = biome.accent;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    for (let x = 0; x <= GAME_WIDTH; x += 28) {
      ctx.lineTo(x, GROUND_Y + Math.sin((x + state.distance) * 0.025) * 5);
    }
    ctx.stroke();
  }

  drawDino(ctx, state, biome) {
    const d = state.dino;
    const glow = state.rage > 0 ? "#ff4fd8" : biome.accent;
    ctx.save();
    ctx.shadowColor = glow;
    ctx.shadowBlur = 16 + state.rage * 32;
    ctx.fillStyle = d.invulnerable > 0 ? "#ffffff" : state.activePowerups.giant ? "#b7ff4a" : "#10151f";
    roundRect(ctx, d.x, d.y, d.width, d.height, 12);
    ctx.fill();
    ctx.fillStyle = glow;
    roundRect(ctx, d.x + d.width * 0.56, d.y + 15, 24, 16, 4);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.fillRect(d.x + d.width * 0.72, d.y + 21, 5, 5);
    ctx.strokeStyle = glow;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(d.x + 10, d.y + d.height);
    ctx.lineTo(d.x + 4, d.y + d.height + 24);
    ctx.moveTo(d.x + 48, d.y + d.height);
    ctx.lineTo(d.x + 58, d.y + d.height + 24);
    ctx.stroke();
    ctx.restore();
  }

  drawObstacles(ctx, state, biome) {
    for (const item of state.obstacles) {
      ctx.fillStyle = item.kind === "plasma" || item.kind === "laser" ? "#ff4fd8" : biome.accent;
      ctx.shadowColor = ctx.fillStyle;
      ctx.shadowBlur = item.kind === "laser" || item.kind === "plasma" ? 18 : 5;
      roundRect(ctx, item.x, item.y, item.width, item.height, 6);
      ctx.fill();
    }
    ctx.shadowBlur = 0;
  }

  drawEnemies(ctx, state) {
    for (const enemy of state.enemies) {
      ctx.fillStyle = enemy.kind === "drone" ? "#39e7ff" : enemy.kind === "robot" ? "#b7ff4a" : "#ff5d38";
      roundRect(ctx, enemy.x, enemy.y, enemy.width, enemy.height, 10);
      ctx.fill();
      ctx.fillStyle = "#090b10";
      ctx.fillRect(enemy.x + enemy.width - 18, enemy.y + 12, 6, 6);
    }
  }

  drawCoins(ctx, state) {
    ctx.fillStyle = "#ffd166";
    for (const coin of state.coins) {
      ctx.beginPath();
      ctx.arc(coin.x + 12, coin.y + 12, 12, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawPowerups(ctx, state) {
    for (const powerup of state.powerups) {
      ctx.save();
      ctx.fillStyle = POWERUPS[powerup.key]?.color || "#fff";
      ctx.shadowColor = ctx.fillStyle;
      ctx.shadowBlur = 24;
      ctx.beginPath();
      ctx.arc(powerup.x + 21, powerup.y + 21, 21, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  drawBoss(ctx, state) {
    if (!state.boss) return;
    const boss = state.boss;
    ctx.fillStyle = "#ff5d38";
    ctx.shadowColor = "#ff5d38";
    ctx.shadowBlur = 26;
    roundRect(ctx, boss.x, boss.y, boss.width, boss.height, 20);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "rgba(0,0,0,.46)";
    ctx.fillRect(390, 38, 500, 18);
    ctx.fillStyle = "#ff5d38";
    ctx.fillRect(390, 38, Math.max(0, boss.health) * 5, 18);
  }

  drawWeather(ctx, biome) {
    ctx.strokeStyle = biome.weather === "snow" ? "rgba(255,255,255,.8)" : "rgba(255,255,255,.34)";
    ctx.fillStyle = ctx.strokeStyle;
    for (const particle of this.weather.particles) {
      if (particle.weather === "snow" || particle.weather === "bubbles") {
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.moveTo(particle.x, particle.y);
        ctx.lineTo(particle.x - particle.vx * 0.045, particle.y - particle.vy * 0.045);
        ctx.stroke();
      }
    }
  }

  drawParticles(ctx) {
    for (const item of this.particles.items) {
      ctx.globalAlpha = Math.max(0, item.life / item.maxLife);
      ctx.fillStyle = item.color;
      ctx.beginPath();
      ctx.arc(item.x, item.y, item.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  drawGhosts(ctx, state) {
    ctx.globalAlpha = 0.42;
    ctx.fillStyle = "#39e7ff";
    for (const ghost of state.ghosts || []) roundRect(ctx, ghost.x, ghost.y, 68, 88, 12), ctx.fill();
    ctx.globalAlpha = 1;
  }

  drawHitboxes(ctx, state) {
    ctx.strokeStyle = "#ff4fd8";
    ctx.lineWidth = 2;
    for (const item of [state.dino, ...state.obstacles, ...state.enemies]) ctx.strokeRect(item.x, item.y, item.width, item.height);
  }

  drawScreenEffects(ctx, state) {
    if (state.rage > 0) {
      ctx.globalAlpha = state.rage * 0.18;
      ctx.fillStyle = "#ff4fd8";
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
      ctx.globalAlpha = 1;
    }
    if (state.nearMissTimer > 0) {
      ctx.strokeStyle = "rgba(255,255,255,.6)";
      ctx.lineWidth = 10;
      ctx.strokeRect(14, 14, GAME_WIDTH - 28, GAME_HEIGHT - 28);
    }
  }
}

function roundRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}
