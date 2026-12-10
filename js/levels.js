// 12 visually distinct stages + infinite scaling after Stage 12 + rich tactical timelines

export const STAGES = [
  {
    id: 1,
    name: 'Golden Bay Bridge',
    subtitle: 'Coastal Suspension Span',
    duration: 42,
    hpScale: 1.0,
    speedScale: 1.0,
    coinScale: 1.0,
    palette: {
      skyTop: '#0e76d8',
      skyMid: '#4bb8f8',
      skyBottom: '#c5f0ff',
      fogColor: 'rgba(197, 240, 255, 0.55)',
      sunColor: '#fff9d6',
      sunGlow: 'rgba(255, 243, 176, 0.55)',
      waterTop: '#007ea7',
      waterBottom: '#00c2cb',
      waterShimmer: 'rgba(255, 255, 255, 0.42)',
      deckColor: '#3d4752',
      deckStripe: '#facc15',
      curbColor: '#cbd5e1',
      railColor: '#dc2626',
      railHighlight: '#f87171',
      towerColor: '#b91c1c',
      accentTheme: 'suspension',
      particleType: 'none',
      horizonColor: '#2563eb',
    },
    boss: {
      name: 'Giant Bat Brute',
      title: 'BRIDGE CRUSHER',
      style: 'batBrute',
      hp: 1350,
      coinReward: 170,
      primaryColor: '#6366f1',
      secondaryColor: '#f43f5e',
      accentColor: '#f59e0b',
      attackInterval: 3.6,
    },
    weaponsPool: ['smg', 'shotgun', 'minigun'],
    enemyMix: ['shambler', 'shambler', 'sprinter'],
  },
  {
    id: 2,
    name: 'Sunset Canyon Overpass',
    subtitle: 'Golden Highway Gorge',
    duration: 44,
    hpScale: 1.32,
    speedScale: 1.03,
    coinScale: 1.25,
    palette: {
      skyTop: '#6d28d9',
      skyMid: '#ec4899',
      skyBottom: '#fdba74',
      fogColor: 'rgba(253, 186, 116, 0.48)',
      sunColor: '#fef08a',
      sunGlow: 'rgba(251, 146, 60, 0.62)',
      waterTop: '#9a3412',
      waterBottom: '#ea580c',
      waterShimmer: 'rgba(254, 240, 138, 0.34)',
      deckColor: '#443c42',
      deckStripe: '#fde047',
      curbColor: '#e2b49a',
      railColor: '#d97706',
      railHighlight: '#fde68a',
      towerColor: '#b45309',
      accentTheme: 'lamps',
      particleType: 'dust',
      horizonColor: '#9f1239',
    },
    boss: {
      name: 'Canyon Crusher',
      title: 'DUST TITAN',
      style: 'batBrute',
      hp: 1950,
      coinReward: 220,
      primaryColor: '#c2410c',
      secondaryColor: '#facc15',
      accentColor: '#ef4444',
      attackInterval: 3.45,
    },
    weaponsPool: ['smg', 'shotgun', 'minigun', 'tesla'],
    enemyMix: ['shambler', 'sprinter', 'crawler', 'rioter'],
  },
  {
    id: 3,
    name: 'Neon Harbor Causeway',
    subtitle: 'Twilight Metro Bay',
    duration: 45,
    hpScale: 1.7,
    speedScale: 1.05,
    coinScale: 1.55,
    palette: {
      skyTop: '#1e1b4b',
      skyMid: '#4c1d95',
      skyBottom: '#f43f5e',
      fogColor: 'rgba(139, 92, 246, 0.42)',
      sunColor: '#38bdf8',
      sunGlow: 'rgba(56, 189, 248, 0.5)',
      waterTop: '#0f172a',
      waterBottom: '#1e3a8a',
      waterShimmer: 'rgba(34, 211, 238, 0.42)',
      deckColor: '#1e293b',
      deckStripe: '#22d3ee',
      curbColor: '#475569',
      railColor: '#06b6d4',
      railHighlight: '#a5f3fc',
      towerColor: '#312e81',
      accentTheme: 'neonPylons',
      particleType: 'sparks',
      horizonColor: '#0f172a',
    },
    boss: {
      name: 'Riot Juggernaut',
      title: 'HARBOR ENFORCER',
      style: 'juggernaut',
      hp: 2650,
      coinReward: 280,
      primaryColor: '#2563eb',
      secondaryColor: '#22d3ee',
      accentColor: '#f43f5e',
      attackInterval: 3.35,
    },
    weaponsPool: ['shotgun', 'tesla', 'plasma', 'frost'],
    enemyMix: ['shambler', 'sprinter', 'rioter', 'bomber'],
  },
  {
    id: 4,
    name: 'Industrial Dam Crossing',
    subtitle: 'High-Voltage Spillway',
    duration: 46,
    hpScale: 2.15,
    speedScale: 1.07,
    coinScale: 1.9,
    palette: {
      skyTop: '#b45309',
      skyMid: '#f59e0b',
      skyBottom: '#fef3c7',
      fogColor: 'rgba(254, 243, 199, 0.45)',
      sunColor: '#fffbeb',
      sunGlow: 'rgba(251, 191, 36, 0.5)',
      waterTop: '#0369a1',
      waterBottom: '#38bdf8',
      waterShimmer: 'rgba(255, 255, 255, 0.52)',
      deckColor: '#475569',
      deckStripe: '#facc15',
      curbColor: '#facc15',
      railColor: '#1e293b',
      railHighlight: '#facc15',
      towerColor: '#334155',
      accentTheme: 'hazard',
      particleType: 'mist',
      horizonColor: '#64748b',
    },
    boss: {
      name: 'Toxic Goliath',
      title: 'SLUDGE COLOSSUS',
      style: 'toxicGoliath',
      hp: 3450,
      coinReward: 350,
      primaryColor: '#16a34a',
      secondaryColor: '#bef264',
      accentColor: '#f59e0b',
      attackInterval: 3.25,
    },
    weaponsPool: ['minigun', 'plasma', 'frost', 'grenade'],
    enemyMix: ['rioter', 'brute', 'bomber', 'sprinter'],
  },
  {
    id: 5,
    name: 'Glacier Viaduct',
    subtitle: 'Frozen Alpine Span',
    duration: 47,
    hpScale: 2.72,
    speedScale: 1.09,
    coinScale: 2.3,
    palette: {
      skyTop: '#0284c7',
      skyMid: '#7dd3fc',
      skyBottom: '#f0f9ff',
      fogColor: 'rgba(240, 249, 255, 0.58)',
      sunColor: '#ffffff',
      sunGlow: 'rgba(186, 230, 253, 0.72)',
      waterTop: '#0ea5e9',
      waterBottom: '#bae6fd',
      waterShimmer: 'rgba(255, 255, 255, 0.7)',
      deckColor: '#475569',
      deckStripe: '#67e8f9',
      curbColor: '#e0f2fe',
      railColor: '#38bdf8',
      railHighlight: '#ffffff',
      towerColor: '#0ea5e9',
      accentTheme: 'frostArches',
      particleType: 'snow',
      horizonColor: '#94a3b8',
    },
    boss: {
      name: 'Frost Juggernaut',
      title: 'GLACIER WARDEN',
      style: 'juggernaut',
      hp: 4400,
      coinReward: 430,
      primaryColor: '#0284c7',
      secondaryColor: '#e0f2fe',
      accentColor: '#818cf8',
      attackInterval: 3.15,
    },
    weaponsPool: ['frost', 'tesla', 'sniper', 'plasma'],
    enemyMix: ['crawler', 'rioter', 'brute', 'bomber'],
  },
  {
    id: 6,
    name: 'Volcanic Causeway',
    subtitle: 'Molten Basalt Span',
    duration: 48,
    hpScale: 3.4,
    speedScale: 1.11,
    coinScale: 2.75,
    palette: {
      skyTop: '#3b0764',
      skyMid: '#b91c1c',
      skyBottom: '#fb923c',
      fogColor: 'rgba(251, 146, 60, 0.42)',
      sunColor: '#fde047',
      sunGlow: 'rgba(234, 88, 12, 0.65)',
      waterTop: '#dc2626',
      waterBottom: '#f97316',
      waterShimmer: 'rgba(254, 240, 138, 0.7)',
      deckColor: '#27272a',
      deckStripe: '#f97316',
      curbColor: '#ef4444',
      railColor: '#18181b',
      railHighlight: '#fb923c',
      towerColor: '#27272a',
      accentTheme: 'volcanic',
      particleType: 'embers',
      horizonColor: '#450a0a',
    },
    boss: {
      name: 'Magma Goliath',
      title: 'CALDERA BEAST',
      style: 'toxicGoliath',
      hp: 5500,
      coinReward: 530,
      primaryColor: '#dc2626',
      secondaryColor: '#facc15',
      accentColor: '#fb923c',
      attackInterval: 3.05,
    },
    weaponsPool: ['grenade', 'frost', 'plasma', 'laser'],
    enemyMix: ['brute', 'bomber', 'sprinter', 'rioter'],
  },
  {
    id: 7,
    name: 'Emerald Jungle Skyway',
    subtitle: 'Sunlit Canopy Viaduct',
    duration: 48,
    hpScale: 4.2,
    speedScale: 1.13,
    coinScale: 3.3,
    palette: {
      skyTop: '#0284c7',
      skyMid: '#22c55e',
      skyBottom: '#fef08a',
      fogColor: 'rgba(217, 249, 157, 0.42)',
      sunColor: '#fef9c3',
      sunGlow: 'rgba(250, 204, 21, 0.5)',
      waterTop: '#15803d',
      waterBottom: '#4ade80',
      waterShimmer: 'rgba(236, 252, 203, 0.42)',
      deckColor: '#57534e',
      deckStripe: '#facc15',
      curbColor: '#a3e635',
      railColor: '#a16207',
      railHighlight: '#fde047',
      towerColor: '#16a34a',
      accentTheme: 'jungleArches',
      particleType: 'leaves',
      horizonColor: '#166534',
    },
    boss: {
      name: 'Venom Titan',
      title: 'CANOPY OVERLORD',
      style: 'toxicGoliath',
      hp: 6900,
      coinReward: 650,
      primaryColor: '#10b981',
      secondaryColor: '#facc15',
      accentColor: '#f43f5e',
      attackInterval: 2.95,
    },
    weaponsPool: ['tesla', 'grenade', 'sniper', 'minigun'],
    enemyMix: ['crawler', 'bomber', 'brute', 'sprinter'],
  },
  {
    id: 8,
    name: 'Cyber Metro Overpass',
    subtitle: 'Synthwave Skyline Express',
    duration: 49,
    hpScale: 5.15,
    speedScale: 1.15,
    coinScale: 3.9,
    palette: {
      skyTop: '#171246',
      skyMid: '#a855f7',
      skyBottom: '#f472b6',
      fogColor: 'rgba(192, 132, 252, 0.4)',
      sunColor: '#fde047',
      sunGlow: 'rgba(244, 114, 182, 0.68)',
      waterTop: '#1e1b4b',
      waterBottom: '#312e81',
      waterShimmer: 'rgba(232, 121, 249, 0.55)',
      deckColor: '#1e293b',
      deckStripe: '#e879f9',
      curbColor: '#22d3ee',
      railColor: '#d946ef',
      railHighlight: '#22d3ee',
      towerColor: '#4c1d95',
      accentTheme: 'cyber',
      particleType: 'neon',
      horizonColor: '#1e1b4b',
    },
    boss: {
      name: 'Cyber Mech',
      title: 'OMEGA DREADNOUGHT',
      style: 'cyberMech',
      hp: 8600,
      coinReward: 800,
      primaryColor: '#d946ef',
      secondaryColor: '#22d3ee',
      accentColor: '#facc15',
      attackInterval: 2.85,
    },
    weaponsPool: ['laser', 'sniper', 'tesla', 'plasma'],
    enemyMix: ['rioter', 'brute', 'bomber', 'crawler'],
  },
  {
    id: 9,
    name: 'Desert Solar Causeway',
    subtitle: 'Mirage Array Highway',
    duration: 49,
    hpScale: 6.25,
    speedScale: 1.16,
    coinScale: 4.6,
    palette: {
      skyTop: '#0369a1',
      skyMid: '#38bdf8',
      skyBottom: '#fde68a',
      fogColor: 'rgba(254, 243, 199, 0.5)',
      sunColor: '#fffbeb',
      sunGlow: 'rgba(251, 191, 36, 0.6)',
      waterTop: '#d97706',
      waterBottom: '#fbbf24',
      waterShimmer: 'rgba(255, 251, 235, 0.48)',
      deckColor: '#3f3f46',
      deckStripe: '#38bdf8',
      curbColor: '#fbbf24',
      railColor: '#0284c7',
      railHighlight: '#7dd3fc',
      towerColor: '#0369a1',
      accentTheme: 'solar',
      particleType: 'dust',
      horizonColor: '#b45309',
    },
    boss: {
      name: 'Solar Colossus',
      title: 'HELIO SENTINEL',
      style: 'cyberMech',
      hp: 10600,
      coinReward: 980,
      primaryColor: '#f59e0b',
      secondaryColor: '#38bdf8',
      accentColor: '#fef08a',
      attackInterval: 2.75,
    },
    weaponsPool: ['sniper', 'laser', 'grenade', 'minigun'],
    enemyMix: ['sprinter', 'rioter', 'brute', 'bomber'],
  },
  {
    id: 10,
    name: 'Sakura Skybridge',
    subtitle: 'Crimson Blossom Span',
    duration: 50,
    hpScale: 7.55,
    speedScale: 1.17,
    coinScale: 5.4,
    palette: {
      skyTop: '#312e81',
      skyMid: '#ec4899',
      skyBottom: '#fbcfe8',
      fogColor: 'rgba(251, 207, 232, 0.48)',
      sunColor: '#fff1f2',
      sunGlow: 'rgba(244, 114, 182, 0.55)',
      waterTop: '#334155',
      waterBottom: '#64748b',
      waterShimmer: 'rgba(251, 207, 232, 0.5)',
      deckColor: '#334155',
      deckStripe: '#f472b6',
      curbColor: '#f8fafc',
      railColor: '#e11d48',
      railHighlight: '#fda4af',
      towerColor: '#be123c',
      accentTheme: 'sakura',
      particleType: 'petals',
      horizonColor: '#4c1d95',
    },
    boss: {
      name: 'Ronin Mecha',
      title: 'BLADE SHOGUN',
      style: 'juggernaut',
      hp: 12900,
      coinReward: 1180,
      primaryColor: '#e11d48',
      secondaryColor: '#f8fafc',
      accentColor: '#facc15',
      attackInterval: 2.68,
    },
    weaponsPool: ['sniper', 'tesla', 'laser', 'frost'],
    enemyMix: ['crawler', 'rioter', 'sprinter', 'brute'],
  },
  {
    id: 11,
    name: 'Abyssal Reef Tunnel',
    subtitle: 'Bioluminescent Sea Arch',
    duration: 50,
    hpScale: 9.1,
    speedScale: 1.18,
    coinScale: 6.3,
    palette: {
      skyTop: '#042f2e',
      skyMid: '#0f766e',
      skyBottom: '#2dd4bf',
      fogColor: 'rgba(45, 212, 191, 0.36)',
      sunColor: '#99f6e4',
      sunGlow: 'rgba(45, 212, 191, 0.55)',
      waterTop: '#042f2e',
      waterBottom: '#115e59',
      waterShimmer: 'rgba(94, 234, 212, 0.45)',
      deckColor: '#1e293b',
      deckStripe: '#2dd4bf',
      curbColor: '#0d9488',
      railColor: '#14b8a6',
      railHighlight: '#99f6e4',
      towerColor: '#0f766e',
      accentTheme: 'abyssal',
      particleType: 'bubbles',
      horizonColor: '#134e4a',
    },
    boss: {
      name: 'Kraken Dreadnought',
      title: 'DEEP SEA TITAN',
      style: 'toxicGoliath',
      hp: 15800,
      coinReward: 1420,
      primaryColor: '#0d9488',
      secondaryColor: '#22d3ee',
      accentColor: '#f43f5e',
      attackInterval: 2.6,
    },
    weaponsPool: ['tesla', 'plasma', 'frost', 'laser'],
    enemyMix: ['crawler', 'bomber', 'rioter', 'brute'],
  },
  {
    id: 12,
    name: 'Orbital Starway',
    subtitle: 'Low-Orbit Causeway',
    duration: 50,
    hpScale: 11.0,
    speedScale: 1.2,
    coinScale: 7.4,
    palette: {
      skyTop: '#020617',
      skyMid: '#0f172a',
      skyBottom: '#1d4ed8',
      fogColor: 'rgba(56, 189, 248, 0.34)',
      sunColor: '#e0f2fe',
      sunGlow: 'rgba(56, 189, 248, 0.65)',
      waterTop: '#020617',
      waterBottom: '#1e3a8a',
      waterShimmer: 'rgba(147, 197, 253, 0.52)',
      deckColor: '#1e293b',
      deckStripe: '#38bdf8',
      curbColor: '#e2e8f0',
      railColor: '#38bdf8',
      railHighlight: '#facc15',
      towerColor: '#cbd5e1',
      accentTheme: 'orbital',
      particleType: 'stars',
      horizonColor: '#1e40af',
    },
    boss: {
      name: 'Apex Sovereign',
      title: 'ORBITAL OVERLORD',
      style: 'cyberMech',
      hp: 19500,
      coinReward: 1800,
      primaryColor: '#f8fafc',
      secondaryColor: '#38bdf8',
      accentColor: '#facc15',
      attackInterval: 2.5,
    },
    weaponsPool: ['laser', 'sniper', 'grenade', 'tesla', 'minigun'],
    enemyMix: ['rioter', 'brute', 'bomber', 'crawler', 'sprinter'],
  },
];

