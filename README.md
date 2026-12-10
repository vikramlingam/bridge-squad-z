# Bridge Squad Z

A bright, colorful, arcade-style **2.5D vertical bridge-runner zombie shooter** inspired by *Last Combat: Z Shooter* — built with pure **HTML5 Canvas**, **CSS3**, modular **Vanilla JavaScript (ES Modules)**, and procedural **Web Audio API** sound effects. Zero external frameworks, zero build step, and zero external media assets.

**Live Playable Demo (GitHub Pages):** https://vikramlingam.github.io/bridge-squad-z/

---

## Controls
- **Touch / Mobile:** Smooth one-finger horizontal drag anywhere on the bridge.
- **Desktop Mouse:** Click and drag left/right across the bridge.
- **Keyboard:** `A` / `D` or `Left` / `Right` Arrow keys to steer; `P` or `Esc` to pause.
- **Auto-Fire:** Your tactical squad continuously auto-fires forward!

---

## Key Features
- **8 Visually Distinct Multi-Stage Worlds (+ Infinite Scaling):**
  1. **Golden Bay Bridge** — bright blue sky, turquoise ocean, red suspension towers & cables
  2. **Sunset Canyon Overpass** — magenta/orange sunset sky, desert mesas, golden highway lamps
  3. **Neon Harbor Causeway** — twilight violet skyline, reflective harbor, glowing cyan neon rails
  4. **Industrial Dam Crossing** — amber sky, concrete roadway with yellow/black hazard stripes
  5. **Glacier Viaduct** — crisp ice-blue sky, snow-capped peaks, frost arches & snowfall
  6. **Volcanic Causeway** — glowing molten magma river, basalt bridge & rising embers
  7. **Emerald Jungle Skyway** — sunlit green canopy below, stone/wood arches & drifting leaves
  8. **Cyber Metro Overpass** — synthwave skyline, retro sun, magenta & cyan neon strips
  *(After Stage 8, themes cycle infinitely with scaled enemy HP, speed, and coin rewards. Replay any unlocked stage via the Stage Selector.)*

- **Shootable Math Gates & Spiral Squad Growth:**
  - Shoot red negative gates (e.g. `-8`) to climb them past `0`, flip them bright green, and grow your army up to 50 visible stylized tactical soldiers in a golden-angle spiral cluster (with accurate total DPS scaling and a live overhead squad counter).
  - Features single wide gates, 2-lane split choices, 3-lane gauntlets, and gold multiplier/power-up gates (`×2`, `+6`).

- **6 Unlockable Mid-Run Weapons:**
  1. **Tactical Rifle** — crisp red tracer rounds
  2. **Dual SMG** — rapid twin bullet streams
  3. **Spread Shotgun** — wide 5-pellet cone
  4. **Plasma Cannon** — glowing blue energy orbs with AoE splash
  5. **Frost Blaster** — crystalline cyan bolts that chill & slow zombies and bosses
  6. **Rail Laser** — piercing neon beams cutting through entire columns

- **4 Temporary Power-Ups (HUD Countdown Bars):**
  - **Overdrive Frenzy** (2x fire rate + golden muzzle flashes)
  - **Energy Shield** (glowing squad bubble absorbing enemy/barricade hits)
  - **Combat Drone** (hovering auto-targeting laser turret)
  - **Explosive Rounds** (AoE blast on impact)

- **4 Zombie Types, 3-Lane Destructible Barricades & Stage Bosses:**
  - **Shambler**, **Sprinter** (zigzag rush), **Armored Brute** (shoulder pads, coin burst), and **Toxic Bomber** (AoE pop).
  - **Destructible Barricades** with live HP counters and visible rewards (coins, weapons, power-ups) behind each lane.
  - **Stage Bosses** at 90% progress with `"BOSS INCOMING"` warning, top HP bar, and telegraphed lane-slam attacks.

- **Meta-Progression (`localStorage`):**
  - Upgrade **Fire Rate**, **Damage**, **Revenue**, and **Starting Squad** between runs.
  - Persists coins, unlocked stages, upgrades, and audio mute preference (plus Reset Save option).

---

## Run Locally
Because the project uses native ES Modules (`<script type="module">`), serve the directory over a local static server:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000 in your browser.
