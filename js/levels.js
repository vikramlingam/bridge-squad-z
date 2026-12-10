// 8 visually distinct stages + infinite scaling after Stage 8

export const STAGES = [
  {
    id: 1,
    name: 'Golden Bay Bridge',
    subtitle: 'Sunny Coastal Crossing',
    duration: 36,
    hpScale: 1.0,
    speedScale: 1.0,
    coinScale: 1.0,
    palette: {
      skyTop: '#1696f7',
      skyMid: '#59c7ff',
      skyBottom: '#c2f2ff',
      sunColor: '#fff6b7',
      sunGlow: 'rgba(255, 240, 150, 0.55)',
      waterTop: '#0097b2',
      waterBottom: '#00d2d3',
      waterShimmer: 'rgba(255, 255, 255, 0.45)',
      deckColor: '#485460',
      deckStripe: '#ffd32a',
      curbColor: '#d2dae2',
      railColor: '#e84118',
      railHighlight: '#ff6b4a',
      towerColor: '#c23616',
      accentTheme: 'suspension',
      particleType: 'seagulls',
      horizonColor: '#2d98da',
    },
    boss: {
      name: 'Giant Bat Brute',
      title: 'BRIDGE CRUSHER',
      style: 'batBrute',
      hp: 1350,
      coinReward: 160,
      primaryColor: '#7158e2',
      secondaryColor: '#ff4d4d',
      accentColor: '#ffaf40',
      attackInterval: 3.3,
    },
    weaponsPool: ['smg', 'shotgun'],
    enemyMix: ['shambler', 'shambler', 'sprinter'],
  },
  {
    id: 2,
    name: 'Sunset Canyon Overpass',
    subtitle: 'Golden Highway Gorge',
    duration: 38,
    hpScale: 1.32,
    speedScale: 1.05,
    coinScale: 1.25,
    palette: {
      skyTop: '#8e2de2',
      skyMid: '#ff5e62',
      skyBottom: '#ffbe76',
      sunColor: '#ffeaa7',
      sunGlow: 'rgba(255, 165, 2, 0.65)',
      waterTop: '#b33939',
      waterBottom: '#e17055',
      waterShimmer: 'rgba(255, 218, 121, 0.35)',
      deckColor: '#594a4e',
      deckStripe: '#ffda79',
      curbColor: '#e6b89c',
      railColor: '#f39c12',
      railHighlight: '#ffeaa7',
      towerColor: '#cc5500',
      accentTheme: 'lamps',
      particleType: 'dust',
      horizonColor: '#c0392b',
    },
    boss: {
      name: 'Canyon Crusher',
      title: 'DUST TITAN',
      style: 'batBrute',
      hp: 1950,
      coinReward: 210,
      primaryColor: '#d35400',
      secondaryColor: '#f1c40f',
      accentColor: '#e74c3c',
      attackInterval: 3.15,
    },
    weaponsPool: ['smg', 'shotgun', 'plasma'],
    enemyMix: ['shambler', 'sprinter', 'sprinter', 'brute'],
  },
  {
    id: 3,
    name: 'Neon Harbor Causeway',
    subtitle: 'Twilight Cyber Bay',
    duration: 40,
    hpScale: 1.72,
    speedScale: 1.1,
    coinScale: 1.55,
    palette: {
      skyTop: '#2c1654',
      skyMid: '#5f27cd',
      skyBottom: '#ff6b81',
      sunColor: '#48dbfb',
      sunGlow: 'rgba(72, 219, 251, 0.55)',
      waterTop: '#0c2461',
      waterBottom: '#1e3799',
      waterShimmer: 'rgba(0, 245, 255, 0.45)',
      deckColor: '#2f3542',
      deckStripe: '#00f5ff',
      curbColor: '#57606f',
      railColor: '#00d2d3',
      railHighlight: '#81ecec',
      towerColor: '#341f97',
      accentTheme: 'neonPylons',
      particleType: 'sparks',
      horizonColor: '#1b1464',
    },
    boss: {
      name: 'Riot Juggernaut',
      title: 'HARBOR ENFORCER',
      style: 'juggernaut',
      hp: 2650,
      coinReward: 270,
      primaryColor: '#2980b9',
      secondaryColor: '#00f5ff',
      accentColor: '#ff4757',
      attackInterval: 3.0,
    },
    weaponsPool: ['shotgun', 'plasma', 'frost'],
    enemyMix: ['shambler', 'sprinter', 'brute', 'bomber'],
  },
  {
    id: 4,
    name: 'Industrial Dam Crossing',
    subtitle: 'High-Voltage Spillway',
    duration: 42,
    hpScale: 2.2,
    speedScale: 1.14,
    coinScale: 1.9,
    palette: {
      skyTop: '#d35400',
      skyMid: '#f39c12',
      skyBottom: '#f7d794',
      sunColor: '#fff2cc',
      sunGlow: 'rgba(255, 200, 50, 0.55)',
      waterTop: '#2980b9',
      waterBottom: '#63cdda',
      waterShimmer: 'rgba(255, 255, 255, 0.6)',
      deckColor: '#636e72',
      deckStripe: '#f9ca24',
      curbColor: '#f9ca24',
      railColor: '#2d3436',
      railHighlight: '#f9ca24',
      towerColor: '#4b4b4b',
      accentTheme: 'hazard',
      particleType: 'mist',
      horizonColor: '#7f8c8d',
    },
    boss: {
      name: 'Toxic Goliath',
      title: 'SLUDGE COLOSSUS',
      style: 'toxicGoliath',
      hp: 3450,
      coinReward: 340,
      primaryColor: '#2ecc71',
      secondaryColor: '#eaff00',
      accentColor: '#f39c12',
      attackInterval: 2.85,
    },
    weaponsPool: ['plasma', 'frost', 'laser'],
    enemyMix: ['shambler', 'brute', 'bomber', 'sprinter'],
  },
  {
    id: 5,
    name: 'Glacier Viaduct',
    subtitle: 'Frozen Alpine Span',
    duration: 44,
    hpScale: 2.8,
    speedScale: 1.18,
    coinScale: 2.3,
    palette: {
      skyTop: '#0984e3',
      skyMid: '#74b9ff',
      skyBottom: '#eef9ff',
      sunColor: '#ffffff',
      sunGlow: 'rgba(180, 235, 255, 0.7)',
      waterTop: '#54a0ff',
      waterBottom: '#c8f4ff',
      waterShimmer: 'rgba(255, 255, 255, 0.75)',
      deckColor: '#687980',
      deckStripe: '#81ecec',
      curbColor: '#dff9fb',
      railColor: '#48dbfb',
      railHighlight: '#ffffff',
      towerColor: '#70a1ff',
      accentTheme: 'frostArches',
      particleType: 'snow',
      horizonColor: '#c7ecee',
    },
    boss: {
      name: 'Frost Juggernaut',
      title: 'GLACIER WARDEN',
      style: 'juggernaut',
      hp: 4400,
      coinReward: 420,
      primaryColor: '#00a8ff',
      secondaryColor: '#dff9fb',
      accentColor: '#9c88ff',
      attackInterval: 2.75,
    },
    weaponsPool: ['frost', 'plasma', 'laser', 'shotgun'],
    enemyMix: ['sprinter', 'brute', 'bomber', 'shambler'],
  },
  {
    id: 6,
    name: 'Volcanic Causeway',
    subtitle: 'Molten Basalt Bridge',
    duration: 45,
    hpScale: 3.55,
    speedScale: 1.22,
    coinScale: 2.8,
    palette: {
      skyTop: '#4a154b',
      skyMid: '#c0392b',
      skyBottom: '#ff793f',
      sunColor: '#ffdd59',
      sunGlow: 'rgba(255, 94, 0, 0.7)',
      waterTop: '#ff3838',
      waterBottom: '#ff9f1a',
      waterShimmer: 'rgba(255, 242, 0, 0.75)',
      deckColor: '#353b48',
      deckStripe: '#ff6348',
      curbColor: '#ff4757',
      railColor: '#2f3640',
      railHighlight: '#ff7f50',
      towerColor: '#222f3e',
      accentTheme: 'volcanic',
      particleType: 'embers',
      horizonColor: '#571845',
    },
    boss: {
      name: 'Magma Goliath',
      title: 'CALDERA BEAST',
      style: 'toxicGoliath',
      hp: 5600,
      coinReward: 520,
      primaryColor: '#e84118',
      secondaryColor: '#fbc531',
      accentColor: '#ff7f50',
      attackInterval: 2.65,
    },
    weaponsPool: ['plasma', 'frost', 'laser', 'smg'],
    enemyMix: ['brute', 'bomber', 'sprinter', 'brute'],
  },
  {
    id: 7,
    name: 'Emerald Jungle Skyway',
    subtitle: 'Sunlit Canopy Viaduct',
    duration: 47,
    hpScale: 4.45,
    speedScale: 1.26,
    coinScale: 3.4,
    palette: {
      skyTop: '#00a8ff',
      skyMid: '#4cd137',
      skyBottom: '#f6e58d',
      sunColor: '#fff200',
      sunGlow: 'rgba(255, 242, 0, 0.5)',
      waterTop: '#009432',
      waterBottom: '#7bed9f',
      waterShimmer: 'rgba(234, 255, 128, 0.45)',
      deckColor: '#7f6c53',
      deckStripe: '#f9ca24',
      curbColor: '#badc58',
      railColor: '#b37432',
      railHighlight: '#e6b877',
      towerColor: '#6ab04c',
      accentTheme: 'jungleArches',
      particleType: 'leaves',
      horizonColor: '#218c74',
    },
    boss: {
      name: 'Venom Titan',
      title: 'CANOPY OVERLORD',
      style: 'toxicGoliath',
      hp: 7100,
      coinReward: 640,
      primaryColor: '#20bf6b',
      secondaryColor: '#fed330',
      accentColor: '#eb3b5a',
      attackInterval: 2.55,
    },
    weaponsPool: ['shotgun', 'plasma', 'frost', 'laser'],
    enemyMix: ['sprinter', 'bomber', 'brute', 'bomber'],
  },
  {
    id: 8,
    name: 'Cyber Metro Overpass',
    subtitle: 'Synthwave Skyline Express',
    duration: 49,
    hpScale: 5.5,
    speedScale: 1.3,
    coinScale: 4.1,
    palette: {
      skyTop: '#1b1464',
      skyMid: '#c56cf0',
      skyBottom: '#ff9ff3',
      sunColor: '#ffdd59',
      sunGlow: 'rgba(255, 77, 166, 0.75)',
      waterTop: '#2c2c54',
      waterBottom: '#474787',
      waterShimmer: 'rgba(255, 77, 210, 0.65)',
      deckColor: '#222f3e',
      deckStripe: '#ff4dd2',
      curbColor: '#00f5ff',
      railColor: '#ff4dd2',
      railHighlight: '#00f5ff',
      towerColor: '#5f27cd',
      accentTheme: 'cyber',
      particleType: 'neon',
      horizonColor: '#30336b',
    },
    boss: {
      name: 'Cyber Mech',
      title: 'OMEGA DREADNOUGHT',
      style: 'cyberMech',
      hp: 9000,
      coinReward: 820,
      primaryColor: '#ff4dd2',
      secondaryColor: '#00f5ff',
      accentColor: '#ffdd59',
      attackInterval: 2.4,
    },
    weaponsPool: ['plasma', 'frost', 'laser', 'smg'],
    enemyMix: ['sprinter', 'brute', 'bomber', 'brute'],
  },
];

