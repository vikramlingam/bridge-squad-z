# Bridge Squad Z

A sleek, colorful, tactical **2.5D vertical bridge-runner zombie shooter** inspired by *Last Combat: Z Shooter* — built with pure **HTML5 Canvas**, **CSS3**, modular **Vanilla JavaScript (ES Modules)**, and procedural **Web Audio API** sound effects. Zero external frameworks, zero build step, and zero external media assets.

**Live Playable Demo (GitHub Pages):** https://vikramlingam.github.io/bridge-squad-z/

---

## Controls
- **Touch / Mobile:** Smooth one-finger horizontal drag anywhere on the bridge.
- **Desktop Mouse:** Click and drag left/right across the bridge.
- **Keyboard:** `A` / `D` or `Left` / `Right` Arrow keys to steer; `P` or `Esc` to pause.
- **Auto-Fire:** Your tactical squad continuously auto-fires forward.

---

## Key Features
- **12 Visually Distinct Multi-Stage Worlds (+ Infinite Scaling):**
  1. **Golden Bay Bridge** — coastal suspension towers & turquoise sea
  2. **Sunset Canyon Overpass** — magenta/orange gorge & golden highway lamps
  3. **Neon Harbor Causeway** — twilight metro skyline & glowing cyan rails
  4. **Industrial Dam Crossing** — amber spillway & yellow/black hazard curbs
  5. **Glacier Viaduct** — ice-blue alpine peaks, frost arches & snowfall
  6. **Volcanic Causeway** — molten magma river, basalt bridge & embers
  7. **Emerald Jungle Skyway** — sunlit green canopy & wooden arches
  8. **Cyber Metro Overpass** — synthwave skyline & magenta/cyan light strips
  9. **Desert Solar Causeway** — solar-panel wings over sunlit golden dunes
  10. **Sakura Skybridge** — crimson torii skybridge & drifting cherry blossoms
  11. **Abyssal Reef Tunnel** — bioluminescent deep-sea arch & rising bubbles
  12. **Orbital Starway** — sleek white-gold causeway above Earth's glowing horizon
  *(After Stage 12, themes cycle infinitely with scaled HP, speed, and coin rewards.)*

- **10 Distinct Tactical Weapons:**
  - `AR-01` **Tactical Rifle**, `SMG-2` **Dual SMG**, `SG-05` **Spread Shotgun**, `MG-99` **Rotary Minigun**, `CRYO` **Frost Blaster**, `ARC-X` **Shock Tesla** (chain lightning), `PL-80` **Plasma Cannon**, `GL-40` **Grenade Launcher**, `SR-50` **Pulse Sniper** (3-target armor pierce), and `RL-09` **Rail Laser** (full-lane piercing beam).

- **5 Temporary Power-Ups:**
  - **Overdrive** (`2X` fire rate), **Aegis Shield** (absorbs hits), **Combat Drone** (auto-targeting turret), **Blast Rounds** (explosive AoE), and **Magnet Surge** (pulls coins/loot + `+35%` damage).

- **Rich Tactical Variety:**
  - Shootable Math Gates (static & moving oscillating gates), Gold Multiplier Gates, Mystery `?` Gates, Bonus Coin Slalom Lanes, Armored Supply Crates, 3-Lane Destructible Barricades with visible rewards behind each lane, 6 enemy types (*Shambler*, *Sprinter*, *Viper Crawler*, *Shield Rioter*, *Armored Brute*, *Toxic Bomber*), and multi-pattern Stage Bosses.

- **Sleek Minimalist Tactical UI & `localStorage` Meta-Progression:**
  - Frosted obsidian-glass HUD, tabular counters, atmospheric horizon depth mist, and 4 persistent upgrades (**Fire Rate**, **Firepower**, **Bounty**, **Squad Size**).

---

## Run Locally
Serve the directory with any local static server (required for ES Modules):

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000 in your browser.
