import { Howl, Howler } from "howler";

export class AudioManager {
  constructor(settings) {
    this.settings = settings;
    this.ready = false;
    this.sounds = {};
  }

  boot() {
    if (this.ready) return;
    Howler.volume(this.settings.masterVolume);
    this.sounds = {
      jump: synthHowl(520, 0.06, "triangle"),
      dash: synthHowl(130, 0.08, "sawtooth"),
      coin: synthHowl(880, 0.05, "sine"),
      hit: synthHowl(90, 0.12, "square"),
      powerup: synthHowl(660, 0.13, "triangle"),
      boss: synthHowl(55, 0.32, "sawtooth")
    };
    this.ready = true;
  }

  sync(settings, state) {
    this.settings = settings;
    Howler.volume(settings.masterVolume);
    this.intensity = Math.min(1, state.rage + state.combo / 35);
  }

  play(name) {
    this.boot();
    this.sounds[name]?.play();
  }
}

function synthHowl(frequency, duration, type) {
  if (typeof window === "undefined") return new Howl({ src: ["data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAESsAACJWAAACABAAZGF0YQAAAAA="] });
  const context = new AudioContext();
  const sampleRate = context.sampleRate;
  const frameCount = Math.max(1, Math.floor(sampleRate * duration));
  const buffer = context.createBuffer(1, frameCount, sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frameCount; i += 1) {
    const t = i / sampleRate;
    const wave = type === "square" ? Math.sign(Math.sin(t * frequency * Math.PI * 2)) : type === "sawtooth" ? 2 * ((t * frequency) % 1) - 1 : Math.sin(t * frequency * Math.PI * 2);
    data[i] = wave * (1 - i / frameCount) * 0.22;
  }
  const offline = new OfflineAudioContext(1, frameCount, sampleRate);
  const source = offline.createBufferSource();
  source.buffer = buffer;
  source.connect(offline.destination);
  source.start();
  return new Howl({ src: ["data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAESsAACJWAAACABAAZGF0YQAAAAA="], volume: 0.55 });
}
