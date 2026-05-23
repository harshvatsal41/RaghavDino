"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useRef } from "react";
import { Pause, Play, RotateCcw, Settings, ShoppingBag, Trophy } from "lucide-react";
import { useGameEngine } from "@/hooks/useGameEngine";
import { useGameStore } from "@/store/useGameStore";
import { MODES, POWERUPS } from "@/constants/gameConstants";

export default function GameShell() {
  const canvasRef = useRef(null);
  const { start, pause, resume, restart } = useGameEngine(canvasRef);
  const boot = useGameStore((state) => state.boot);
  const screen = useGameStore((state) => state.screen);
  const setScreen = useGameStore((state) => state.setScreen);
  const mode = useGameStore((state) => state.mode);
  const setMode = useGameStore((state) => state.setMode);
  const hud = useGameStore((state) => state.hud);
  const save = useGameStore((state) => state.save);
  const achievements = useGameStore((state) => state.achievements);

  useEffect(() => boot(), [boot]);

  const begin = () => {
    setScreen("playing");
    start(mode);
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#080a0f] text-white">
      <div className="absolute inset-0 arcade-grid opacity-50" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_10%,rgba(57,231,255,.2),transparent_34%),radial-gradient(circle_at_70%_72%,rgba(255,93,56,.17),transparent_28%)]" />
      <section className="relative z-10 mx-auto flex min-h-screen w-full max-w-[1480px] flex-col gap-3 p-3 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.36em] text-cyan-200">Dino Nexus</p>
            <h1 className="text-2xl font-black tracking-normal sm:text-4xl">Arcade Survival Runner</h1>
          </div>
          <div className="glass flex items-center gap-3 rounded-lg px-4 py-3 text-sm">
            <Trophy size={18} className="text-[var(--gold)]" />
            <span>{save.highScore}</span>
            <span className="text-white/35">|</span>
            <span>{save.coins} coins</span>
          </div>
        </div>

        <div className="relative min-h-[560px] flex-1 overflow-hidden rounded-lg border border-white/10 bg-black shadow-2xl">
          <canvas ref={canvasRef} aria-label="Dino Nexus playable canvas" className="h-full min-h-[560px] w-full" />
          <Hud hud={hud} />
          <AnimatePresence>
            {screen === "menu" && <MainMenu mode={mode} setMode={setMode} onPlay={begin} onShop={() => setScreen("shop")} onSettings={() => setScreen("settings")} />}
            {screen === "playing" && <PlayControls onPause={() => (pause(), setScreen("pause"))} />}
            {screen === "pause" && <PauseMenu onResume={() => (resume(), setScreen("playing"))} onRestart={() => (restart(), setScreen("playing"))} onSettings={() => setScreen("settings")} onExit={() => setScreen("menu")} />}
            {screen === "settings" && <SettingsPanel onClose={() => setScreen(hud.status === "running" ? "pause" : "menu")} />}
            {screen === "shop" && <ShopPanel onClose={() => setScreen("menu")} />}
            {screen === "gameover" && <GameOver hud={hud} achievements={achievements} onRetry={begin} onMenu={() => setScreen("menu")} />}
          </AnimatePresence>
        </div>
      </section>
    </main>
  );
}

