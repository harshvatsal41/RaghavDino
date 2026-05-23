export class BossSystem {
  update(state, dt) {
    if (!state.boss && (state.mode === "bossRush" || (state.distance > 0 && Math.floor(state.distance) % 2600 < 12 && state.distance > state.lastBossAt + 2000))) {
      state.boss = {
        id: `boss-${Date.now()}`,
        name: state.biome.id === "cyberpunk" ? "Cyber Dragon" : state.biome.id === "volcano" ? "Lava Titan" : "Giant T-Rex",
        x: 1180,
        y: 250,
        width: 180,
        height: 164,
        health: 100,
        phase: 1,
        attackTimer: 1.5,
        intro: 2.2
      };
      state.lastBossAt = state.distance;
      state.events.push({ type: "bossIntro", name: state.boss.name });
    }

    if (!state.boss) return;
    const boss = state.boss;
    boss.intro = Math.max(0, boss.intro - dt);
    boss.attackTimer -= dt;
    boss.y = 235 + Math.sin(state.elapsed * 2.2) * 58;
    if (boss.attackTimer <= 0) {
      state.obstacles.push({
        id: `boss-shot-${Date.now()}`,
        type: "obstacle",
        kind: "plasma",
        x: boss.x - 50,
        y: boss.y + boss.height * 0.55,
        width: 56,
        height: 28,
        damage: 1,
        scored: false,
        active: true
      });
      boss.attackTimer = boss.phase === 1 ? 1.1 : 0.72;
    }
    if (state.activePowerups.fireAura && Math.abs(boss.x - state.dino.x) < 1040) boss.health -= dt * 18;
    if (state.combo > 0 && state.combo % 12 === 0) boss.health -= dt * 26;
    if (boss.health < 54) boss.phase = 2;
    if (boss.health <= 0) {
      state.bossesDefeated += 1;
      state.score += 2000 * state.multiplier;
      state.events.push({ type: "bossDefeated", x: boss.x, y: boss.y });
      state.boss = null;
    }
  }
}
