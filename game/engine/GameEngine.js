import { BIOMES, GAME_WIDTH } from "@/constants/gameConstants";
import { createDino } from "@/game/entities/createDino";
import { AISystem } from "@/game/systems/AISystem";
import { BossSystem } from "@/game/systems/BossSystem";
import { CollisionSystem } from "@/game/systems/CollisionSystem";
import { InputSystem } from "@/game/systems/InputSystem";
import { MultiplayerSyncSystem } from "@/game/systems/MultiplayerSyncSystem";
import { ParticleSystem } from "@/game/systems/ParticleSystem";
import { PhysicsSystem } from "@/game/systems/PhysicsSystem";
import { PowerupSystem } from "@/game/systems/PowerupSystem";
import { RenderSystem } from "@/game/systems/RenderSystem";
import { SpawnSystem } from "@/game/systems/SpawnSystem";
import { WeatherSystem } from "@/game/systems/WeatherSystem";
import { AudioManager } from "@/game/managers/AudioManager";
import { SaveManager } from "@/game/managers/SaveManager";

export class GameEngine {
  constructor(canvas, options) {
    this.canvas = canvas;
    this.options = options;
    this.save = options.save;
    this.settings = options.settings;
    this.input = new InputSystem(canvas, this.settings);
    this.physics = new PhysicsSystem();
    this.spawn = new SpawnSystem();
    this.collision = new CollisionSystem();
    this.powerups = new PowerupSystem();
    this.ai = new AISystem();
    this.bosses = new BossSystem();
    this.weather = new WeatherSystem();
    this.particles = new ParticleSystem();
    this.render = new RenderSystem(canvas, this.particles, this.weather);
    this.audio = new AudioManager(this.settings);
    this.multiplayer = new MultiplayerSyncSystem();
    this.frame = null;
    this.last = 0;
    this.fpsClock = 0;
    this.fpsFrames = 0;
    this.state = this.createState(options.mode || "classic");
    this.loop = this.loop.bind(this);
    this.onResize = this.onResize.bind(this);
    window.addEventListener("resize", this.onResize);
  }

  createState(mode) {
    return {
      status: "menu",
      mode,
      elapsed: 0,
      score: 0,
      distance: 0,
      speed: 430,
      combo: 0,
      bestCombo: 0,
      multiplier: 1,
      rage: 0,
      timeScale: 1,
      nearMissTimer: 0,
      coinsCollected: 0,
      damageTaken: 0,
      bossesDefeated: 0,
      lastBossAt: -3000,
      weather: "clear",
      biomeIndex: 0,
      biome: BIOMES[0],
      dino: createDino(this.save),
      obstacles: [],
      enemies: [],
      powerups: [],
      coins: [],
      activePowerups: {},
      events: [],
      ghosts: [],
      boss: null,
      camera: { shake: 0, zoom: 1 },
      ai: { difficulty: 1, reactionWindow: 0.7, skillRating: 0 },
      settings: this.settings,
      progression: this.save
    };
  }

  start(mode = this.state.mode) {
    this.state = this.createState(mode);
    this.state.status = "running";
    this.last = performance.now();
    this.audio.boot();
    cancelAnimationFrame(this.frame);
    this.frame = requestAnimationFrame(this.loop);
  }

  pause() {
    if (this.state.status === "running") this.state.status = "paused";
  }

  resume() {
    if (this.state.status === "paused") {
      this.state.status = "running";
      this.last = performance.now();
      this.frame = requestAnimationFrame(this.loop);
    }
  }

  setSettings(settings) {
    this.settings = settings;
    this.state.settings = settings;
    this.input.settings = settings;
  }

  loop(now) {
    const rawDt = Math.min(0.033, (now - this.last) / 1000 || 0.016);
    this.last = now;
    if (this.state.status === "running") {
      const input = this.input.sample();
      if (input.pause) this.pause();
      this.step(rawDt, input);
    }
    this.render.draw(this.state);
    this.options.onFrame?.(this.snapshot());
    if (this.state.status !== "gameover") this.frame = requestAnimationFrame(this.loop);
    else this.finishRun();
  }