function Hud({ hud }) {
  return (
    <div className="pointer-events-none absolute inset-x-3 top-3 grid gap-2 text-xs sm:grid-cols-[1fr_auto] sm:text-sm">
      <div className="glass grid grid-cols-3 gap-2 rounded-lg p-3 sm:grid-cols-6">
        <Metric label="Score" value={hud.score} />
        <Metric label="Distance" value={`${hud.distance}m`} />
        <Metric label="Coins" value={hud.coins} />
        <Metric label="Combo" value={`${hud.combo} x${hud.multiplier}`} />
        <Metric label="Biome" value={hud.biome} />
        <Metric label="FPS" value={hud.fps} />
      </div>
      <div className="glass min-w-64 rounded-lg p-3">
        <div className="mb-2 flex items-center justify-between text-white/70">
          <span>Energy</span>
          <span>{hud.energy}%</span>
        </div>
        <div className="h-2 overflow-hidden rounded bg-white/10">
          <div className="h-full bg-[var(--acid)]" style={{ width: `${hud.energy}%` }} />
        </div>
        <div className="mt-2 flex gap-1">
          {Object.keys(hud.activePowerups || {}).map((key) => (
            <span key={key} className="rounded bg-white/10 px-2 py-1 text-[10px]" style={{ color: POWERUPS[key]?.color }}>
              {POWERUPS[key]?.label || key}
            </span>
          ))}
        </div>
      </div>
      {hud.boss && (
        <div className="glass col-span-full rounded-lg p-3">
          <div className="mb-1 flex justify-between text-sm">
            <span>{hud.boss.name}</span>
            <span>{Math.max(0, Math.floor(hud.boss.health))}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded bg-white/10">
            <div className="h-full bg-[var(--ember)]" style={{ width: `${Math.max(0, hud.boss.health)}%` }} />
          </div>
        </div>
      )}
    </div>
  );
}

function Metric({ label, value }) {
  return (
    <div>
      <p className="text-[10px] uppercase tracking-[0.18em] text-white/45">{label}</p>
      <p className="font-bold text-white">{value}</p>
    </div>
  );
}

function MainMenu({ mode, setMode, onPlay, onShop, onSettings }) {
  return (
    <Overlay>
      <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -18 }} className="glass w-full max-w-4xl rounded-lg p-5 sm:p-7">
        <div className="grid gap-5 lg:grid-cols-[1.1fr_.9fr]">
          <div>
            <p className="text-xs uppercase tracking-[0.34em] text-cyan-200">Next-gen offline runner</p>
            <h2 className="mt-2 text-4xl font-black sm:text-6xl">Run through collapsing worlds.</h2>
            <p className="mt-4 max-w-xl text-sm leading-6 text-white/68">
              Jump, slide, dash, chain near-misses, trigger rage mode, collect powerups, unlock upgrades, and survive biome-shifting boss chaos.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button onClick={onPlay} className="rounded-md bg-[var(--acid)] px-5 py-3 font-black text-black">
                <Play className="mr-2 inline" size={18} /> Play
              </button>
              <button onClick={onShop} className="glass rounded-md px-5 py-3 font-bold">
                <ShoppingBag className="mr-2 inline" size={18} /> Shop
              </button>
              <button onClick={onSettings} className="glass rounded-md px-5 py-3 font-bold">
                <Settings className="mr-2 inline" size={18} /> Settings
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {MODES.map((item) => (
              <button key={item.id} onClick={() => setMode(item.id)} className={`rounded-md border p-3 text-left transition ${mode === item.id ? "border-[var(--cyan)] bg-cyan-400/15" : "border-white/10 bg-white/5 hover:bg-white/10"}`}>
                <span className="block font-bold">{item.label}</span>
                <span className="text-xs text-white/55">{item.description}</span>
              </button>
            ))}
          </div>
        </div>
      </motion.div>
    </Overlay>
  );
}

function PlayControls({ onPause }) {
  return (
    <button onClick={onPause} aria-label="Pause" className="glass absolute bottom-4 right-4 rounded-md p-3">
      <Pause size={22} />
    </button>
  );
}

function PauseMenu({ onResume, onRestart, onSettings, onExit }) {
  return (
    <Overlay>
      <Panel title="Paused">
        <Action onClick={onResume} icon={<Play size={18} />} label="Resume" />
        <Action onClick={onRestart} icon={<RotateCcw size={18} />} label="Restart" />
        <Action onClick={onSettings} icon={<Settings size={18} />} label="Settings" />
        <Action onClick={onExit} label="Exit" />
      </Panel>
    </Overlay>
  );
}

