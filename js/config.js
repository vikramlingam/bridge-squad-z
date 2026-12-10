// Core balancing constants, weapons, power-ups, enemies, and upgrade curves

export const CANVAS_WIDTH = 540;
export const CANVAS_HEIGHT = 960;

// 2.5D trapezoid perspective constants
export const PERSPECTIVE = {
  horizonY: 255,       // Horizon line on canvas
  playerY: 825,        // Squad baseline Y
  nearHalfWidth: 245,  // Half width of bridge at z = 0 (player plane)
  farHalfWidth: 52,    // Half width of bridge at z = 1 (horizon)
  depthK: 3.1,         // Perspective foreshortening curve
};

export const GAME_CONSTANTS = {
  fixedDt: 1 / 60,
  maxVisibleSoldiers: 50,
  maxSquadSize: 999,
  maxVisualStreams: 7,
  playerMinX: -0.78,
  playerMaxX: 0.78,
  keyboardSpeed: 1.55,       // Normalized bridge units per second
  baseScrollSpeed: 0.24,     // Base z-units per second for approaching objects
  bossTriggerProgress: 0.90, // 90% triggers boss
  saveKey: 'bridgeSquadZ_save_v1',
};

// 6 Weapons acquired via Cyan Weapon Gates or Supply Crates
export const WEAPONS = {
  rifle: {
    id: 'rifle',
    name: 'Tactical Rifle',
    shortName: 'RIFLE',
    icon: '🔫',
    color: '#ff4757',
    glow: '#ff6b81',
    fireRate: 5.2,        // Shots per second (base)
    damage: 14,
    projectileSpeed: 2.35,
    pellets: 1,
    spread: 0.02,
    splashRadius: 0,
    pierce: false,
    slowFactor: 1,
    dpsFactor: 1.0,
    description: 'Crisp red tracer rounds',
  },
  smg: {
    id: 'smg',
    name: 'Dual SMG',
    shortName: 'DUAL SMG',
    icon: '⚡',
    color: '#ffa502',
    glow: '#ffdd59',
    fireRate: 9.8,
    damage: 10,
    projectileSpeed: 2.55,
    pellets: 2,
    spread: 0.055,
    splashRadius: 0,
    pierce: false,
    slowFactor: 1,
    dpsFactor: 1.38,
    description: 'High-cadence twin bullet streams',
  },
  shotgun: {
    id: 'shotgun',
    name: 'Spread Shotgun',
    shortName: 'SHOTGUN',
    icon: '💥',
    color: '#ff6348',
    glow: '#ffa502',
    fireRate: 2.7,
    damage: 13.5,
    projectileSpeed: 2.15,
    pellets: 5,
    spread: 0.24,
    splashRadius: 0,
    pierce: false,
    slowFactor: 1,
    dpsFactor: 1.52,
    description: 'Wide 5-pellet cone shreds hordes',
  },
  plasma: {
    id: 'plasma',
    name: 'Plasma Cannon',
    shortName: 'PLASMA',
    icon: '🔮',
    color: '#1e90ff',
    glow: '#70a1ff',
    fireRate: 3.1,
    damage: 34,
    projectileSpeed: 1.75,
    pellets: 1,
    spread: 0.015,
    splashRadius: 0.24,
    pierce: false,
    slowFactor: 1,
    dpsFactor: 1.65,
    description: 'Glowing energy orbs with AoE splash',
  },
  frost: {
    id: 'frost',
    name: 'Frost Blaster',
    shortName: 'FROST',
    icon: '❄️',
    color: '#00d2d3',
    glow: '#81ecec',
    fireRate: 4.8,
    damage: 19,
    projectileSpeed: 2.2,
    pellets: 2,
    spread: 0.05,
    splashRadius: 0.12,
    pierce: false,
    slowFactor: 0.52,
    dpsFactor: 1.48,
    description: 'Cyan bolts that chill and slow enemies',
  },
  laser: {
    id: 'laser',
    name: 'Rail Laser',
    shortName: 'RAIL LASER',
    icon: '⚡',
    color: '#e056fd',
    glow: '#ff9ff3',
    fireRate: 3.4,
    damage: 30,
    projectileSpeed: 3.6,
    pellets: 1,
    spread: 0,
    splashRadius: 0,
    pierce: true,
    slowFactor: 1,
    dpsFactor: 1.85,
    description: 'Piercing neon beams cut through columns',
  },
};

export const WEAPON_LIST = ['rifle', 'smg', 'shotgun', 'plasma', 'frost', 'laser'];

