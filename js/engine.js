// 2.5D projection math, fixed-timestep game loop, combat, squad spiral, and localStorage saves

import {
  CANVAS_WIDTH,
  PERSPECTIVE,
  GAME_CONSTANTS,
  WEAPONS,
  POWERUPS,
  ENEMIES,
  UPGRADES,
  getUpgradeCost,
} from './config.js';
import { getStageConfig, buildStageTimeline } from './levels.js';

// Project bridge coordinates (x in [-1, 1], z in [0, 1]) to 2D canvas coordinates
export function project(x, z) {
  const clampedZ = Math.max(-0.22, Math.min(1.35, z));
  const t = 1 / (1 + clampedZ * PERSPECTIVE.depthK);
  const tMin = 1 / (1 + PERSPECTIVE.depthK);
  const p = (t - tMin) / (1 - tMin);

  const sy = PERSPECTIVE.horizonY + p * (PERSPECTIVE.playerY - PERSPECTIVE.horizonY);
  const halfWidth =
    PERSPECTIVE.farHalfWidth + p * (PERSPECTIVE.nearHalfWidth - PERSPECTIVE.farHalfWidth);
  const sx = CANVAS_WIDTH * 0.5 + x * halfWidth;
  const scale = halfWidth / PERSPECTIVE.nearHalfWidth;

  return { sx, sy, scale, halfWidth, p };
}

// Golden-angle sunflower spiral positions for up to 50 visible soldiers
const SPIRAL_OFFSETS = (() => {
  const pts = [{ dx: 0, dz: 0 }];
  const goldenAngle = 2.399963229728653;
  for (let i = 1; i < GAME_CONSTANTS.maxVisibleSoldiers; i++) {
    const r = Math.sqrt(i) * 0.036;
    const theta = i * goldenAngle;
    pts.push({
      dx: Math.cos(theta) * r * 1.12,
      dz: Math.sin(theta) * r * 0.36,
    });
  }
  return pts;
})();

export function getSquadSpiralOffsets(count) {
  const visible = Math.max(0, Math.min(GAME_CONSTANTS.maxVisibleSoldiers, Math.floor(count)));
  return SPIRAL_OFFSETS.slice(0, visible);
}

// Persistent save manager backed by localStorage
export class SaveManager {
  static defaultData() {
    return {
      coins: 0,
      highestStage: 1,
      selectedStage: 1,
      muted: false,
      upgrades: {
        fireRate: 1,
        damage: 1,
        revenue: 1,
        startSquad: 1,
      },
    };
  }

  static load() {
    try {
      const raw = localStorage.getItem(GAME_CONSTANTS.saveKey);
      if (!raw) return SaveManager.defaultData();
      const parsed = JSON.parse(raw);
      const base = SaveManager.defaultData();
      return {
        coins: Number.isFinite(parsed.coins) ? Math.max(0, Math.floor(parsed.coins)) : base.coins,
        highestStage: Number.isFinite(parsed.highestStage)
          ? Math.max(1, Math.floor(parsed.highestStage))
          : base.highestStage,
        selectedStage: Number.isFinite(parsed.selectedStage)
          ? Math.max(1, Math.floor(parsed.selectedStage))
          : base.selectedStage,
        muted: Boolean(parsed.muted),
        upgrades: {
          fireRate: Math.max(1, Math.floor(parsed.upgrades?.fireRate || 1)),
          damage: Math.max(1, Math.floor(parsed.upgrades?.damage || 1)),
          revenue: Math.max(1, Math.floor(parsed.upgrades?.revenue || 1)),
          startSquad: Math.max(1, Math.floor(parsed.upgrades?.startSquad || 1)),
        },
      };
    } catch {
      return SaveManager.defaultData();
    }
  }

  static save(data) {
    try {
      localStorage.setItem(GAME_CONSTANTS.saveKey, JSON.stringify(data));
    } catch {
      // Ignore storage quota / private-mode errors
    }
  }

  static reset() {
    const fresh = SaveManager.defaultData();
    SaveManager.save(fresh);
    return fresh;
  }
}

export class GameEngine {
  constructor(sound, onEvent) {
    this.sound = sound;
    this.onEvent = onEvent || (() => {});
    this.save = SaveManager.load();
    this.sound.setMuted(this.save.muted);

    this.state = 'menu'; // 'menu' | 'playing' | 'paused' | 'victory' | 'defeat'
    this.stageConfig = getStageConfig(this.save.selectedStage);

    this.accumulator = 0;
    this.time = 0;
    this.scrollOffset = 0;
    this.nextId = 1;

    this._initRunVariables();
    this.ambientParticles = this._createAmbientParticles();
  }

  _initRunVariables() {
    this.stageElapsed = 0;
    this.progress = 0;
    this.timeline = [];
    this.timelineIdx = 0;

    this.playerX = 0;
    this.targetX = 0;
    this.useTargetX = false;
    this.squadCount = UPGRADES.startSquad.valueAt(this.save.upgrades.startSquad);
    this.weaponId = 'rifle';
    this.runCoins = 0;
    this.kills = 0;

    this.fireTimer = 0;
    this.muzzleFlashTimer = 0;
    this.droneFireTimer = 0;
    this.droneAngle = 0;
    this.dronePos = { x: 0, z: 0.06 };
    this.droneLaser = null;

    this.powerups = {
      overdrive: 0,
      shield: 0,
      shieldHits: 0,
      drone: 0,
      explosive: 0,
    };

    this.gates = [];
    this.resolvedGateRows = new Set();
    this.barricades = [];
    this.rewards = [];
    this.enemies = [];
    this.bullets = [];
    this.beams = [];
    this.particles = [];
    this.rings = [];
    this.floatingTexts = [];
    this.bossHazards = [];
    this.telegraphs = [];

    this.boss = null;
    this.bossTriggered = false;
    this.bossBannerTimer = 0;
    this.victoryDelayTimer = 0;
    this.bossHelperTimer = 0;

    this.shakeTime = 0;
    this.shakeIntensity = 0;
    this.shieldFlashTimer = 0;
    this.damageFlashTimer = 0;
  }

  _createAmbientParticles() {
    const arr = [];
    for (let i = 0; i < 36; i++) {
      arr.push({
        x: Math.random() * CANVAS_WIDTH,
        y: Math.random() * 960,
        size: 2 + Math.random() * 4,
        speedX: (Math.random() - 0.5) * 28,
        speedY: 18 + Math.random() * 45,
        phase: Math.random() * Math.PI * 2,
      });
    }
    return arr;
  }