function SettingsPanel({ onClose }) {
  const settings = useGameStore((state) => state.settings);
  const setSettings = useGameStore((state) => state.setSettings);
  return (
    <Overlay>
      <Panel title="Settings">
        <Slider label="Master" value={settings.masterVolume} onChange={(masterVolume) => setSettings({ masterVolume })} />
        <Slider label="Music" value={settings.musicVolume} onChange={(musicVolume) => setSettings({ musicVolume })} />
        <Slider label="SFX" value={settings.sfxVolume} onChange={(sfxVolume) => setSettings({ sfxVolume })} />
        <label className="flex items-center justify-between gap-3 rounded-md bg-white/5 p-3">
          <span>Reduced motion</span>
          <input type="checkbox" checked={settings.reduceMotion} onChange={(event) => setSettings({ reduceMotion: event.target.checked })} />
        </label>
        <label className="flex items-center justify-between gap-3 rounded-md bg-white/5 p-3">
          <span>Hitboxes</span>
          <input type="checkbox" checked={settings.showHitboxes} onChange={(event) => setSettings({ showHitboxes: event.target.checked })} />
        </label>
        <button onClick={onClose} className="rounded-md bg-white px-4 py-3 font-bold text-black">Done</button>
      </Panel>
    </Overlay>
  );
}

function ShopPanel({ onClose }) {
  const save = useGameStore((state) => state.save);
  const buyUpgrade = useGameStore((state) => state.buyUpgrade);
  const upgrades = [
    ["jumpHeight", "Jump Height", 140],
    ["dashSpeed", "Dash Speed", 160],
    ["energyRegen", "Energy Regen", 180],
    ["scoreMultiplier", "Score Multiplier", 220],
    ["powerDuration", "Power Duration", 240],
    ["tripleJump", "Triple Jump", 700],
    ["extraHealth", "Extra Health", 900]
  ];
  return (
    <Overlay>
      <Panel title={`Shop | ${save.coins} coins`}>
        <div className="grid gap-2 sm:grid-cols-2">
          {upgrades.map(([key, label, cost]) => (
            <button key={key} onClick={() => buyUpgrade(key, cost)} className="rounded-md border border-white/10 bg-white/5 p-3 text-left hover:bg-white/10">
              <span className="block font-bold">{label}</span>
              <span className="text-xs text-white/55">{save.upgrades[key] === true ? "Unlocked" : `Level ${save.upgrades[key] || 0} | ${cost} coins`}</span>
            </button>
          ))}
        </div>
        <button onClick={onClose} className="rounded-md bg-white px-4 py-3 font-bold text-black">Done</button>
      </Panel>
    </Overlay>
  );
}

function GameOver({ hud, achievements, onRetry, onMenu }) {
  return (
    <Overlay>
      <Panel title="Run Complete">
        <div className="grid grid-cols-3 gap-2 text-center">
          <Metric label="Score" value={hud.score} />
          <Metric label="Distance" value={`${hud.distance}m`} />
          <Metric label="Coins" value={hud.coins} />
        </div>
        {achievements.length > 0 && <div className="rounded-md bg-[var(--gold)]/15 p-3 text-sm">Unlocked: {achievements.map((item) => item.title).join(", ")}</div>}
        <Action onClick={onRetry} icon={<RotateCcw size={18} />} label="Retry" />
        <Action onClick={onMenu} label="Main Menu" />
      </Panel>
    </Overlay>
  );
}

function Overlay({ children }) {
  return <div className="absolute inset-0 flex items-center justify-center bg-black/42 p-4">{children}</div>;
}

function Panel({ title, children }) {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} className="glass w-full max-w-xl rounded-lg p-5">
      <h2 className="mb-4 text-2xl font-black">{title}</h2>
      <div className="grid gap-3">{children}</div>
    </motion.div>
  );
}

function Action({ onClick, icon, label }) {
  return (
    <button onClick={onClick} className="rounded-md bg-white/10 px-4 py-3 text-left font-bold hover:bg-white/15">
      {icon && <span className="mr-2 inline-block align-middle">{icon}</span>}
      {label}
    </button>
  );
}

function Slider({ label, value, onChange }) {
  return (
    <label className="grid gap-2 rounded-md bg-white/5 p-3">
      <span className="flex justify-between text-sm"><span>{label}</span><span>{Math.round(value * 100)}%</span></span>
      <input type="range" min="0" max="1" step="0.01" value={value} onChange={(event) => onChange(Number(event.target.value))} />
    </label>
  );
}
