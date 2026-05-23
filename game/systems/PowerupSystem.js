export class PowerupSystem {
  update(state, dt) {
    for (const key of Object.keys(state.activePowerups)) {
      state.activePowerups[key] -= dt;
      if (state.activePowerups[key] <= 0) delete state.activePowerups[key];
    }
    state.multiplier = Math.max(1, 1 + Math.floor(state.combo / 6) * 0.5);
    state.rage = state.combo >= 18 ? Math.min(1, state.rage + dt * 0.7) : Math.max(0, state.rage - dt * 0.9);
    state.nearMissTimer = Math.max(0, state.nearMissTimer - dt);
    state.timeScale = state.activePowerups.timeFreeze ? 0.38 : state.nearMissTimer > 0 ? 0.52 : 1;
  }
}