  selectStage(stageNum) {
    const clamped = Math.max(1, Math.min(this.save.highestStage, Math.floor(stageNum)));
    this.save.selectedStage = clamped;
    this.stageConfig = getStageConfig(clamped);
    SaveManager.save(this.save);
    if (this.state === 'menu') {
      this.squadCount = UPGRADES.startSquad.valueAt(this.save.upgrades.startSquad);
    }
    this.onEvent('saveChanged');
  }

  buyUpgrade(upgradeId) {
    const cfg = UPGRADES[upgradeId];
    if (!cfg) return false;
    const currentLvl = this.save.upgrades[upgradeId] || 1;
    if (currentLvl >= cfg.maxLevel) return false;
    const cost = getUpgradeCost(upgradeId, currentLvl);
    if (this.save.coins < cost) return false;

    this.save.coins -= cost;
    this.save.upgrades[upgradeId] = currentLvl + 1;
    SaveManager.save(this.save);
    this.sound.playUpgrade();

    if (this.state === 'menu') {
      this.squadCount = UPGRADES.startSquad.valueAt(this.save.upgrades.startSquad);
    }
    this.onEvent('saveChanged');
    return true;
  }

  toggleMute() {
    this.save.muted = !this.save.muted;
    this.sound.setMuted(this.save.muted);
    SaveManager.save(this.save);
    this.onEvent('muteChanged', this.save.muted);
    return this.save.muted;
  }

  resetSave() {
    this.save = SaveManager.reset();
    this.sound.setMuted(this.save.muted);
    this.stageConfig = getStageConfig(1);
    this.state = 'menu';
    this._initRunVariables();
    this.onEvent('saveChanged');
    this.onEvent('stateChanged', 'menu');
  }

  startStage(stageNum = this.save.selectedStage) {
    this.save.selectedStage = Math.max(1, Math.floor(stageNum));
    this.stageConfig = getStageConfig(this.save.selectedStage);
    SaveManager.save(this.save);

    this._initRunVariables();
    this.timeline = buildStageTimeline(this.stageConfig);
    this.state = 'playing';
    this.onEvent('stateChanged', 'playing');
    this.onEvent('hudUpdate');
  }

  returnToMenu() {
    this.state = 'menu';
    this._initRunVariables();
    this.stageConfig = getStageConfig(this.save.selectedStage);
    this.onEvent('stateChanged', 'menu');
  }

  togglePause() {
    if (this.state === 'playing') {
      this.state = 'paused';
      this.onEvent('stateChanged', 'paused');
    } else if (this.state === 'paused') {
      this.state = 'playing';
      this.onEvent('stateChanged', 'playing');
    }
  }

  setTargetX(normX) {
    this.targetX = Math.max(GAME_CONSTANTS.playerMinX, Math.min(GAME_CONSTANTS.playerMaxX, normX));
    this.useTargetX = true;
  }

  moveByDeltaX(deltaNormX) {
    this.useTargetX = false;
    this.playerX = Math.max(
      GAME_CONSTANTS.playerMinX,
      Math.min(GAME_CONSTANTS.playerMaxX, this.playerX + deltaNormX)
    );
  }

  applyKeyboardMove(dir, dt) {
    if (dir === 0) return;
    this.useTargetX = false;
    this.playerX = Math.max(
      GAME_CONSTANTS.playerMinX,
      Math.min(GAME_CONSTANTS.playerMaxX, this.playerX + dir * GAME_CONSTANTS.keyboardSpeed * dt)
    );
  }

  getPowerScore() {
    const w = WEAPONS[this.weaponId] || WEAPONS.rifle;
    const dmgMult = UPGRADES.damage.valueAt(this.save.upgrades.damage);
    const frMult = UPGRADES.fireRate.valueAt(this.save.upgrades.fireRate);
    const overdriveMult = this.powerups.overdrive > 0 ? 1.8 : 1.0;
    const droneBonus = this.powerups.drone > 0 ? 180 : 0;
    const score = this.squadCount * 22 * w.dpsFactor * dmgMult * frMult * overdriveMult + droneBonus;
    return Math.round(score);
  }

  update(rawDt, keyboardDir = 0) {
    const dt = Math.min(0.05, Math.max(0, rawDt));
    this.accumulator += dt;
    const fixed = GAME_CONSTANTS.fixedDt;

    while (this.accumulator >= fixed) {
      this._step(fixed, keyboardDir);
      this.accumulator -= fixed;
    }
  }

  _step(dt, keyboardDir) {
    this.time += dt;
    this._updateAmbient(dt);

    if (this.state === 'menu') {
      this.scrollOffset = (this.scrollOffset + dt * 0.48) % 1;
      this.playerX = Math.sin(this.time * 0.9) * 0.14;
      return;
    }

    if (this.state !== 'playing') {
      this._updateEffects(dt);
      return;
    }

    // Victory celebration delay after boss defeat
    if (this.victoryDelayTimer > 0) {
      this.victoryDelayTimer -= dt;
      this.scrollOffset = (this.scrollOffset + dt * 0.35) % 1;
      this._updateEffects(dt);
      if (this.victoryDelayTimer <= 0) {
        this._finishVictory();
      }
      return;
    }

    // Player horizontal movement
    if (keyboardDir !== 0) {
      this.applyKeyboardMove(keyboardDir, dt);
    } else if (this.useTargetX) {
      const diff = this.targetX - this.playerX;
      this.playerX += diff * Math.min(1, dt * 20);
      if (Math.abs(diff) < 0.002) {
        this.playerX = this.targetX;
      }
    }

    // Bridge scroll speed slows slightly during boss arena for epic feel
    const scrollRate = this.boss ? 0.45 : 0.92 * this.stageConfig.speedScale;
    this.scrollOffset = (this.scrollOffset + dt * scrollRate) % 1;

    // Stage progress & timeline events
    if (!this.bossTriggered) {
      this.stageElapsed += dt;
      this.progress = Math.min(
        GAME_CONSTANTS.bossTriggerProgress,
        this.stageElapsed / this.stageConfig.duration
      );

      while (
        this.timelineIdx < this.timeline.length &&
        this.stageElapsed >= this.timeline[this.timelineIdx].time
      ) {
        this._spawnTimelineEvent(this.timeline[this.timelineIdx]);
        this.timelineIdx++;
      }

      if (this.progress >= GAME_CONSTANTS.bossTriggerProgress) {
        this._triggerBoss();
      }
    } else if (this.boss) {
      // Progress reflects remaining boss HP from 90% -> 99%
      const bossPct = 1 - Math.max(0, this.boss.hp / this.boss.maxHp);
      this.progress = 0.9 + bossPct * 0.095;
    }

    if (this.bossBannerTimer > 0) {
      this.bossBannerTimer = Math.max(0, this.bossBannerTimer - dt);
    }

    // Update timers & power-ups
    this._updatePowerups(dt);

    // Squad auto-fire & Combat Drone
    this._updateShooting(dt);
    this._updateDrone(dt);

    // Entities movement & collisions
    this._updateBullets(dt);
    this._updateGates(dt);
    this._updateBarricades(dt);
    this._updateRewards(dt);
    this._updateEnemies(dt);
    this._updateBoss(dt);
    this._updateBossHazards(dt);
    this._updateEffects(dt);

    // Defeat check
    if (this.squadCount <= 0 && this.state === 'playing') {
      this.squadCount = 0;
      this.state = 'defeat';
      this.sound.playDefeat();
      this._bankRunCoins();
      this.onEvent('stateChanged', 'defeat');
    }
  }

