import { clamp } from "@/utils/math";

export class AISystem {
  update(state, dt) {
    const survival = clamp(state.distance / 8000, 0, 1.4);
    const comboPressure = clamp(state.combo / 35, 0, 0.8);
    const assist = state.settings.difficultyAssist ?? 0.45;
    state.ai.difficulty = clamp(1 + survival + comboPressure - assist * 0.35, 0.85, 2.75);
    state.speed = clamp(430 + state.distance * 0.016 + state.rage * 310, 430, 1040);
    if (state.activePowerups.speedBoost) state.speed *= 1.18;
    if (state.activePowerups.timeFreeze) state.speed *= 0.44;
    state.ai.reactionWindow = clamp(0.8 - state.ai.difficulty * 0.12, 0.28, 0.8);
    state.ai.skillRating = clamp(state.ai.skillRating + (state.combo > 8 ? dt * 0.08 : -dt * 0.025), 0, 1);
  }
}
