// 12 vibrant, distinct bridge worlds + infinite scaling after Stage 12

export const STAGES = [
  {
    id: 1,
    name: 'Golden Bay Bridge',
    subtitle: 'Sunny Coastal Span',
    duration: 42,
    hpScale: 1.0,
    speedScale: 1.0,
    coinScale: 1.0,
    palette: {
      skyTop: '#0ea5e9',
      skyMid: '#5cd2ff',
      skyBottom: '#d8f6ff',
      fogColor: 'rgba(216, 246, 255, 0.5)',
      sunColor: '#fffbeb',
      sunGlow: 'rgba(254, 240, 138, 0.65)',
      waterTop: '#0284c7',
      waterBottom: '#06b6d4',
      waterShimmer: 'rgba(255, 255, 255, 0.45)',
      deckColor: '#475569',
      deckStripe: '#facc15',
      curbColor: '#e2e8f0',
      railColor: '#ef4444',
      railHighlight: '#fca5a5',
      towerColor: '#dc2626',
      accentTheme: 'suspension',
      particleType: 'none',
      horizonColor: '#38bdf8',
    },
    boss: {
      name: 'Giant Bat Brute',
      style: 'batBrute',
      hp: 1300,
      coinReward: 175,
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
    name: 'Sunset Canyon',
    subtitle: 'Golden Highway Gorge',
    duration: 44,
    hpScale: 1.3,
    speedScale: 1.03,
    coinScale: 1.25,
    palette: {
      skyTop: '#7c3aed',
      skyMid: '#f43f5e',
      skyBottom: '#fed7aa',
      fogColor: 'rgba(254, 215, 170, 0.45)',
      sunColor: '#fef08a',
      sunGlow: 'rgba(251, 146, 60, 0.65)',
      waterTop: '#c2410c',
      waterBottom: '#fb923c',
      waterShimmer: 'rgba(254, 240, 138, 0.38)',
      deckColor: '#52444a',
      deckStripe: '#fde047',
      curbColor: '#fed7aa',
      railColor: '#f59e0b',
      railHighlight: '#fef08a',
      towerColor: '#ea580c',
      accentTheme: 'lamps',
      particleType: 'dust',
      horizonColor: '#be123c',
    },
    boss: {
      name: 'Canyon Crusher',
      style: 'batBrute',
      hp: 1900,
      coinReward: 230,
      primaryColor: '#ea580c',
      secondaryColor: '#facc15',
      accentColor: '#ef4444',
      attackInterval: 3.45,
    },
    weaponsPool: ['smg', 'shotgun', 'minigun', 'tesla'],
    enemyMix: ['shambler', 'sprinter', 'crawler', 'rioter'],
  },
  {
    id: 3,
    name: 'Neon Harbor',
    subtitle: 'Twilight Cyber Bay',
    duration: 45,
    hpScale: 1.68,
    speedScale: 1.05,
    coinScale: 1.55,
    palette: {
      skyTop: '#2e1065',
      skyMid: '#6d28d9',
      skyBottom: '#fb7185',
      fogColor: 'rgba(167, 139, 250, 0.4)',
      sunColor: '#38bdf8',
      sunGlow: 'rgba(56, 189, 248, 0.55)',
      waterTop: '#172554',
      waterBottom: '#1d4ed8',
      waterShimmer: 'rgba(34, 211, 238, 0.46)',
      deckColor: '#273244',
      deckStripe: '#22d3ee',
      curbColor: '#64748b',
      railColor: '#06b6d4',
      railHighlight: '#a5f3fc',
      towerColor: '#4338ca',
      accentTheme: 'neonPylons',
      particleType: 'sparks',
      horizonColor: '#1e1b4b',
    },
    boss: {
      name: 'Riot Juggernaut',
      style: 'juggernaut',
      hp: 2600,
      coinReward: 290,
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
    name: 'Industrial Dam',
    subtitle: 'High-Voltage Spillway',
    duration: 46,
    hpScale: 2.12,
    speedScale: 1.07,
    coinScale: 1.9,
    palette: {
      skyTop: '#d97706',
      skyMid: '#fbbf24',
      skyBottom: '#fef3c7',
      fogColor: 'rgba(254, 243, 199, 0.45)',
      sunColor: '#fffbeb',
      sunGlow: 'rgba(251, 191, 36, 0.55)',
      waterTop: '#0284c7',
      waterBottom: '#38bdf8',
      waterShimmer: 'rgba(255, 255, 255, 0.58)',
      deckColor: '#525b66',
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
      style: 'toxicGoliath',
      hp: 3400,
      coinReward: 360,
      primaryColor: '#22c55e',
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
    hpScale: 2.68,
    speedScale: 1.09,
    coinScale: 2.3,
    palette: {
      skyTop: '#0284c7',
      skyMid: '#7dd3fc',
      skyBottom: '#f0f9ff',
      fogColor: 'rgba(240, 249, 255, 0.55)',
      sunColor: '#ffffff',
      sunGlow: 'rgba(186, 230, 253, 0.72)',
      waterTop: '#0ea5e9',
      waterBottom: '#bae6fd',
      waterShimmer: 'rgba(255, 255, 255, 0.72)',
      deckColor: '#4e6073',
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
      style: 'juggernaut',
      hp: 4350,
      coinReward: 440,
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
    subtitle: 'Molten Magma Bridge',
    duration: 48,
    hpScale: 3.35,
    speedScale: 1.11,
    coinScale: 2.8,
    palette: {
      skyTop: '#4c0519',
      skyMid: '#dc2626',
      skyBottom: '#fb923c',
      fogColor: 'rgba(251, 146, 60, 0.42)',
      sunColor: '#fde047',
      sunGlow: 'rgba(234, 88, 12, 0.68)',
      waterTop: '#ef4444',
      waterBottom: '#f97316',
      waterShimmer: 'rgba(254, 240, 138, 0.75)',
      deckColor: '#2e2e35',
      deckStripe: '#f97316',
      curbColor: '#ef4444',
      railColor: '#18181b',
      railHighlight: '#fb923c',
      towerColor: '#27272a',
      accentTheme: 'volcanic',
      particleType: 'embers',
      horizonColor: '#7f1d1d',
    },
    boss: {
      name: 'Magma Goliath',
      style: 'toxicGoliath',
      hp: 5400,
      coinReward: 540,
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
    name: 'Emerald Jungle',
    subtitle: 'Sunlit Canopy Skyway',
    duration: 48,
    hpScale: 4.15,
    speedScale: 1.13,
    coinScale: 3.35,
    palette: {
      skyTop: '#0ea5e9',
      skyMid: '#4ade80',
      skyBottom: '#fef08a',
      fogColor: 'rgba(217, 249, 157, 0.42)',
      sunColor: '#fef9c3',
      sunGlow: 'rgba(250, 204, 21, 0.55)',
      waterTop: '#16a34a',
      waterBottom: '#4ade80',
      waterShimmer: 'rgba(236, 252, 203, 0.45)',
      deckColor: '#665b50',
      deckStripe: '#facc15',
      curbColor: '#bef264',
      railColor: '#b45309',
      railHighlight: '#fde047',
      towerColor: '#16a34a',
      accentTheme: 'jungleArches',
      particleType: 'leaves',
      horizonColor: '#15803d',
    },
    boss: {
      name: 'Venom Titan',
      style: 'toxicGoliath',
      hp: 6800,
      coinReward: 660,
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
    name: 'Cyber Metro',
    subtitle: 'Synthwave Overpass',
    duration: 49,
    hpScale: 5.1,
    speedScale: 1.15,
    coinScale: 3.95,
    palette: {
      skyTop: '#1e1b4b',
      skyMid: '#c026d3',
      skyBottom: '#f472b6',
      fogColor: 'rgba(217, 70, 239, 0.36)',
      sunColor: '#fde047',
      sunGlow: 'rgba(244, 114, 182, 0.72)',
      waterTop: '#1e1b4b',
      waterBottom: '#3730a3',
      waterShimmer: 'rgba(232, 121, 249, 0.6)',
      deckColor: '#222b3e',
      deckStripe: '#e879f9',
      curbColor: '#22d3ee',
      railColor: '#d946ef',
      railHighlight: '#22d3ee',
      towerColor: '#5b21b6',
      accentTheme: 'cyber',
      particleType: 'neon',
      horizonColor: '#312e81',
    },
    boss: {
      name: 'Cyber Mech',
      style: 'cyberMech',
      hp: 8500,
      coinReward: 820,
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
    name: 'Solar Desert',
    subtitle: 'Mirage Solar Highway',
    duration: 49,
    hpScale: 6.2,
    speedScale: 1.16,
    coinScale: 4.65,
    palette: {
      skyTop: '#0284c7',
      skyMid: '#38bdf8',
      skyBottom: '#fef08a',
      fogColor: 'rgba(254, 243, 199, 0.48)',
      sunColor: '#fffbeb',
      sunGlow: 'rgba(251, 191, 36, 0.62)',
      waterTop: '#d97706',
      waterBottom: '#fbbf24',
      waterShimmer: 'rgba(255, 251, 235, 0.5)',
      deckColor: '#454852',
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
      style: 'cyberMech',
      hp: 10500,
      coinReward: 990,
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
    hpScale: 7.5,
    speedScale: 1.17,
    coinScale: 5.45,
    palette: {
      skyTop: '#3730a3',
      skyMid: '#f472b6',
      skyBottom: '#fce7f3',
      fogColor: 'rgba(252, 231, 243, 0.48)',
      sunColor: '#fff1f2',
      sunGlow: 'rgba(244, 114, 182, 0.58)',
      waterTop: '#475569',
      waterBottom: '#94a3b8',
      waterShimmer: 'rgba(251, 207, 232, 0.55)',
      deckColor: '#3f4b5e',
      deckStripe: '#f472b6',
      curbColor: '#ffffff',
      railColor: '#e11d48',
      railHighlight: '#fda4af',
      towerColor: '#be123c',
      accentTheme: 'sakura',
      particleType: 'petals',
      horizonColor: '#6d28d9',
    },
    boss: {
      name: 'Ronin Mecha',
      style: 'juggernaut',
      hp: 12800,
      coinReward: 1200,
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
    name: 'Abyssal Reef',
    subtitle: 'Bioluminescent Tunnel',
    duration: 50,
    hpScale: 9.0,
    speedScale: 1.18,
    coinScale: 6.35,
    palette: {
      skyTop: '#064e3b',
      skyMid: '#0d9488',
      skyBottom: '#5eead4',
      fogColor: 'rgba(94, 234, 212, 0.36)',
      sunColor: '#ccfbf1',
      sunGlow: 'rgba(45, 212, 191, 0.58)',
      waterTop: '#042f2e',
      waterBottom: '#0f766e',
      waterShimmer: 'rgba(94, 234, 212, 0.48)',
      deckColor: '#1f3344',
      deckStripe: '#2dd4bf',
      curbColor: '#14b8a6',
      railColor: '#14b8a6',
      railHighlight: '#99f6e4',
      towerColor: '#0f766e',
      accentTheme: 'abyssal',
      particleType: 'bubbles',
      horizonColor: '#115e59',
    },
    boss: {
      name: 'Kraken Titan',
      style: 'toxicGoliath',
      hp: 15600,
      coinReward: 1450,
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
    hpScale: 10.8,
    speedScale: 1.2,
    coinScale: 7.5,
    palette: {
      skyTop: '#020617',
      skyMid: '#0f172a',
      skyBottom: '#2563eb',
      fogColor: 'rgba(56, 189, 248, 0.35)',
      sunColor: '#e0f2fe',
      sunGlow: 'rgba(56, 189, 248, 0.68)',
      waterTop: '#020617',
      waterBottom: '#1d4ed8',
      waterShimmer: 'rgba(147, 197, 253, 0.55)',
      deckColor: '#263348',
      deckStripe: '#38bdf8',
      curbColor: '#f1f5f9',
      railColor: '#38bdf8',
      railHighlight: '#facc15',
      towerColor: '#e2e8f0',
      accentTheme: 'orbital',
      particleType: 'stars',
      horizonColor: '#1d4ed8',
    },
    boss: {
      name: 'Apex Sovereign',
      style: 'cyberMech',
      hp: 19200,
      coinReward: 1850,
      primaryColor: '#f8fafc',
      secondaryColor: '#38bdf8',
      accentColor: '#facc15',
      attackInterval: 2.5,
    },
    weaponsPool: ['laser', 'sniper', 'grenade', 'tesla', 'minigun'],
    enemyMix: ['rioter', 'brute', 'bomber', 'crawler', 'sprinter'],
  },
];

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
      displayTitle: `Stage ${num} · ${base.name}`,
    };
  }

  const hpMult = Math.pow(1.62, cycle);
  const speedMult = Math.min(1.36, 1 + cycle * 0.05);
  const coinMult = Math.pow(1.48, cycle);

  return {
    ...base,
    stageNumber: num,
    cycle,
    displayTitle: `Stage ${num} · ${base.name} +${cycle}`,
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

export function buildStageTimeline(stageCfg) {
  const rng = mulberry32(stageCfg.stageNumber * 7919 + 3037);
  const events = [];
  const endTime = stageCfg.duration * 0.88;
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];
  const powerupPool = ['overdrive', 'shield', 'drone', 'explosive', 'magnet'];

  // Opening choice: Shootable red gate vs safe positive gate
  events.push({
    time: 1.1,
    type: 'gateRow',
    layout: 'split2',
    gates: [
      { kind: 'math', op: 'add', value: -3, maxAdd: 12 },
      { kind: 'math', op: 'add', value: 3, maxAdd: 10 },
    ],
  });

  // First crisp zombie pack
  events.push({
    time: 4.3,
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
      const weaponId = pick(stageCfg.weaponsPool);
      if (rng() < 0.65) {
        events.push({
          time: t,
          type: 'gateRow',
          layout: 'split2',
          gates: [
            { kind: 'weapon', weaponId },
            { kind: 'math', op: 'add', value: -5 - Math.floor(progress * 6), maxAdd: 15 },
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
      t += 4.4;
    } else if (mod === 1) {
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
      const baseHp = Math.round((125 + progress * 160) * stageCfg.hpScale);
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
      events.push({
        time: t,
        type: 'coinLine',
        count: 6,
        coinValue: Math.round(9 * stageCfg.coinScale),
        amplitude: 0.44,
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
            moveFreq: 1.4,
          },
        ],
      });
      t += 4.5;
    } else if (mod === 4) {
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
      t += 4.4;
    } else if (mod === 5) {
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
      const laneX = [-0.58, 0, 0.58][Math.floor(rng() * 3)];
      events.push({
        time: t,
        type: 'supplyCrate',
        x: laneX,
        hp: Math.round((110 + progress * 145) * stageCfg.hpScale),
        reward:
          rng() < 0.55
            ? { type: 'weapon', weaponId: pick(stageCfg.weaponsPool) }
            : { type: 'powerup', powerupId: pick(powerupPool) },
      });
      events.push({
        time: t + 0.7,
        type: 'wave',
        count: 5,
        enemyTypes: stageCfg.enemyMix,
        formation: 'cluster',
      });
      t += 4.6;
    } else {
      events.push({
        time: t,
        type: 'gateRow',
        layout: 'split2',
        gates: [
          { kind: 'gold', op: 'add', value: 5, maxAdd: 16 },
          { kind: 'mystery', weaponId: pick(stageCfg.weaponsPool), powerupId: pick(powerupPool) },
        ],
      });
      t += 4.3;
    }

    beat++;
  }

  return events;
}