// Infinite scaling after Stage 12 by cycling all 12 themes with scaled stats
export function getStageConfig(stageNumber) {
  const num = Math.max(1, Math.floor(stageNumber));
  const baseIdx = (num - 1) % STAGES.length;
  const cycle = Math.floor((num - 1) / STAGES.length);
  const base = STAGES[baseIdx];

  if (cycle === 0) {
    return {
      ...base,
      stageNumber: num,
      cycle: 0,
      displayTitle: `Stage ${num}: ${base.name}`,
    };
  }

  const hpMult = Math.pow(1.62, cycle);
  const speedMult = Math.min(1.38, 1 + cycle * 0.05);
  const coinMult = Math.pow(1.48, cycle);

  return {
    ...base,
    stageNumber: num,
    cycle,
    displayTitle: `Stage ${num}: ${base.name} +${cycle}`,
    duration: 50,
    hpScale: base.hpScale * hpMult,
    speedScale: base.speedScale * speedMult,
    coinScale: base.coinScale * coinMult,
    boss: {
      ...base.boss,
      name: `${base.boss.name} MK-${cycle + 1}`,
      hp: Math.round(base.boss.hp * hpMult),
      coinReward: Math.round(base.boss.coinReward * coinMult),
      attackInterval: Math.max(2.15, base.boss.attackInterval - cycle * 0.12),
    },
  };
}