// 4 Temporary Power-Ups (8 to 10s duration)
export const POWERUPS = {
  overdrive: {
    id: 'overdrive',
    name: 'Overdrive Frenzy',
    shortName: 'OVERDRIVE',
    icon: '🔥',
    color: '#ffb703',
    glow: '#ffe066',
    duration: 9.0,
    description: '2x Fire Rate + Golden Flashes',
  },
  shield: {
    id: 'shield',
    name: 'Energy Shield',
    shortName: 'SHIELD',
    icon: '🛡️',
    color: '#00b4d8',
    glow: '#90e0ef',
    duration: 10.0,
    maxHits: 6,
    description: 'Absorbs incoming enemy & barricade hits',
  },
  drone: {
    id: 'drone',
    name: 'Combat Drone',
    shortName: 'DRONE',
    icon: '🛸',
    color: '#2ed573',
    glow: '#7bed9f',
    duration: 10.0,
    fireRate: 7.0,
    damage: 24,
    description: 'Floating auto-targeting turret',
  },
  explosive: {
    id: 'explosive',
    name: 'Explosive Rounds',
    shortName: 'EXPLOSIVE',
    icon: '💣',
    color: '#ff4757',
    glow: '#ff7f50',
    duration: 8.5,
    splashRadius: 0.22,
    splashDamageRatio: 0.65,
    description: 'Bullets trigger AoE blasts on impact',
  },
};

export const POWERUP_LIST = ['overdrive', 'shield', 'drone', 'explosive'];

// 4 Zombie Types
export const ENEMIES = {
  shambler: {
    id: 'shambler',
    name: 'Shambler',
    hp: 38,
    speed: 0.22,
    radius: 0.085,
    damage: 1,
    coins: 4,
    bodyColor: '#38d354',
    headColor: '#66f07e',
    accentColor: '#1f7a32',
    scale: 1.0,
  },
  sprinter: {
    id: 'sprinter',
    name: 'Sprinter',
    hp: 26,
    speed: 0.34,
    radius: 0.075,
    damage: 1,
    coins: 6,
    bodyColor: '#ff7f24',
    headColor: '#ffb142',
    accentColor: '#c0392b',
    zigzagAmp: 0.24,
    zigzagFreq: 5.2,
    scale: 0.92,
  },
  brute: {
    id: 'brute',
    name: 'Armored Brute',
    hp: 155,
    speed: 0.165,
    radius: 0.135,
    damage: 3,
    coins: 22,
    bodyColor: '#8e44ad',
    headColor: '#bb8fce',
    accentColor: '#34495e',
    scale: 1.42,
  },
  bomber: {
    id: 'bomber',
    name: 'Toxic Bomber',
    hp: 62,
    speed: 0.245,
    radius: 0.105,
    damage: 4,
    blastRadius: 0.28,
    coins: 12,
    bodyColor: '#a3cb38',
    headColor: '#eaff00',
    accentColor: '#009432',
    scale: 1.12,
  },
};

// 4 Meta-Progression Upgrades
export const UPGRADES = {
  fireRate: {
    id: 'fireRate',
    name: 'Fire Rate',
    icon: '⚡',
    color: '#ff9f43',
    baseCost: 45,
    costGrowth: 1.48,
    maxLevel: 25,
    valueAt: (lvl) => 1 + (lvl - 1) * 0.10,
    formatValue: (lvl) => `+${Math.round((lvl - 1) * 10)}%`,
  },
  damage: {
    id: 'damage',
    name: 'Damage',
    icon: '🎯',
    color: '#ff4757',
    baseCost: 50,
    costGrowth: 1.50,
    maxLevel: 25,
    valueAt: (lvl) => 1 + (lvl - 1) * 0.15,
    formatValue: (lvl) => `+${Math.round((lvl - 1) * 15)}%`,
  },
  revenue: {
    id: 'revenue',
    name: 'Revenue',
    icon: '🪙',
    color: '#feca57',
    baseCost: 60,
    costGrowth: 1.55,
    maxLevel: 20,
    valueAt: (lvl) => 1 + (lvl - 1) * 0.20,
    formatValue: (lvl) => `x${(1 + (lvl - 1) * 0.20).toFixed(1)}`,
  },
  startSquad: {
    id: 'startSquad',
    name: 'Start Squad',
    icon: '👮',
    color: '#2e86de',
    baseCost: 75,
    costGrowth: 1.62,
    maxLevel: 20,
    valueAt: (lvl) => 2 + lvl, // Starts at 3 soldiers at lvl 1
    formatValue: (lvl) => `${2 + lvl} Units`,
  },
};

export function getUpgradeCost(upgradeId, currentLevel) {
  const cfg = UPGRADES[upgradeId];
  return Math.floor(cfg.baseCost * Math.pow(cfg.costGrowth, currentLevel - 1));
}