  _updateAmbient(dt) {
    const pType = this.stageConfig.palette.particleType;
    for (const p of this.ambientParticles) {
      if (pType === 'embers' || pType === 'sparks' || pType === 'neon') {
        p.y -= p.speedY * dt;
        p.x += Math.sin(this.time * 2 + p.phase) * 16 * dt;
        if (p.y < 140) {
          p.y = 960;
          p.x = Math.random() * CANVAS_WIDTH;
        }
      } else {
        p.y += p.speedY * dt * (pType === 'snow' ? 0.7 : 0.45);
        p.x += (p.speedX + Math.sin(this.time + p.phase) * 18) * dt;
        if (p.y > 960) {
          p.y = 120 + Math.random() * 140;
          p.x = Math.random() * CANVAS_WIDTH;
        }
        if (p.x < -10) p.x = CANVAS_WIDTH + 10;
        if (p.x > CANVAS_WIDTH + 10) p.x = -10;
      }
    }
  }

  _updatePowerups(dt) {
    for (const key of ['overdrive', 'shield', 'drone', 'explosive']) {
      if (this.powerups[key] > 0) {
        this.powerups[key] = Math.max(0, this.powerups[key] - dt);
        if (key === 'shield' && this.powerups.shield === 0) {
          this.powerups.shieldHits = 0;
        }
      }
    }
    if (this.muzzleFlashTimer > 0) this.muzzleFlashTimer = Math.max(0, this.muzzleFlashTimer - dt);
    if (this.shieldFlashTimer > 0) this.shieldFlashTimer = Math.max(0, this.shieldFlashTimer - dt);
    if (this.damageFlashTimer > 0) this.damageFlashTimer = Math.max(0, this.damageFlashTimer - dt);
  }

  _updateShooting(dt) {
    const w = WEAPONS[this.weaponId] || WEAPONS.rifle;
    const frMult = UPGRADES.fireRate.valueAt(this.save.upgrades.fireRate);
    const dmgMult = UPGRADES.damage.valueAt(this.save.upgrades.damage);
    const overdriveMult = this.powerups.overdrive > 0 ? 2.0 : 1.0;

    const effectiveRate = w.fireRate * frMult * overdriveMult;
    this.fireTimer += dt * effectiveRate;

    if (this.fireTimer < 1) return;
    this.fireTimer -= Math.floor(this.fireTimer);

    // Cap visual streams for smooth 60 FPS while preserving exact total squad DPS
    const visualStreams = Math.min(
      GAME_CONSTANTS.maxVisualStreams,
      Math.max(1, Math.ceil(Math.sqrt(this.squadCount)))
    );

    // Mild diminishing curve at gigantic squad counts so gameplay stays readable & balanced
    const effectiveSquadPower =
      this.squadCount <= 25
        ? this.squadCount
        : 25 + (this.squadCount - 25) * 0.72;

    const totalVolleyDamage = w.damage * dmgMult * effectiveSquadPower;
    const pelletsTotal = visualStreams * w.pellets;
    const dmgPerProjectile = totalVolleyDamage / pelletsTotal;

    this.muzzleFlashTimer = 0.065;
    this.sound.playShot(w.id, this.powerups.overdrive > 0);

    const offsets = getSquadSpiralOffsets(this.squadCount);

    for (let s = 0; s < visualStreams; s++) {
      const idx = Math.floor((s / visualStreams) * offsets.length);
      const off = offsets[idx] || { dx: 0, dz: 0 };
      const originX = Math.max(-0.9, Math.min(0.9, this.playerX + off.dx));
      const originZ = Math.max(0.02, 0.05 + off.dz);

      if (w.pierce) {
        this._fireRailLaser(originX, originZ, dmgPerProjectile);
      } else {
        for (let p = 0; p < w.pellets; p++) {
          let spreadOffset = 0;
          if (w.pellets > 1) {
            const frac = p / (w.pellets - 1) - 0.5;
            spreadOffset = frac * w.spread;
          } else {
            spreadOffset = (Math.random() - 0.5) * w.spread;
          }

          this.bullets.push({
            id: this.nextId++,
            weaponId: w.id,
            x: originX,
            z: originZ,
            vx: spreadOffset * 1.4,
            vz: w.projectileSpeed,
            damage: dmgPerProjectile,
            color: this.powerups.overdrive > 0 ? '#ffdd59' : w.color,
            glow: this.powerups.overdrive > 0 ? '#ffb703' : w.glow,
            splashRadius: Math.max(
              w.splashRadius,
              this.powerups.explosive > 0 ? POWERUPS.explosive.splashRadius : 0
            ),
            explosive: this.powerups.explosive > 0,
            slowFactor: w.slowFactor,
            hitIds: new Set(),
          });
        }
      }
    }
  }

