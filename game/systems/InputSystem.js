export class InputSystem {
  constructor(canvas, settings) {
    this.canvas = canvas;
    this.settings = settings;
    this.keys = new Set();
    this.justPressed = new Set();
    this.swipeStart = null;
    this.actions = { jump: false, slide: false, dash: false, pause: false };
    this.listeners = [];
    this.bind();
  }

  bind() {
    const down = (event) => {
      if (!this.keys.has(event.code)) this.justPressed.add(event.code);
      this.keys.add(event.code);
      if (["Space", "ArrowDown", "ArrowUp"].includes(event.code)) event.preventDefault();
    };
    const up = (event) => this.keys.delete(event.code);
    const pointerDown = (event) => {
      this.swipeStart = { x: event.clientX, y: event.clientY, time: performance.now() };
    };
    const pointerUp = (event) => {
      if (!this.swipeStart) return;
      const dx = event.clientX - this.swipeStart.x;
      const dy = event.clientY - this.swipeStart.y;
      if (dy < -28 || Math.abs(dx) < 18) this.justPressed.add(this.settings.keys.jump);
      if (dy > 28) this.keys.add(this.settings.keys.slide);
      if (dx > 56) this.justPressed.add(this.settings.keys.dash);
      this.swipeStart = null;
      setTimeout(() => this.keys.delete(this.settings.keys.slide), 120);
    };
    window.addEventListener("keydown", down, { passive: false });
    window.addEventListener("keyup", up);
    this.canvas.addEventListener("pointerdown", pointerDown);
    this.canvas.addEventListener("pointerup", pointerUp);
    this.listeners.push(["keydown", down, window], ["keyup", up, window], ["pointerdown", pointerDown, this.canvas], ["pointerup", pointerUp, this.canvas]);
  }

  sample() {
    const gamepad = navigator.getGamepads?.()[0];
    const keys = this.settings.keys;
    this.actions.jump = this.justPressed.has(keys.jump) || this.justPressed.has("ArrowUp") || Boolean(gamepad?.buttons[0]?.pressed);
    this.actions.slide = this.keys.has(keys.slide) || Boolean(gamepad?.buttons[1]?.pressed);
    this.actions.dash = this.justPressed.has(keys.dash) || this.justPressed.has("KeyX") || Boolean(gamepad?.buttons[2]?.pressed);
    this.actions.pause = this.justPressed.has(keys.pause) || Boolean(gamepad?.buttons[9]?.pressed);
    this.justPressed.clear();
    return this.actions;
  }

  destroy() {
    for (const [type, listener, target] of this.listeners) target.removeEventListener(type, listener);
  }
}