// Supports infinite scaling after Stage 8 by cycling themes with scaled stats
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

  const hpMult = Math.pow(1.65, cycle);
  const speedMult = Math.min(1.55, 1 + cycle * 0.08);
  const coinMult = Math.pow(1.45, cycle);

  return {
    ...base,
    stageNumber: num,
    cycle,
    displayTitle: `Stage ${num}: ${base.name} +${cycle}`,
    duration: Math.min(50, base.duration + cycle * 2),
    hpScale: base.hpScale * hpMult,
    speedScale: base.speedScale * speedMult,
    coinScale: base.coinScale * coinMult,
    boss: {
      ...base.boss,
      name: `${base.boss.name} MK-${cycle + 1}`,
      hp: Math.round(base.boss.hp * hpMult),
      coinReward: Math.round(base.boss.coinReward * coinMult),
      attackInterval: Math.max(1.9, base.boss.attackInterval - cycle * 0.15),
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

// Generates a richly paced event timeline from t = 1.2s up to ~88% of stage duration
export function buildStageTimeline(stageCfg) {
  const rng = mulberry32(stageCfg.stageNumber * 7919 + 1337);
  const events = [];
  const endTime = stageCfg.duration * 0.88;
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];

  // Opening friendly 2-lane math gate so player immediately grows their squad
  events.push({
    time: 1.0,
    type: 'gateRow',
    layout: 'split2',
    gates: [
      { kind: 'math', op: 'add', value: -3, maxAdd: 12 },
      { kind: 'math', op: 'add', value: 3, maxAdd: 10 },
    ],
  });

  // Early zombie pack to shoot right away
  events.push({
    time: 3.6,
    type: 'wave',
    count: 6,
    enemyTypes: ['shambler'],
    formation: 'cluster',
  });

  let t = 6.2;
  let beat = 0;

  while (t < endTime) {
    const progress = t / stageCfg.duration;
    const mod = beat % 6;

    if (mod === 0) {
      // Weapon Gate + Math Gate split choice OR pure Weapon Gate
      const weaponId = pick(stageCfg.weaponsPool);
      if (rng() < 0.55) {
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
          layout: 'single',
          gates: [{ kind: 'weapon', weaponId }],
        });
      }
      t += 3.6;
    } else if (mod === 1) {
      // Zombie horde wave
      const count = Math.round(7 + progress * 10 + Math.min(8, stageCfg.stageNumber));
      events.push({
        time: t,
        type: 'wave',
        count,
        enemyTypes: stageCfg.enemyMix,
        formation: rng() < 0.5 ? 'swarm' : 'columns',
      });
      t += 4.0;
    } else if (mod === 2) {
      // 3-Lane Destructible Barricades with visible rewards behind each lane!
      const pUp = pick(['overdrive', 'shield', 'drone', 'explosive']);
      const wId = pick(stageCfg.weaponsPool);
      const rewards = [
        { type: 'coins', amount: Math.round(40 * stageCfg.coinScale) },
        { type: 'powerup', powerupId: pUp },
        { type: 'weapon', weaponId: wId },
      ];
      // Shuffle lane rewards
      for (let i = rewards.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [rewards[i], rewards[j]] = [rewards[j], rewards[i]];
      }
      const baseBarricadeHp = Math.round((130 + progress * 170) * stageCfg.hpScale);
      events.push({
        time: t,
        type: 'barricades',
        lanes: [
          { hp: Math.round(baseBarricadeHp * 0.85), reward: rewards[0] },
          { hp: Math.round(baseBarricadeHp * 1.15), reward: rewards[1] },
          { hp: Math.round(baseBarricadeHp * 0.95), reward: rewards[2] },
        ],
      });
      t += 4.8;
    } else if (mod === 3) {
      // 3-lane math gauntlet OR Gold Multiplier / Power-Up Gate
      if (rng() < 0.48) {
        const isPowerGate = rng() < 0.45;
        const pUp = pick(['overdrive', 'shield', 'drone', 'explosive']);
        events.push({
          time: t,
          type: 'gateRow',
          layout: 'split2',
          gates: [
            isPowerGate
              ? { kind: 'powerup', powerupId: pUp }
              : { kind: 'gold', op: 'mul', value: 2 },
            { kind: 'math', op: 'add', value: -8 - Math.floor(progress * 8), maxAdd: 18 },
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
            { kind: 'math', op: 'add', value: -12, maxAdd: 20 },
          ],
        });
      }
      t += 3.6;
    } else if (mod === 4) {
      // Mixed elite wave (Brutes + Bombers + Sprinters)
      const count = Math.round(8 + progress * 11 + Math.min(8, stageCfg.stageNumber));
      events.push({
        time: t,
        type: 'wave',
        count,
        enemyTypes: stageCfg.enemyMix,
        formation: 'vshape',
      });
      t += 4.2;
    } else {
      // Shootable wide gate or dual math + quick skirmish
      if (rng() < 0.5) {
        events.push({
          time: t,
          type: 'gateRow',
          layout: 'single',
          gates: [{ kind: 'math', op: 'add', value: -10 - Math.floor(progress * 8), maxAdd: 24 }],
        });
      } else {
        events.push({
          time: t,
          type: 'gateRow',
          layout: 'split2',
          gates: [
            { kind: 'math', op: 'add', value: -6, maxAdd: 16 },
            { kind: 'gold', op: 'add', value: 6, maxAdd: 18 },
          ],
        });
      }
      t += 3.5;
    }

    beat++;
  }

  return events;
}