  _fireRailLaser(originX, originZ, damage) {
    const beamWidth = 0.085;
    this.beams.push({
      x: originX,
      zStart: originZ,
      zEnd: 1.0,
      color: this.powerups.overdrive > 0 ? '#ffe066' : WEAPONS.laser.color,
      glow: WEAPONS.laser.glow,
      life: 0.14,
      maxLife: 0.14,
    });

    // Hit all enemies in column
    for (const e of this.enemies) {
      if (e.dead || e.z < originZ || e.z > 1.02) continue;
      if (Math.abs(e.x - originX) <= e.radius + beamWidth) {
        this._damageEnemy(e, damage, 1, this.powerups.explosive > 0);
      }
    }

    // Hit barricades in column
    for (const b of this.barricades) {
      if (b.destroyed || b.z < originZ || b.z > 1.02) continue;
      if (Math.abs(b.x - originX) <= b.width * 0.5 + beamWidth * 0.5) {
        this._damageBarricade(b, damage);
      }
    }

    // Hit shootable gates in column (once per shot)
    for (const g of this.gates) {
      if (g.triggered || g.z < originZ || g.z > 0.96) continue;
      if (Math.abs(g.x - originX) <= g.width * 0.5 + 0.02) {
        this._hitGate(g, damage * 0.85);
      }
    }

    // Hit boss if in column
    if (this.boss && !this.boss.dead && Math.abs(this.boss.x - originX) <= this.boss.radius + beamWidth) {
      this._damageBoss(damage, 1, this.powerups.explosive > 0);
    }
  }

  _updateDrone(dt) {
    if (this.powerups.drone <= 0) {
      this.droneLaser = null;
      return;
    }

    this.droneAngle += dt * 3.4;
    this.dronePos.x = this.playerX + Math.sin(this.droneAngle) * 0.18;
    this.dronePos.z = 0.06 + Math.cos(this.droneAngle * 0.7) * 0.02;

    if (this.droneLaser) {
      this.droneLaser.life -= dt;
      if (this.droneLaser.life <= 0) this.droneLaser = null;
    }

    const cfg = POWERUPS.drone;
    this.droneFireTimer += dt * cfg.fireRate;
    if (this.droneFireTimer < 1) return;
    this.droneFireTimer -= 1;

    // Pick closest threat (enemy, boss, or barricade)
    let target = null;
    let bestZ = 999;

    for (const e of this.enemies) {
      if (!e.dead && e.z > 0.02 && e.z < 0.95 && e.z < bestZ) {
        bestZ = e.z;
        target = { kind: 'enemy', ref: e, x: e.x, z: e.z };
      }
    }
    if (!target && this.boss && !this.boss.dead) {
      target = { kind: 'boss', ref: this.boss, x: this.boss.x, z: this.boss.z };
    }
    if (!target) {
      for (const b of this.barricades) {
        if (!b.destroyed && b.z > 0.05 && b.z < 0.92 && b.z < bestZ) {
          bestZ = b.z;
          target = { kind: 'barricade', ref: b, x: b.x, z: b.z };
        }
      }
    }

    if (!target) return;

    const dmg =
      cfg.damage *
      UPGRADES.damage.valueAt(this.save.upgrades.damage) *
      (1 + this.squadCount * 0.06);

    this.droneLaser = {
      fromX: this.dronePos.x,
      fromZ: this.dronePos.z,
      toX: target.x,
      toZ: target.z,
      life: 0.09,
    };

    if (target.kind === 'enemy') {
      this._damageEnemy(target.ref, dmg, 1, this.powerups.explosive > 0);
    } else if (target.kind === 'boss') {
      this._damageBoss(dmg, 1, this.powerups.explosive > 0);
    } else if (target.kind === 'barricade') {
      this._damageBarricade(target.ref, dmg);
    }
  }