  step(rawDt, input) {
    const dt = rawDt * this.state.timeScale;
    this.state.elapsed += rawDt;
    this.fpsClock += rawDt;
    this.fpsFrames += 1;
    if (this.fpsClock >= 0.5) {
      this.state.fps = Math.round(this.fpsFrames / this.fpsClock);
      this.fpsClock = 0;
      this.fpsFrames = 0;
    }
    this.updateBiome();
    this.ai.update(this.state, dt);
    this.physics.update(this.state, input, dt, this.state.biome);
    this.spawn.update(this.state, dt, this.state.biome);
    this.updateEntities(dt);
    this.weather.update(this.state, dt, this.state.biome);
    this.bosses.update(this.state, dt);
    this.collision.update(this.state);
    this.powerups.update(this.state, dt);
    this.consumeEvents();
    this.particles.update(dt);
    this.multiplayer.update(this.state);
    this.spawn.recycle(this.state);
    this.state.camera.shake = Math.max(0, this.state.camera.shake - rawDt * 1.8);
  }

  updateEntities(dt) {
    const speed = this.state.speed;
    this.state.distance += speed * dt * 0.036;
    this.state.score += dt * (10 + this.state.multiplier * 15 + this.save.upgrades.scoreMultiplier * 2);
    for (const list of [this.state.obstacles, this.state.powerups, this.state.coins]) {
      for (const item of list) item.x -= speed * dt;
    }
    for (const enemy of this.state.enemies) {
      enemy.phase += dt * 4;
      enemy.x -= (speed + 80) * dt;
      enemy.y += Math.sin(enemy.phase) * 34 * dt;
    }
  }

  updateBiome() {
    const index = Math.floor(this.state.distance / 1200) % BIOMES.length;
    if (index !== this.state.biomeIndex) {
      this.state.biomeIndex = index;
      this.state.biome = BIOMES[index];
      this.state.events.push({ type: "biome", biome: this.state.biome.name });
    }
  }

  consumeEvents() {
    for (const event of this.state.events) {
      if (event.type === "jump") this.audio.play("jump"), this.particles.emit("dust", event.x, event.y, 8, this.state.biome.accent);
      if (event.type === "dash") this.audio.play("dash"), this.particles.emit("spark", event.x, event.y, 18, "#f9ff6b");
      if (event.type === "coin") this.audio.play("coin"), this.particles.emit("coin", event.x, event.y, 6, "#ffd166");
      if (event.type === "hit") this.audio.play("hit"), this.particles.emit("hit", event.x, event.y, 26, "#ff5d38");
      if (event.type === "powerup") this.audio.play("powerup"), this.particles.emit("power", event.x, event.y, 22, "#39e7ff");
      if (event.type === "bossIntro") this.audio.play("boss"), (this.state.camera.shake = 0.8);
      if (event.type === "bossDefeated") this.particles.emit("boom", event.x, event.y, 80, "#ff5d38");
    }
    this.state.events = [];
  }

  snapshot() {
    return {
      status: this.state.status,
      mode: this.state.mode,
      score: Math.floor(this.state.score),
      distance: Math.floor(this.state.distance),
      coins: this.state.coinsCollected,
      combo: this.state.combo,
      multiplier: this.state.multiplier,
      energy: Math.floor(this.state.dino.energy),
      health: this.state.dino.health,
      biome: this.state.biome.name,
      activePowerups: { ...this.state.activePowerups },
      fps: this.state.fps || 60,
      rage: this.state.rage,
      boss: this.state.boss && { name: this.state.boss.name, health: this.state.boss.health }
    };
  }

  finishRun() {
    const result = SaveManager.applyRun(this.save, this.state);
    this.save = result.save;
    this.options.onGameOver?.({ run: this.snapshot(), save: result.save, achievements: result.unlocked });
    this.render.draw(this.state);
  }

  onResize() {
    this.render.resize();
  }

  destroy() {
    cancelAnimationFrame(this.frame);
    this.input.destroy();
    this.multiplayer.destroy();
    window.removeEventListener("resize", this.onResize);
  }
}