// Deterministic pseudo-random helper so each stage feels handcrafted & replayable
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Generates a richly paced, calmer timeline with moving gates, coin lanes, mystery gates, convoys & waves
export function buildStageTimeline(stageCfg) {
  const rng = mulberry32(stageCfg.stageNumber * 7919 + 2026);
  const events = [];
  const endTime = stageCfg.duration * 0.88;
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];
  const powerupPool = ['overdrive', 'shield', 'drone', 'explosive', 'magnet'];

  // Opening friendly 2-lane math gate
  events.push({
    time: 1.2,
    type: 'gateRow',
    layout: 'split2',
    gates: [
      { kind: 'math', op: 'add', value: -3, maxAdd: 12 },
      { kind: 'math', op: 'add', value: 3, maxAdd: 10 },
    ],
  });

  // Early skirmish wave
  events.push({
    time: 4.4,
    type: 'wave',
    count: 6,
    enemyTypes: ['shambler', stageCfg.enemyMix[0] || 'shambler'],
    formation: 'cluster',
  });

  let t = 7.6;
  let beat = 0;

  while (t < endTime) {
    const progress = t / stageCfg.duration;
    const mod = beat % 8;

    if (mod === 0) {
      // Weapon Gate + Math Gate split choice OR Mystery Gate
      const weaponId = pick(stageCfg.weaponsPool);
      if (rng() < 0.65) {
        events.push({
          time: t,
          type: 'gateRow',
          layout: 'split2',
          gates: [
            { kind: 'weapon', weaponId },
            { kind: 'math', op: 'add', value: -5 - Math.floor(progress * 6), maxAdd: 14 },
          ],
        });
      } else {
        events.push({
          time: t,
          type: 'gateRow',
          layout: 'split2',
          gates: [
            { kind: 'mystery', weaponId, powerupId: pick(powerupPool) },
            { kind: 'weapon', weaponId: pick(stageCfg.weaponsPool) },
          ],
        });
      }
      t += 4.3;
    } else if (mod === 1) {
      // Zombie horde wave
      const count = Math.round(7 + progress * 9 + Math.min(7, stageCfg.stageNumber * 0.6));
      events.push({
        time: t,
        type: 'wave',
        count,
        enemyTypes: stageCfg.enemyMix,
        formation: rng() < 0.5 ? 'swarm' : 'columns',
      });
      t += 4.7;
    } else if (mod === 2) {
      // 3-Lane Destructible Barricades with visible rewards behind each lane
      const pUp = pick(powerupPool);
      const wId = pick(stageCfg.weaponsPool);
      const rewards = [
        { type: 'coins', amount: Math.round(45 * stageCfg.coinScale) },
        { type: 'powerup', powerupId: pUp },
        { type: 'weapon', weaponId: wId },
      ];
      for (let i = rewards.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [rewards[i], rewards[j]] = [rewards[j], rewards[i]];
      }
      const baseHp = Math.round((130 + progress * 165) * stageCfg.hpScale);
      events.push({
        time: t,
        type: 'barricades',
        lanes: [
          { hp: Math.round(baseHp * 0.85), reward: rewards[0] },
          { hp: Math.round(baseHp * 1.15), reward: rewards[1] },
          { hp: Math.round(baseHp * 0.95), reward: rewards[2] },
        ],
      });
      t += 5.4;
    } else if (mod === 3) {
      // Bonus Coin Slalom Lane + Moving Shootable Gate!
      events.push({
        time: t,
        type: 'coinLine',
        count: 6,
        coinValue: Math.round(8 * stageCfg.coinScale),
        amplitude: 0.45,
        direction: rng() < 0.5 ? 1 : -1,
      });
      events.push({
        time: t + 1.5,
        type: 'gateRow',
        layout: 'single',
        gates: [
          {
            kind: 'math',
            op: 'add',
            value: -6 - Math.floor(progress * 6),
            maxAdd: 18,
            moving: true,
            moveAmp: 0.34,
            moveFreq: 1.45,
          },
        ],
      });
      t += 4.5;
    } else if (mod === 4) {
      // Gold Multiplier / Power-Up Gate OR 3-lane Math Gauntlet
      if (rng() < 0.52) {
        const isPowerGate = rng() < 0.48;
        const pUp = pick(powerupPool);
        events.push({
          time: t,
          type: 'gateRow',
          layout: 'split2',
          gates: [
            isPowerGate
              ? { kind: 'powerup', powerupId: pUp }
              : { kind: 'gold', op: 'mul', value: 2 },
            { kind: 'math', op: 'add', value: -7 - Math.floor(progress * 7), maxAdd: 18 },
          ],
        });
      } else {
        events.push({
          time: t,
          type: 'gateRow',
          layout: 'gauntlet3',
          gates: [
            { kind: 'math', op: 'add', value: -9, maxAdd: 12 },
            { kind: 'math', op: 'add', value: -4, maxAdd: 16 },
            { kind: 'math', op: 'add', value: -11, maxAdd: 20 },
          ],
        });
      }
      t += 4.3;
    } else if (mod === 5) {
      // Mixed elite wave (V-shape or pincer formation)
      const count = Math.round(8 + progress * 10 + Math.min(8, stageCfg.stageNumber * 0.65));
      events.push({
        time: t,
        type: 'wave',
        count,
        enemyTypes: stageCfg.enemyMix,
        formation: 'vshape',
      });
      t += 4.8;
    } else if (mod === 6) {
      // Armored Supply Convoy Crate flanked by enemies
      const laneIdx = Math.floor(rng() * 3);
      const laneX = [-0.6, 0, 0.6][laneIdx];
      events.push({
        time: t,
        type: 'supplyCrate',
        x: laneX,
        hp: Math.round((115 + progress * 150) * stageCfg.hpScale),
        reward:
          rng() < 0.55
            ? { type: 'weapon', weaponId: pick(stageCfg.weaponsPool) }
            : { type: 'powerup', powerupId: pick(powerupPool) },
      });
      events.push({
        time: t + 0.6,
        type: 'wave',
        count: 5,
        enemyTypes: stageCfg.enemyMix,
        formation: 'cluster',
      });
      t += 4.6;
    } else {
      // Dual Gold/Mystery + Math Gate choice
      events.push({
        time: t,
        type: 'gateRow',
        layout: 'split2',
        gates: [
          { kind: 'gold', op: 'add', value: 5, maxAdd: 16 },
          { kind: 'mystery', weaponId: pick(stageCfg.weaponsPool), powerupId: pick(powerupPool) },
        ],
      });
      t += 4.2;
    }

    beat++;
  }

  return events;
}