  _updateBullets(dt) {
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      b.x += b.vx * dt;
      b.z += b.vz * dt;

      if (b.z > 1.05 || b.x < -1.2 || b.x > 1.2) {
        this.bullets.splice(i, 1);
        continue;
      }

      let consumed = false;

      // Check Enemies
      for (const e of this.enemies) {
        if (e.dead) continue;
        if (Math.abs(b.z - e.z) < 0.06 && Math.abs(b.x - e.x) < e.radius + 0.045) {
          this._damageEnemy(e, b.damage, b.slowFactor, b.explosive);
          if (b.splashRadius > 0) {
            this._applySplash(b.x, b.z, b.splashRadius, b.damage * 0.65, b.color, b.slowFactor, e.id);
          }
          consumed = true;
          break;
        }
      }
      if (consumed) {
        this.bullets.splice(i, 1);
        continue;
      }

      // Check Boss
      if (this.boss && !this.boss.dead) {
        if (
          Math.abs(b.z - this.boss.z) < 0.08 &&
          Math.abs(b.x - this.boss.x) < this.boss.radius + 0.05
        ) {
          this._damageBoss(b.damage, b.slowFactor, b.explosive);
          if (b.splashRadius > 0) {
            this._spawnRing(b.x, b.z, b.splashRadius * 0.85, b.color);
          }
          this.bullets.splice(i, 1);
          continue;
        }
      }

      // Check Barricades
      for (const bar of this.barricades) {
        if (bar.destroyed) continue;
        if (Math.abs(b.z - bar.z) < 0.055 && Math.abs(b.x - bar.x) < bar.width * 0.5) {
          this._damageBarricade(bar, b.damage);
          if (b.splashRadius > 0) {
            this._spawnRing(b.x, b.z, b.splashRadius * 0.65, b.color);
          }
          consumed = true;
          break;
        }
      }
      if (consumed) {
        this.bullets.splice(i, 1);
        continue;
      }

      // Check Shootable Math Gates
      for (const g of this.gates) {
        if (g.triggered || g.z > 0.96) continue;
        if (Math.abs(b.z - g.z) < 0.05 && Math.abs(b.x - g.x) < g.width * 0.5) {
          const wasShootable = this._hitGate(g, b.damage);
          if (wasShootable) {
            consumed = true;
            break;
          }
        }
      }
      if (consumed) {
        this.bullets.splice(i, 1);
      }
    }
  }

  _applySplash(x, z, radius, dmg, color, slowFactor, skipEnemyId) {
    this._spawnRing(x, z, radius, color);
    for (const e of this.enemies) {
      if (e.dead || e.id === skipEnemyId) continue;
      const dist = Math.hypot(e.x - x, (e.z - z) * 2.1);
      if (dist <= radius) {
        this._damageEnemy(e, dmg, slowFactor, false);
      }
    }
  }

  _spawnTimelineEvent(ev) {
    if (ev.type === 'gateRow') {
      const rowId = this.nextId++;
      const count = ev.gates.length;
      const layouts = {
        single: [{ x: 0, width: 1.15 }],
        split2: [
          { x: -0.47, width: 0.86 },
          { x: 0.47, width: 0.86 },
        ],
        gauntlet3: [
          { x: -0.63, width: 0.57 },
          { x: 0, width: 0.57 },
          { x: 0.63, width: 0.57 },
        ],
      };
      const slots = layouts[ev.layout] || layouts.split2;

      for (let i = 0; i < Math.min(count, slots.length); i++) {
        const gDef = ev.gates[i];
        const slot = slots[i];
        this.gates.push({
          id: this.nextId++,
          rowId,
          kind: gDef.kind,
          op: gDef.op || 'add',
          value: gDef.value ?? 0,
          maxAdd: gDef.maxAdd ?? 25,
          weaponId: gDef.weaponId || null,
          powerupId: gDef.powerupId || null,
          x: slot.x,
          width: slot.width,
          z: 1.04,
          hitAccum: 0,
          hitsPerPoint: Math.max(12, Math.round(16 * Math.pow(this.stageConfig.hpScale, 0.45))),
          flashTimer: 0,
          popScale: 1,
          triggered: false,
        });
      }
    } else if (ev.type === 'wave') {
      for (let i = 0; i < ev.count; i++) {
        const typeId = ev.enemyTypes[i % ev.enemyTypes.length];
        let x = (Math.random() - 0.5) * 1.48;
        let zOffset = Math.random() * 0.24;

        if (ev.formation === 'columns') {
          const lane = (i % 3) - 1;
          x = lane * 0.55 + (Math.random() - 0.5) * 0.18;
          zOffset = Math.floor(i / 3) * 0.065;
        } else if (ev.formation === 'vshape') {
          const spread = (i / Math.max(1, ev.count - 1)) * 2 - 1;
          x = spread * 0.72;
          zOffset = Math.abs(spread) * 0.16;
        }
        this._spawnEnemy(typeId, x, 1.04 + zOffset);
      }
    } else if (ev.type === 'barricades') {
      const laneXs = [-0.63, 0, 0.63];
      for (let i = 0; i < 3; i++) {
        const lane = ev.lanes[i];
        const barId = this.nextId++;
        const x = laneXs[i];
        this.barricades.push({
          id: barId,
          x,
          width: 0.57,
          z: 1.04,
          hp: lane.hp,
          maxHp: lane.hp,
          flashTimer: 0,
          destroyed: false,
          reward: lane.reward,
        });
        this.rewards.push({
          id: this.nextId++,
          barricadeId: barId,
          x,
          z: 1.09,
          reward: lane.reward,
          collected: false,
          bobPhase: i * 1.8,
        });
      }
    }
  }

  _spawnEnemy(typeId, x, z) {
    const def = ENEMIES[typeId] || ENEMIES.shambler;
    const hp = Math.round(def.hp * this.stageConfig.hpScale);
    this.enemies.push({
      id: this.nextId++,
      typeId: def.id,
      x: Math.max(-0.82, Math.min(0.82, x)),
      baseX: Math.max(-0.76, Math.min(0.76, x)),
      z,
      hp,
      maxHp: hp,
      speed: def.speed * this.stageConfig.speedScale,
      radius: def.radius,
      damage: def.damage,
      coins: Math.max(1, Math.round(def.coins * this.stageConfig.coinScale)),
      age: 0,
      phase: Math.random() * Math.PI * 2,
      flashTimer: 0,
      chillTimer: 0,
      dead: false,
    });
  }

  _hitGate(g, dmg) {
    const isShootable = g.kind === 'math' || (g.kind === 'gold' && g.op === 'add');
    if (!isShootable) return false;

    g.flashTimer = 0.09;
    g.hitAccum += dmg;

    let ticked = false;
    let flipped = false;

    while (g.hitAccum >= g.hitsPerPoint && g.value < g.maxAdd) {
      g.hitAccum -= g.hitsPerPoint;
      const prev = g.value;
      g.value += 1;
      ticked = true;
      if (prev < 0 && g.value >= 0) {
        flipped = true;
      }
    }

    if (ticked) {
      g.popScale = flipped ? 1.32 : 1.15;
      this.sound.playGateTick(g.value, flipped);
      this._spawnParticles(g.x, g.z, flipped ? '#2ed573' : '#ffffff', flipped ? 14 : 4);
      if (flipped) {
        this._spawnFloatingText(g.x, g.z, 'FLIPPED +!', '#2ed573', 1.25);
      }
    }
    return true;
  }

  _updateGates(dt) {
    const speed = GAME_CONSTANTS.baseScrollSpeed * this.stageConfig.speedScale;
    for (let i = this.gates.length - 1; i >= 0; i--) {
      const g = this.gates[i];
      g.z -= speed * dt;
      if (g.flashTimer > 0) g.flashTimer = Math.max(0, g.flashTimer - dt);
      if (g.popScale > 1) g.popScale = Math.max(1, g.popScale - dt * 1.9);

      // Check player pass-through
      if (!g.triggered && g.z <= 0.03 && g.z >= -0.06) {
        if (Math.abs(this.playerX - g.x) <= g.width * 0.5 + 0.08) {
          if (!this.resolvedGateRows.has(g.rowId)) {
            this.resolvedGateRows.add(g.rowId);
            this._applyGateEffect(g);
          }
          g.triggered = true;
        }
      }

      if (g.z < -0.15) {
        this.gates.splice(i, 1);
      }
    }
  }

  _applyGateEffect(g) {
    if (g.kind === 'weapon' && g.weaponId) {
      this.weaponId = g.weaponId;
      const w = WEAPONS[g.weaponId];
      this.sound.playWeaponSwap();
      this._spawnParticles(this.playerX, 0.02, '#00f5ff', 18);
      this._spawnFloatingText(this.playerX, 0.06, `${w.icon} ${w.shortName}!`, '#00f5ff', 1.35);
      this.onEvent('hudUpdate');
      return;
    }

    if (g.kind === 'powerup' && g.powerupId) {
      this._grantPowerup(g.powerupId);
      return;
    }

    // Math or Gold Multiplier gate
    const before = this.squadCount;
    if (g.op === 'mul') {
      this.squadCount = Math.min(GAME_CONSTANTS.maxSquadSize, Math.round(this.squadCount * g.value));
      const delta = this.squadCount - before;
      this.sound.playGatePass(true);
      this._spawnParticles(this.playerX, 0.02, '#ffdd59', 22);
      this._spawnFloatingText(this.playerX, 0.06, `×${g.value} (+${delta})`, '#ffdd59', 1.4);
    } else {
      const val = g.value;
      if (val >= 0) {
        this.squadCount = Math.min(GAME_CONSTANTS.maxSquadSize, this.squadCount + val);
        this.sound.playGatePass(true);
        this._spawnParticles(this.playerX, 0.02, '#2ed573', 16);
        this._spawnFloatingText(this.playerX, 0.06, `+${val} SQUAD`, '#2ed573', 1.25);
      } else {
        const loss = Math.abs(val);
        this._damageSquad(loss, false);
        this.sound.playGatePass(false);
        this._spawnFloatingText(this.playerX, 0.06, `${val} SQUAD`, '#ff4757', 1.25);
      }
    }
    this.onEvent('hudUpdate');
  }

  _grantPowerup(powerupId) {
    const cfg = POWERUPS[powerupId];
    if (!cfg) return;
    this.powerups[powerupId] = cfg.duration;
    if (powerupId === 'shield') {
      this.powerups.shieldHits = cfg.maxHits;
    }
    this.sound.playPowerup();
    this._spawnParticles(this.playerX, 0.03, cfg.color, 20);
    this._spawnFloatingText(this.playerX, 0.07, `${cfg.icon} ${cfg.shortName}!`, cfg.color, 1.3);
    this.onEvent('hudUpdate');
  }

  _damageBarricade(bar, dmg) {
    if (bar.destroyed) return;
    bar.hp -= dmg;
    bar.flashTimer = 0.07;
    this.sound.playEnemyHit();

    if (Math.random() < 0.35) {
      this._spawnFloatingText(bar.x + (Math.random() - 0.5) * 0.16, bar.z, `-${Math.ceil(dmg)}`, '#ffeaa7', 0.82);
    }

    if (bar.hp <= 0) {
      bar.hp = 0;
      bar.destroyed = true;
      this.sound.playExplosion(false);
      this._addShake(0.22, 7);
      this._spawnParticles(bar.x, bar.z, '#ffa502', 18);
      this._spawnParticles(bar.x, bar.z, '#747d8c', 12);
      this._spawnFloatingText(bar.x, bar.z + 0.02, 'BREACHED!', '#ffdd59', 1.15);
    }
  }

  _updateBarricades(dt) {
    const speed = GAME_CONSTANTS.baseScrollSpeed * this.stageConfig.speedScale;
    for (let i = this.barricades.length - 1; i >= 0; i--) {
      const bar = this.barricades[i];
      bar.z -= speed * dt;
      if (bar.flashTimer > 0) bar.flashTimer = Math.max(0, bar.flashTimer - dt);

      if (!bar.destroyed && bar.z <= 0.04 && bar.z >= -0.05) {
        if (Math.abs(this.playerX - bar.x) <= bar.width * 0.5 + 0.05) {
          bar.destroyed = true;
          this._addShake(0.28, 9);
          this.sound.playExplosion(false);
          this._spawnParticles(bar.x, bar.z, '#ff6348', 16);
          const loss = Math.max(2, Math.min(8, Math.ceil(this.squadCount * 0.22)));
          this._damageSquad(loss, true);
        }
      }

      if (bar.z < -0.15) {
        this.barricades.splice(i, 1);
      }
    }
  }

  _updateRewards(dt) {
    const speed = GAME_CONSTANTS.baseScrollSpeed * this.stageConfig.speedScale;
    for (let i = this.rewards.length - 1; i >= 0; i--) {
      const r = this.rewards[i];
      r.z -= speed * dt;

      if (!r.collected && r.z <= 0.05 && r.z >= -0.06) {
        if (Math.abs(this.playerX - r.x) <= 0.34) {
          r.collected = true;
          const rw = r.reward;
          if (rw.type === 'coins') {
            this._awardCoins(rw.amount, r.x, 0.04);
          } else if (rw.type === 'weapon') {
            this.weaponId = rw.weaponId;
            const w = WEAPONS[rw.weaponId];
            this.sound.playWeaponSwap();
            this._spawnParticles(r.x, 0.04, '#00f5ff', 18);
            this._spawnFloatingText(r.x, 0.07, `${w.icon} ${w.shortName}!`, '#00f5ff', 1.3);
          } else if (rw.type === 'powerup') {
            this._grantPowerup(rw.powerupId);
          }
          this.onEvent('hudUpdate');
        }
      }

      if (r.z < -0.15 || r.collected) {
        this.rewards.splice(i, 1);
      }
    }
  }

  _damageEnemy(e, dmg, slowFactor = 1, explosive = false) {
    if (e.dead) return;
    e.hp -= dmg;
    e.flashTimer = 0.085;
    if (slowFactor < 1) {
      e.chillTimer = 2.6;
    }

    this.sound.playEnemyHit();

    if (Math.random() < 0.42 || e.hp <= 0) {
      this._spawnFloatingText(
        e.x + (Math.random() - 0.5) * 0.09,
        e.z + 0.02,
        `${Math.ceil(dmg)}`,
        slowFactor < 1 ? '#81ecec' : '#ffffff',
        e.typeId === 'brute' ? 1.0 : 0.85
      );
    }

    if (explosive) {
      this._spawnParticles(e.x, e.z, '#ff6348', 5);
    }

    if (e.hp <= 0) {
      e.dead = true;
      this.kills++;
      const def = ENEMIES[e.typeId];
      this._spawnParticles(e.x, e.z, def.bodyColor, e.typeId === 'brute' ? 18 : 9);
      this._awardCoins(e.coins, e.x, e.z, e.typeId === 'brute');
      if (e.typeId === 'brute') {
        this._addShake(0.16, 5);
        this.sound.playExplosion(false);
      }
    }
  }

  _updateEnemies(dt) {
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (e.dead) {
        this.enemies.splice(i, 1);
        continue;
      }

      e.age += dt;
      if (e.flashTimer > 0) e.flashTimer = Math.max(0, e.flashTimer - dt);
      if (e.chillTimer > 0) e.chillTimer = Math.max(0, e.chillTimer - dt);

      const speedMult = e.chillTimer > 0 ? 0.52 : 1.0;
      e.z -= e.speed * speedMult * dt;

      if (e.typeId === 'sprinter') {
        const def = ENEMIES.sprinter;
        e.x = Math.max(
          -0.82,
          Math.min(0.82, e.baseX + Math.sin(e.age * def.zigzagFreq + e.phase) * def.zigzagAmp)
        );
      } else if (e.z < 0.42) {
        // Zombies gently home toward the squad at close range
        const dx = this.playerX - e.x;
        e.x += Math.sign(dx) * Math.min(Math.abs(dx), 0.28 * speedMult * dt);
      }

      // Collision with player squad
      if (e.z <= 0.05 && e.z >= -0.05) {
        const squadWidth = 0.08 + Math.min(0.24, Math.sqrt(this.squadCount) * 0.035);
        if (Math.abs(e.x - this.playerX) <= e.radius + squadWidth) {
          e.dead = true;
          if (e.typeId === 'bomber') {
            this.sound.playExplosion(false);
            this._addShake(0.25, 8);
            this._spawnRing(e.x, e.z, ENEMIES.bomber.blastRadius, '#a3cb38');
            this._spawnParticles(e.x, e.z, '#eaff00', 18);
            this._spawnFloatingText(e.x, 0.05, 'TOXIC POP!', '#eaff00', 1.2);
          } else {
            this._spawnParticles(e.x, e.z, ENEMIES[e.typeId].bodyColor, 10);
          }
          this._damageSquad(e.damage, true);
          this.enemies.splice(i, 1);
          continue;
        }
      }

      if (e.z < -0.14) {
        this.enemies.splice(i, 1);
      }
    }
  }

  _triggerBoss() {
    this.bossTriggered = true;
    this.bossBannerTimer = 2.4;
    this.sound.playBossRoar();
    this._addShake(0.45, 10);

    const bDef = this.stageConfig.boss;
    this.boss = {
      name: bDef.name,
      title: bDef.title,
      style: bDef.style,
      hp: bDef.hp,
      maxHp: bDef.hp,
      coinReward: bDef.coinReward,
      primaryColor: bDef.primaryColor,
      secondaryColor: bDef.secondaryColor,
      accentColor: bDef.accentColor,
      x: 0,
      z: 1.05,
      targetZ: 0.50,
      radius: 0.25,
      age: 0,
      attackTimer: 2.0,
      attackInterval: bDef.attackInterval,
      attackCount: 0,
      flashTimer: 0,
      chillTimer: 0,
      slamAnim: 0,
      dead: false,
    };

    this.bossHelperTimer = 4.5;
    this.onEvent('bossIncoming', this.boss);
  }

  _damageBoss(dmg, slowFactor = 1, explosive = false) {
    if (!this.boss || this.boss.dead) return;
    this.boss.hp -= dmg;
    this.boss.flashTimer = 0.075;
    if (slowFactor < 1) {
      this.boss.chillTimer = 2.0;
    }

    if (Math.random() < 0.35) {
      this._spawnFloatingText(
        this.boss.x + (Math.random() - 0.5) * 0.28,
        this.boss.z + 0.03,
        `${Math.ceil(dmg)}`,
        slowFactor < 1 ? '#81ecec' : '#ffdd59',
        1.05
      );
    }

    if (explosive && Math.random() < 0.4) {
      this._spawnParticles(this.boss.x, this.boss.z, '#ff6348', 6);
    }

    if (this.boss.hp <= 0) {
      this.boss.hp = 0;
      this.boss.dead = true;
      this.progress = 1;
      this.telegraphs = [];
      this.bossHazards = [];
      this.enemies = [];
      this._addShake(0.65, 14);
      this.sound.playExplosion(true);
      this.sound.playVictory();

      for (let k = 0; k < 5; k++) {
        this._spawnParticles(
          this.boss.x + (Math.random() - 0.5) * 0.4,
          this.boss.z + (Math.random() - 0.5) * 0.1,
          k % 2 === 0 ? '#ffdd59' : this.boss.primaryColor,
          16
        );
      }
      this._awardCoins(this.boss.coinReward, this.boss.x, this.boss.z, true);
      this._spawnFloatingText(this.boss.x, this.boss.z, 'BOSS DEFEATED!', '#ffdd59', 1.55);
      this.victoryDelayTimer = 1.35;
      this.onEvent('hudUpdate');
    }
  }

  _updateBoss(dt) {
    if (!this.boss || this.boss.dead) return;

    const b = this.boss;
    b.age += dt;
    if (b.flashTimer > 0) b.flashTimer = Math.max(0, b.flashTimer - dt);
    if (b.chillTimer > 0) b.chillTimer = Math.max(0, b.chillTimer - dt);
    if (b.slamAnim > 0) b.slamAnim = Math.max(0, b.slamAnim - dt);

    const speedMult = b.chillTimer > 0 ? 0.62 : 1.0;

    // March down to fighting distance
    if (b.z > b.targetZ) {
      b.z = Math.max(b.targetZ, b.z - 0.22 * dt);
    } else {
      // Menacing lateral sway
      b.x = Math.sin(b.age * 1.15 * speedMult) * 0.42;
    }

    // Periodic helper gate or power-up drop during prolonged boss battles
    this.bossHelperTimer -= dt;
    if (this.bossHelperTimer <= 0) {
      this.bossHelperTimer = 6.2;
      const laneX = [-0.55, 0, 0.55][Math.floor(Math.random() * 3)];
      const pUp = ['overdrive', 'shield', 'drone', 'explosive'][Math.floor(Math.random() * 4)];
      this.gates.push({
        id: this.nextId++,
        rowId: this.nextId++,
        kind: Math.random() < 0.5 ? 'powerup' : 'math',
        op: 'add',
        value: 3,
        maxAdd: 12,
        powerupId: pUp,
        x: laneX,
        width: 0.56,
        z: 0.92,
        hitAccum: 0,
        hitsPerPoint: 20,
        flashTimer: 0,
        popScale: 1,
        triggered: false,
      });
    }

    // Telegraphed attacks once boss arrives
    if (b.z <= b.targetZ + 0.04) {
      b.attackTimer -= dt * speedMult;
      if (b.attackTimer <= 0) {
        b.attackTimer = b.attackInterval;
        b.attackCount++;
        this._startBossAttack(b);
      }
    }
  }

  _startBossAttack(boss) {
    const laneXs = [-0.63, 0, 0.63];
    if (boss.attackCount > 0 && boss.attackCount % 3 === 0) {
      // Summon flank minions
      this.sound.playBossRoar();
      boss.slamAnim = 0.45;
      const mix = this.stageConfig.enemyMix;
      for (let i = 0; i < 4; i++) {
        const lane = i < 2 ? -0.62 : 0.62;
        this._spawnEnemy(mix[i % mix.length], lane + (Math.random() - 0.5) * 0.2, boss.z + 0.04 + i * 0.03);
      }
    } else {
      // Telegraphed 1- or 2-lane shockwave slam (always leaving at least 1 safe lane)
      const safeLaneIdx = Math.floor(Math.random() * 3);
      const dangerLanes = [0, 1, 2].filter((idx) => idx !== safeLaneIdx);
      // On stages 1-2, mostly 1 danger lane for gentler onboarding
      const chosen =
        this.stageConfig.stageNumber <= 2 && Math.random() < 0.55
          ? [dangerLanes[Math.floor(Math.random() * dangerLanes.length)]]
          : dangerLanes;

      this.sound.playBossTelegraph();
      for (const idx of chosen) {
        this.telegraphs.push({
          id: this.nextId++,
          x: laneXs[idx],
          width: 0.56,
          timer: 1.25,
          maxTimer: 1.25,
          color: boss.secondaryColor,
        });
      }
    }
  }

  _updateBossHazards(dt) {
    // Update telegraphs -> launch shockwave hazard when timer expires
    for (let i = this.telegraphs.length - 1; i >= 0; i--) {
      const tg = this.telegraphs[i];
      tg.timer -= dt;
      if (tg.timer <= 0) {
        this.telegraphs.splice(i, 1);
        if (this.boss && !this.boss.dead) {
          this.boss.slamAnim = 0.35;
          this._addShake(0.24, 8);
          this.sound.playExplosion(false);
          this.bossHazards.push({
            id: this.nextId++,
            x: tg.x,
            width: tg.width * 0.85,
            z: this.boss.z,
            speed: 0.72 * this.stageConfig.speedScale,
            color: tg.color,
            hit: false,
          });
        }
      }
    }

    // Move shockwaves toward squad
    for (let i = this.bossHazards.length - 1; i >= 0; i--) {
      const h = this.bossHazards[i];
      h.z -= h.speed * dt;

      if (!h.hit && h.z <= 0.05 && h.z >= -0.05) {
        if (Math.abs(this.playerX - h.x) <= h.width * 0.5 + 0.08) {
          h.hit = true;
          this._addShake(0.32, 11);
          this._spawnParticles(h.x, 0.02, h.color, 18);
          const loss = Math.max(3, Math.min(12, Math.ceil(this.squadCount * 0.25)));
          this._damageSquad(loss, true);
        }
      }

      if (h.z < -0.14) {
        this.bossHazards.splice(i, 1);
      }
    }
  }

  _damageSquad(amount, canShieldBlock = true) {
    if (canShieldBlock && this.powerups.shield > 0 && this.powerups.shieldHits > 0) {
      this.powerups.shieldHits -= 1;
      this.shieldFlashTimer = 0.22;
      this.sound.playShieldBlock();
      this._spawnParticles(this.playerX, 0.03, '#00f5ff', 12);
      this._spawnFloatingText(this.playerX, 0.08, 'SHIELD BLOCK!', '#00f5ff', 1.1);
      if (this.powerups.shieldHits <= 0) {
        this.powerups.shield = 0;
      }
      this.onEvent('hudUpdate');
      return;
    }

    this.squadCount = Math.max(0, this.squadCount - amount);
    this.damageFlashTimer = 0.18;
    this._addShake(0.18, 6);
    this.sound.playSquadHurt();
    this._spawnParticles(this.playerX, 0.02, '#ff4757', 10);
    this._spawnFloatingText(this.playerX, 0.06, `-${amount}`, '#ff4757', 1.15);
    this.onEvent('hudUpdate');
  }

  _awardCoins(baseAmount, x, z, bigBurst = false) {
    const revMult = UPGRADES.revenue.valueAt(this.save.upgrades.revenue);
    const total = Math.max(1, Math.round(baseAmount * revMult));
    this.runCoins += total;
    this.sound.playCoin();
    this._spawnParticles(x, z, '#ffd32a', bigBurst ? 16 : 6);
    this._spawnFloatingText(x, z + 0.04, `+${total} 🪙`, '#ffd32a', bigBurst ? 1.25 : 0.95);
    this.onEvent('hudUpdate');
  }

  _bankRunCoins() {
    if (this.runCoins > 0) {
      this.save.coins += this.runCoins;
      SaveManager.save(this.save);
      this.onEvent('saveChanged');
    }
  }

  _finishVictory() {
    this.state = 'victory';
    this._bankRunCoins();
    if (this.stageConfig.stageNumber >= this.save.highestStage) {
      this.save.highestStage = this.stageConfig.stageNumber + 1;
    }
    this.save.selectedStage = this.stageConfig.stageNumber + 1;
    SaveManager.save(this.save);
    this.onEvent('saveChanged');
    this.onEvent('stateChanged', 'victory');
  }

  _addShake(duration, intensity) {
    this.shakeTime = Math.max(this.shakeTime, duration);
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
  }

  _spawnParticles(x, z, color, count = 8) {
    const proj = project(x, z);
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * 190 * proj.scale;
      this.particles.push({
        sx: proj.sx,
        sy: proj.sy - 12 * proj.scale,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 65 * proj.scale,
        size: (3 + Math.random() * 5) * Math.max(0.45, proj.scale),
        color,
        life: 0.35 + Math.random() * 0.3,
        maxLife: 0.65,
      });
    }
  }

  _spawnRing(x, z, radius, color) {
    const proj = project(x, z);
    this.rings.push({
      sx: proj.sx,
      sy: proj.sy - 10 * proj.scale,
      maxRadius: radius * proj.halfWidth * 1.45,
      color,
      life: 0.28,
      maxLife: 0.28,
    });
  }

  _spawnFloatingText(x, z, text, color = '#ffffff', scale = 1.0) {
    if (this.floatingTexts.length > 38) {
      this.floatingTexts.shift();
    }
    const proj = project(x, z);
    this.floatingTexts.push({
      sx: proj.sx,
      sy: proj.sy - 26 * proj.scale,
      text,
      color,
      scale,
      life: 0.78,
      maxLife: 0.78,
    });
  }

  _updateEffects(dt) {
    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
      if (this.shakeTime === 0) this.shakeIntensity = 0;
    }

    for (let i = this.beams.length - 1; i >= 0; i--) {
      this.beams[i].life -= dt;
      if (this.beams[i].life <= 0) this.beams.splice(i, 1);
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      p.sx += p.vx * dt;
      p.sy += p.vy * dt;
      p.vy += 320 * dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    for (let i = this.rings.length - 1; i >= 0; i--) {
      this.rings[i].life -= dt;
      if (this.rings[i].life <= 0) this.rings.splice(i, 1);
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const f = this.floatingTexts[i];
      f.life -= dt;
      f.sy -= 54 * dt;
      if (f.life <= 0) this.floatingTexts.splice(i, 1);
    }
  }
}
