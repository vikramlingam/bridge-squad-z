// Layered 2.5D trapezoid bridge renderer, 8 themed worlds, stylized units, VFX, and HUD canvas polish

import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  PERSPECTIVE,
  WEAPONS,
  POWERUPS,
  ENEMIES,
} from './config.js';
import { project, getSquadSpiralOffsets } from './engine.js';

export class GameRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this._setupResolution();
  }

  _setupResolution() {
    this.canvas.width = CANVAS_WIDTH * this.dpr;
    this.canvas.height = CANVAS_HEIGHT * this.dpr;
  }

  render(engine) {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // Light screen shake on boss hits, barricade breaks, and squad damage
    if (engine.shakeTime > 0 && engine.shakeIntensity > 0) {
      const mag = engine.shakeIntensity * Math.min(1, engine.shakeTime * 4);
      const ox = (Math.random() - 0.5) * 2 * mag;
      const oy = (Math.random() - 0.5) * 2 * mag;
      ctx.translate(ox, oy);
    }

    const pal = engine.stageConfig.palette;

    // 1. Sky, Sun/Moon, Horizon silhouettes
    this._drawSkyAndHorizon(ctx, engine, pal);

    // 2. Scrolling Water / Canyon / Magma / Canopy below the bridge
    this._drawTerrainBelow(ctx, engine, pal);

    // 3. 2.5D Bridge Roadway, Lane Markings, Curbs, Rails, and Stage Architecture
    this._drawBridge(ctx, engine, pal);

    // 4. Boss Lane Telegraphs painted directly onto the bridge deck
    this._drawTelegraphs(ctx, engine);

    // 5. Depth-sorted world entities (back-to-front by z)
    this._drawEntitiesSorted(ctx, engine);

    // 6. Projectiles, Rail Laser Beams, and Drone Laser
    this._drawBeamsAndBullets(ctx, engine);

    // 7. Player Squad, Energy Shield, Combat Drone, and Squad Count Badge
    this._drawPlayerSquad(ctx, engine);

    // 8. Expanding AoE Rings, Particle Bursts, Ambient Particles, and Floating Numbers
    this._drawRingsAndParticles(ctx, engine, pal);
    this._drawFloatingTexts(ctx, engine);

    // 9. Subtle Damage Vignette Flash
    if (engine.damageFlashTimer > 0) {
      const alpha = (engine.damageFlashTimer / 0.18) * 0.28;
      ctx.fillStyle = `rgba(255, 45, 70, ${alpha.toFixed(3)})`;
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    }

    ctx.restore();
  }

  _drawSkyAndHorizon(ctx, engine, pal) {
    const horizonY = PERSPECTIVE.horizonY;
    const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY + 12);
    skyGrad.addColorStop(0, pal.skyTop);
    skyGrad.addColorStop(0.55, pal.skyMid);
    skyGrad.addColorStop(1, pal.skyBottom);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, CANVAS_WIDTH, horizonY + 12);

    // Sun / Synthwave Orb
    const sunX = CANVAS_WIDTH * 0.5;
    const sunY = horizonY - 76;
    const sunR = pal.accentTheme === 'cyber' ? 54 : 38;

    const glowGrad = ctx.createRadialGradient(sunX, sunY, sunR * 0.25, sunX, sunY, sunR * 2.5);
    glowGrad.addColorStop(0, pal.sunGlow);
    glowGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glowGrad;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR * 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = pal.sunColor;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
    ctx.fill();

    // Synthwave retro stripes across sun in Cyber Metro
    if (pal.accentTheme === 'cyber') {
      ctx.fillStyle = pal.skyMid;
      for (let i = 0; i < 5; i++) {
        const sy = sunY + 4 + i * 10;
        ctx.fillRect(sunX - sunR - 2, sy, sunR * 2 + 4, 2.5 + i * 0.7);
      }
    }

    // Fluffy stylized clouds on bright daytime stages
    if (['suspension', 'frostArches', 'jungleArches', 'hazard'].includes(pal.accentTheme)) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      const drift = (engine.time * 12) % (CANVAS_WIDTH + 180);
      this._drawCloud(ctx, ((drift + 40) % (CANVAS_WIDTH + 180)) - 90, 92, 1.0);
      this._drawCloud(ctx, ((drift + 290) % (CANVAS_WIDTH + 180)) - 90, 134, 0.8);
      this._drawCloud(ctx, ((drift + 470) % (CANVAS_WIDTH + 180)) - 90, 74, 0.7);
    }

    // Stage-specific Horizon Silhouette (mountains, skyline, volcanoes, mesas)
    ctx.fillStyle = pal.horizonColor;
    if (pal.accentTheme === 'cyber' || pal.accentTheme === 'neonPylons') {
      // City skyline silhouette with glowing windows
      const buildings = [
        [0, 58, 62],
        [52, 92, 54],
        [102, 70, 48],
        [146, 108, 42],
        [356, 102, 46],
        [398, 76, 52],
        [446, 98, 56],
        [496, 66, 52],
      ];
      for (const [bx, bh, bw] of buildings) {
        ctx.fillStyle = pal.horizonColor;
        ctx.fillRect(bx, horizonY - bh, bw, bh + 4);
        ctx.fillStyle = pal.accentTheme === 'cyber' ? '#00f5ff' : '#ffdd59';
        ctx.globalAlpha = 0.55;
        for (let wy = horizonY - bh + 8; wy < horizonY - 12; wy += 12) {
          for (let wx = bx + 6; wx < bx + bw - 10; wx += 11) {
            ctx.fillRect(wx, wy, 5, 6);
          }
        }
        ctx.globalAlpha = 1;
      }
    } else if (pal.accentTheme === 'frostArches') {
      // Jagged snow-capped peaks
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      ctx.lineTo(75, horizonY - 82);
      ctx.lineTo(155, horizonY - 26);
      ctx.lineTo(220, horizonY - 68);
      ctx.lineTo(310, horizonY - 22);
      ctx.lineTo(395, horizonY - 94);
      ctx.lineTo(475, horizonY - 40);
      ctx.lineTo(CANVAS_WIDTH, horizonY - 70);
      ctx.lineTo(CANVAS_WIDTH, horizonY + 4);
      ctx.lineTo(0, horizonY + 4);
      ctx.closePath();
      ctx.fill();

      // White snow caps
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(75, horizonY - 82);
      ctx.lineTo(52, horizonY - 56);
      ctx.lineTo(96, horizonY - 58);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(395, horizonY - 94);
      ctx.lineTo(368, horizonY - 62);
      ctx.lineTo(420, horizonY - 64);
      ctx.closePath();
      ctx.fill();
    } else if (pal.accentTheme === 'lamps') {
      // Flat-topped desert canyon mesas
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      ctx.lineTo(0, horizonY - 68);
      ctx.lineTo(105, horizonY - 68);
      ctx.lineTo(135, horizonY - 28);
      ctx.lineTo(385, horizonY - 28);
      ctx.lineTo(418, horizonY - 76);
      ctx.lineTo(CANVAS_WIDTH, horizonY - 76);
      ctx.lineTo(CANVAS_WIDTH, horizonY + 4);
      ctx.closePath();
      ctx.fill();
    } else {
      // Smooth coastal hills / volcanic ridges / jungle hills
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      ctx.quadraticCurveTo(90, horizonY - 65, 195, horizonY - 12);
      ctx.quadraticCurveTo(270, horizonY + 8, 355, horizonY - 18);
      ctx.quadraticCurveTo(455, horizonY - 72, CANVAS_WIDTH, horizonY - 26);
      ctx.lineTo(CANVAS_WIDTH, horizonY + 4);
      ctx.lineTo(0, horizonY + 4);
      ctx.closePath();
      ctx.fill();
    }
  }

  _drawCloud(ctx, x, y, scale) {
    ctx.beginPath();
    ctx.arc(x, y, 18 * scale, 0, Math.PI * 2);
    ctx.arc(x + 18 * scale, y - 7 * scale, 22 * scale, 0, Math.PI * 2);
    ctx.arc(x + 40 * scale, y, 17 * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  _drawTerrainBelow(ctx, engine, pal) {
    const horizonY = PERSPECTIVE.horizonY;
    const grad = ctx.createLinearGradient(0, horizonY, 0, CANVAS_HEIGHT);
    grad.addColorStop(0, pal.waterTop);
    grad.addColorStop(1, pal.waterBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, horizonY, CANVAS_WIDTH, CANVAS_HEIGHT - horizonY);

    // Perspective scrolling shimmer lines / waves / jungle canopy bumps / lava veins
    const rows = 14;
    for (let i = 0; i < rows; i++) {
      let z = (i / rows - engine.scrollOffset / rows) % 1;
      if (z < 0) z += 1;
      const p = project(0, z);

      if (pal.accentTheme === 'jungleArches') {
        // Lush leafy treetop puffs along both sides of the bridge
        const r = 34 * p.scale + 10;
        ctx.fillStyle = i % 2 === 0 ? '#20bf6b' : '#26de81';
        ctx.beginPath();
        ctx.arc(p.sx - p.halfWidth - r * 0.9, p.sy, r, 0, Math.PI * 2);
        ctx.arc(p.sx + p.halfWidth + r * 0.9, p.sy, r, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.strokeStyle = pal.waterShimmer;
        ctx.lineWidth = Math.max(1.5, 4.5 * p.scale);
        const waveW = 48 * p.scale + 14;
        const offset = Math.sin(engine.time * 2.2 + i * 1.4) * 18 * p.scale;

        ctx.beginPath();
        ctx.moveTo(p.sx - p.halfWidth - waveW * 1.9 + offset, p.sy);
        ctx.lineTo(p.sx - p.halfWidth - waveW * 0.5 + offset, p.sy);
        ctx.moveTo(p.sx + p.halfWidth + waveW * 0.5 - offset, p.sy);
        ctx.lineTo(p.sx + p.halfWidth + waveW * 1.9 - offset, p.sy);
        ctx.stroke();
      }
    }
  }

  _drawBridge(ctx, engine, pal) {
    const farL = project(-1.08, 1.0);
    const farR = project(1.08, 1.0);
    const nearL = project(-1.08, -0.2);
    const nearR = project(1.08, -0.2);

    // Drop shadow underneath bridge edges
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.beginPath();
    ctx.moveTo(farL.sx - 6, farL.sy + 4);
    ctx.lineTo(farR.sx + 6, farR.sy + 4);
    ctx.lineTo(nearR.sx + 28, nearR.sy);
    ctx.lineTo(nearL.sx - 28, nearL.sy);
    ctx.closePath();
    ctx.fill();

    // Outer curbs / shoulders
    ctx.fillStyle = pal.curbColor;
    ctx.beginPath();
    ctx.moveTo(farL.sx, farL.sy);
    ctx.lineTo(farR.sx, farR.sy);
    ctx.lineTo(nearR.sx, nearR.sy);
    ctx.lineTo(nearL.sx, nearL.sy);
    ctx.closePath();
    ctx.fill();

    // Roadway asphalt surface
    const rFarL = project(-0.96, 1.0);
    const rFarR = project(0.96, 1.0);
    const rNearL = project(-0.96, -0.2);
    const rNearR = project(0.96, -0.2);

    const deckGrad = ctx.createLinearGradient(0, PERSPECTIVE.horizonY, 0, CANVAS_HEIGHT);
    deckGrad.addColorStop(0, pal.deckColor);
    deckGrad.addColorStop(1, '#2d3436');
    ctx.fillStyle = deckGrad;
    ctx.beginPath();
    ctx.moveTo(rFarL.sx, rFarL.sy);
    ctx.lineTo(rFarR.sx, rFarR.sy);
    ctx.lineTo(rNearR.sx, rNearR.sy);
    ctx.lineTo(rNearL.sx, rNearL.sy);
    ctx.closePath();
    ctx.fill();

    // Scrolling subtle transverse expansion joints & 3-lane dashed dividers
    const segs = 12;
    for (let i = 0; i < segs; i++) {
      let zA = (i / segs - engine.scrollOffset / segs) % 1;
      if (zA < 0) zA += 1;
      const zB = Math.max(-0.18, zA - 0.042);

      // Lane divider dashes at x = -0.33 and x = +0.33
      for (const lx of [-0.33, 0.33]) {
        const p1 = project(lx, zA);
        const p2 = project(lx, zB);
        ctx.strokeStyle = pal.deckStripe;
        ctx.globalAlpha = 0.72;
        ctx.lineWidth = Math.max(1.5, 5.5 * p2.scale);
        ctx.beginPath();
        ctx.moveTo(p1.sx, p1.sy);
        ctx.lineTo(p2.sx, p2.sy);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // Industrial Dam: yellow/black hazard curb stripes
      if (pal.accentTheme === 'hazard' && i % 2 === 0) {
        const c1L = project(-1.06, zA);
        const c2L = project(-0.96, zA);
        const c3L = project(-0.96, zB);
        const c4L = project(-1.06, zB);
        ctx.fillStyle = '#1e272e';
        ctx.beginPath();
        ctx.moveTo(c1L.sx, c1L.sy);
        ctx.lineTo(c2L.sx, c2L.sy);
        ctx.lineTo(c3L.sx, c3L.sy);
        ctx.lineTo(c4L.sx, c4L.sy);
        ctx.closePath();
        ctx.fill();

        const c1R = project(0.96, zA);
        const c2R = project(1.06, zA);
        const c3R = project(1.06, zB);
        const c4R = project(0.96, zB);
        ctx.beginPath();
        ctx.moveTo(c1R.sx, c1R.sy);
        ctx.lineTo(c2R.sx, c2R.sy);
        ctx.lineTo(c3R.sx, c3R.sy);
        ctx.lineTo(c4R.sx, c4R.sy);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Bridge side guardrails
    for (const side of [-1, 1]) {
      const topFar = project(side * 1.07, 1.0);
      const topNear = project(side * 1.07, -0.2);

      // Rail beam
      ctx.strokeStyle = pal.railColor;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(topFar.sx, topFar.sy - 8);
      ctx.lineTo(topNear.sx, topNear.sy - 30);
      ctx.stroke();

      // Glossy top highlight / neon light strip
      ctx.strokeStyle = pal.railHighlight;
      ctx.lineWidth = pal.accentTheme === 'cyber' || pal.accentTheme === 'neonPylons' ? 4 : 2.5;
      ctx.beginPath();
      ctx.moveTo(topFar.sx, topFar.sy - 11);
      ctx.lineTo(topNear.sx, topNear.sy - 34);
      ctx.stroke();
    }

    // Stage-specific overhead towers / streetlamps / pylons scrolling past!
    const propCount = 4;
    for (let i = 0; i < propCount; i++) {
      let z = (i / propCount - engine.scrollOffset / propCount) % 1;
      if (z < 0) z += 1;
      if (z < 0.04) continue;
      this._drawBridgeProp(ctx, pal, z);
    }
  }

  _drawBridgeProp(ctx, pal, z) {
    const pL = project(-1.12, z);
    const pR = project(1.12, z);
    const s = pL.scale;

    if (pal.accentTheme === 'suspension') {
      // Iconic Golden Gate red towers + crossbar
      const h = 165 * s;
      const w = 16 * s;
      ctx.fillStyle = pal.towerColor;
      ctx.fillRect(pL.sx - w * 0.5, pL.sy - h, w, h);
      ctx.fillRect(pR.sx - w * 0.5, pR.sy - h, w, h);
      // Top crossbar
      ctx.fillStyle = pal.railColor;
      ctx.fillRect(pL.sx - w * 0.5, pL.sy - h + 8 * s, pR.sx - pL.sx + w, 12 * s);
      // Diagonal suspension cables
      ctx.strokeStyle = 'rgba(255, 107, 74, 0.55)';
      ctx.lineWidth = Math.max(1, 2.2 * s);
      ctx.beginPath();
      ctx.moveTo(pL.sx, pL.sy - h + 14 * s);
      ctx.lineTo(pL.sx - 24 * s, pL.sy);
      ctx.moveTo(pR.sx, pR.sy - h + 14 * s);
      ctx.lineTo(pR.sx + 24 * s, pR.sy);
      ctx.stroke();
    } else if (pal.accentTheme === 'lamps') {
      // Golden highway streetlamps
      const h = 115 * s;
      ctx.strokeStyle = '#636e72';
      ctx.lineWidth = Math.max(2, 6 * s);
      ctx.beginPath();
      ctx.moveTo(pL.sx, pL.sy);
      ctx.lineTo(pL.sx, pL.sy - h);
      ctx.lineTo(pL.sx + 26 * s, pL.sy - h);
      ctx.moveTo(pR.sx, pR.sy);
      ctx.lineTo(pR.sx, pR.sy - h);
      ctx.lineTo(pR.sx - 26 * s, pR.sy - h);
      ctx.stroke();

      ctx.fillStyle = '#ffeaa7';
      ctx.beginPath();
      ctx.arc(pL.sx + 26 * s, pL.sy - h + 3 * s, 6 * s, 0, Math.PI * 2);
      ctx.arc(pR.sx - 26 * s, pR.sy - h + 3 * s, 6 * s, 0, Math.PI * 2);
      ctx.fill();
    } else if (pal.accentTheme === 'neonPylons' || pal.accentTheme === 'cyber') {
      const h = 128 * s;
      const w = 11 * s;
      ctx.fillStyle = pal.towerColor;
      ctx.fillRect(pL.sx - w * 0.5, pL.sy - h, w, h);
      ctx.fillRect(pR.sx - w * 0.5, pR.sy - h, w, h);
      ctx.fillStyle = pal.railHighlight;
      ctx.fillRect(pL.sx - w * 0.2, pL.sy - h + 6 * s, w * 0.4, h - 14 * s);
      ctx.fillRect(pR.sx - w * 0.2, pR.sy - h + 6 * s, w * 0.4, h - 14 * s);
    } else if (pal.accentTheme === 'frostArches' || pal.accentTheme === 'jungleArches') {
      const h = 120 * s;
      ctx.strokeStyle = pal.towerColor;
      ctx.lineWidth = Math.max(2, 10 * s);
      ctx.beginPath();
      ctx.moveTo(pL.sx, pL.sy);
      ctx.quadraticCurveTo(CANVAS_WIDTH * 0.5, pL.sy - h * 1.45, pR.sx, pR.sy);
      ctx.stroke();
    } else {
      // Industrial / Volcanic sturdy side stanchions
      const h = 95 * s;
      const w = 14 * s;
      ctx.fillStyle = pal.towerColor;
      ctx.fillRect(pL.sx - w * 0.5, pL.sy - h, w, h);
      ctx.fillRect(pR.sx - w * 0.5, pR.sy - h, w, h);
      ctx.fillStyle = pal.railHighlight;
      ctx.fillRect(pL.sx - w * 0.5, pL.sy - h, w, 10 * s);
      ctx.fillRect(pR.sx - w * 0.5, pR.sy - h, w, 10 * s);
    }
  }

  _drawTelegraphs(ctx, engine) {
    for (const tg of engine.telegraphs) {
      const pulse = 0.25 + Math.abs(Math.sin(engine.time * 14)) * 0.35;
      const farL = project(tg.x - tg.width * 0.48, 0.54);
      const farR = project(tg.x + tg.width * 0.48, 0.54);
      const nearL = project(tg.x - tg.width * 0.48, -0.05);
      const nearR = project(tg.x + tg.width * 0.48, -0.05);

      ctx.fillStyle = `rgba(255, 45, 75, ${pulse.toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(farL.sx, farL.sy);
      ctx.lineTo(farR.sx, farR.sy);
      ctx.lineTo(nearR.sx, nearR.sy);
      ctx.lineTo(nearL.sx, nearL.sy);
      ctx.closePath();
      ctx.fill();

      // Warning exclamation mark in danger lane
      const mid = project(tg.x, 0.22);
      ctx.fillStyle = '#ffdd59';
      ctx.font = `900 ${Math.round(30 * mid.scale)}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('⚠️', mid.sx, mid.sy);
    }
  }

  _drawEntitiesSorted(ctx, engine) {
    const items = [];

    for (const r of engine.rewards) {
      if (!r.collected) items.push({ z: r.z, kind: 'reward', data: r });
    }
    for (const bar of engine.barricades) {
      if (!bar.destroyed) items.push({ z: bar.z, kind: 'barricade', data: bar });
    }
    for (const g of engine.gates) {
      if (!g.triggered) items.push({ z: g.z, kind: 'gate', data: g });
    }
    for (const e of engine.enemies) {
      if (!e.dead) items.push({ z: e.z, kind: 'enemy', data: e });
    }
    for (const h of engine.bossHazards) {
      items.push({ z: h.z, kind: 'hazard', data: h });
    }
    if (engine.boss && !engine.boss.dead) {
      items.push({ z: engine.boss.z, kind: 'boss', data: engine.boss });
    }

    // Painter's algorithm: farthest first (largest z first)
    items.sort((a, b) => b.z - a.z);

    for (const item of items) {
      if (item.kind === 'reward') this._drawReward(ctx, engine, item.data);
      else if (item.kind === 'barricade') this._drawBarricade(ctx, item.data);
      else if (item.kind === 'gate') this._drawGate(ctx, engine, item.data);
      else if (item.kind === 'enemy') this._drawEnemy(ctx, engine, item.data);
      else if (item.kind === 'hazard') this._drawBossHazard(ctx, item.data);
      else if (item.kind === 'boss') this._drawBoss(ctx, engine, item.data);
    }
  }

  _drawGate(ctx, engine, g) {
    const pLeft = project(g.x - g.width * 0.5, g.z);
    const pRight = project(g.x + g.width * 0.5, g.z);
    const pCenter = project(g.x, g.z);
    const w = pRight.sx - pLeft.sx;
    const h = 112 * pCenter.scale * g.popScale;
    const x = pCenter.sx - (w * g.popScale) * 0.5;
    const y = pCenter.sy - h;
    const drawW = w * g.popScale;

    let fillTop, fillBot, borderCol, label, sublabel;

    if (g.kind === 'weapon') {
      const wp = WEAPONS[g.weaponId] || WEAPONS.rifle;
      fillTop = 'rgba(0, 245, 255, 0.78)';
      fillBot = 'rgba(0, 151, 230, 0.65)';
      borderCol = '#81ecec';
      label = wp.icon;
      sublabel = wp.shortName;
    } else if (g.kind === 'powerup') {
      const pu = POWERUPS[g.powerupId] || POWERUPS.overdrive;
      fillTop = 'rgba(255, 211, 42, 0.85)';
      fillBot = 'rgba(255, 159, 67, 0.72)';
      borderCol = '#fff200';
      label = pu.icon;
      sublabel = pu.shortName;
    } else if (g.kind === 'gold') {
      fillTop = 'rgba(255, 221, 89, 0.85)';
      fillBot = 'rgba(255, 168, 1, 0.72)';
      borderCol = '#fff6b7';
      label = g.op === 'mul' ? `×${g.value}` : `+${g.value}`;
      sublabel = g.op === 'mul' ? 'MULTIPLY' : 'BONUS';
    } else {
      const positive = g.value >= 0;
      fillTop = positive ? 'rgba(46, 213, 115, 0.78)' : 'rgba(255, 71, 87, 0.80)';
      fillBot = positive ? 'rgba(0, 148, 50, 0.68)' : 'rgba(194, 54, 22, 0.70)';
      borderCol = positive ? '#7bed9f' : '#ff6b81';
      label = g.value >= 0 ? `+${g.value}` : `${g.value}`;
      sublabel = positive ? 'SQUAD' : 'SHOOT!';
    }

    if (g.flashTimer > 0) {
      fillTop = 'rgba(255, 255, 255, 0.92)';
      fillBot = 'rgba(255, 255, 255, 0.75)';
    }

    // Translucent glass panel
    const grad = ctx.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, fillTop);
    grad.addColorStop(1, fillBot);

    ctx.save();
    this._roundRect(ctx, x, y, drawW, h, Math.max(4, 12 * pCenter.scale));
    ctx.fillStyle = grad;
    ctx.fill();

    // Diagonal glass sheen
    ctx.clip();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.beginPath();
    ctx.moveTo(x - 10, y + h * 0.4);
    ctx.lineTo(x + drawW * 0.65, y - 10);
    ctx.lineTo(x + drawW * 0.95, y - 10);
    ctx.lineTo(x + drawW * 0.25, y + h * 0.7);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Glowing border & side posts
    ctx.strokeStyle = borderCol;
    ctx.lineWidth = Math.max(2, 4.5 * pCenter.scale);
    this._roundRect(ctx, x, y, drawW, h, Math.max(4, 12 * pCenter.scale));
    ctx.stroke();

    const postW = Math.max(3, 8 * pCenter.scale);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x - postW * 0.4, y - 4 * pCenter.scale, postW, h + 6 * pCenter.scale);
    ctx.fillRect(x + drawW - postW * 0.6, y - 4 * pCenter.scale, postW, h + 6 * pCenter.scale);

    // Bold gate value text
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const fontSize = Math.max(12, Math.round(38 * pCenter.scale * g.popScale));
    ctx.font = `900 ${fontSize}px system-ui, -apple-system, sans-serif`;
    ctx.lineWidth = Math.max(2, 5 * pCenter.scale);
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.strokeText(label, pCenter.sx, y + h * 0.44);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(label, pCenter.sx, y + h * 0.44);

    // Sub-label pill
    const subSize = Math.max(8, Math.round(14 * pCenter.scale));
    ctx.font = `800 ${subSize}px system-ui, -apple-system, sans-serif`;
    ctx.strokeText(sublabel, pCenter.sx, y + h * 0.79);
    ctx.fillStyle = '#fff9db';
    ctx.fillText(sublabel, pCenter.sx, y + h * 0.79);
  }

  _drawBarricade(ctx, bar) {
    const pL = project(bar.x - bar.width * 0.48, bar.z);
    const pR = project(bar.x + bar.width * 0.48, bar.z);
    const pC = project(bar.x, bar.z);
    const w = pR.sx - pL.sx;
    const h = 68 * pC.scale;
    const x = pC.sx - w * 0.5;
    const y = pC.sy - h;

    // Stacked rubber tires behind concrete wall
    const tireR = 14 * pC.scale;
    ctx.fillStyle = bar.flashTimer > 0 ? '#ffffff' : '#222f3e';
    for (let t = 0; t < 3; t++) {
      const tx = x + w * (0.22 + t * 0.28);
      ctx.beginPath();
      ctx.ellipse(tx, y + 6 * pC.scale, tireR, tireR * 0.65, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#576574';
      ctx.lineWidth = Math.max(1, 2.5 * pC.scale);
      ctx.stroke();
    }

    // Concrete jersey barrier body
    ctx.fillStyle = bar.flashTimer > 0 ? '#ffffff' : '#95a5a6';
    this._roundRect(ctx, x, y + h * 0.22, w, h * 0.78, Math.max(3, 8 * pC.scale));
    ctx.fill();

    // Top yellow-black hazard stripe bar
    ctx.fillStyle = bar.flashTimer > 0 ? '#ffffff' : '#f9ca24';
    ctx.fillRect(x + 2, y + h * 0.24, w - 4, h * 0.2);

    ctx.fillStyle = '#2d3436';
    const stripes = 5;
    const sw = (w - 4) / (stripes * 2);
    for (let i = 0; i < stripes; i++) {
      ctx.fillRect(x + 2 + i * sw * 2, y + h * 0.24, sw, h * 0.2);
    }

    // Outline
    ctx.strokeStyle = '#2f3542';
    ctx.lineWidth = Math.max(1.5, 3 * pC.scale);
    this._roundRect(ctx, x, y + h * 0.22, w, h * 0.78, Math.max(3, 8 * pC.scale));
    ctx.stroke();

    // Live HP Pill Counter
    const hpText = `${Math.ceil(bar.hp)}`;
    const fontSize = Math.max(10, Math.round(22 * pC.scale));
    ctx.font = `900 ${fontSize}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = Math.max(2, 4 * pC.scale);
    ctx.strokeStyle = '#000000';
    ctx.strokeText(hpText, pC.sx, y + h * 0.68);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(hpText, pC.sx, y + h * 0.68);
  }

  _drawReward(ctx, engine, r) {
    const p = project(r.x, r.z);
    const s = p.scale;
    const bob = Math.sin(engine.time * 5 + r.bobPhase) * 9 * s;
    const cy = p.sy - 66 * s + bob;

    const rw = r.reward;
    let bg = '#ffd32a';
    let glow = 'rgba(255, 211, 42, 0.55)';
    let icon = '🪙';
    let label = `+${rw.amount}`;

    if (rw.type === 'weapon') {
      const wp = WEAPONS[rw.weaponId] || WEAPONS.rifle;
      bg = '#00d2d3';
      glow = 'rgba(0, 245, 255, 0.6)';
      icon = wp.icon;
      label = wp.shortName;
    } else if (rw.type === 'powerup') {
      const pu = POWERUPS[rw.powerupId] || POWERUPS.overdrive;
      bg = pu.color;
      glow = 'rgba(255, 200, 50, 0.65)';
      icon = pu.icon;
      label = pu.shortName;
    }

    // Glowing halo
    const rad = 28 * s;
    const halo = ctx.createRadialGradient(p.sx, cy, rad * 0.2, p.sx, cy, rad * 1.6);
    halo.addColorStop(0, glow);
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(p.sx, cy, rad * 1.6, 0, Math.PI * 2);
    ctx.fill();

    // Glossy crate / orb
    ctx.fillStyle = bg;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(1.5, 3 * s);
    this._roundRect(ctx, p.sx - rad * 0.85, cy - rad * 0.85, rad * 1.7, rad * 1.7, 9 * s);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `900 ${Math.max(10, Math.round(24 * s))}px system-ui, sans-serif`;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(icon, p.sx, cy);

    ctx.font = `800 ${Math.max(8, Math.round(12 * s))}px system-ui, sans-serif`;
    ctx.strokeStyle = 'rgba(0,0,0,0.75)';
    ctx.lineWidth = Math.max(1.5, 3 * s);
    ctx.strokeText(label, p.sx, cy + rad * 1.15);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(label, p.sx, cy + rad * 1.15);
  }

  _drawEnemy(ctx, engine, e) {
    const def = ENEMIES[e.typeId] || ENEMIES.shambler;
    const p = project(e.x, e.z);
    const s = p.scale * def.scale;
    const hop = Math.abs(Math.sin(e.age * (e.typeId === 'sprinter' ? 14 : 8) + e.phase)) * 6 * s;

    const cx = p.sx;
    const footY = p.sy;

    // Ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.beginPath();
    ctx.ellipse(cx, footY + 2 * s, 16 * s, 6 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    const bodyCol = e.flashTimer > 0 ? '#ffffff' : e.chillTimer > 0 ? '#48dbfb' : def.bodyColor;
    const headCol = e.flashTimer > 0 ? '#ffffff' : e.chillTimer > 0 ? '#c7ecee' : def.headColor;
    const accentCol = e.flashTimer > 0 ? '#ffffff' : def.accentColor;

    // Legs
    ctx.fillStyle = accentCol;
    const legSwing = Math.sin(e.age * 10 + e.phase) * 4 * s;
    ctx.fillRect(cx - 9 * s, footY - 16 * s + legSwing * 0.5, 6 * s, 16 * s);
    ctx.fillRect(cx + 3 * s, footY - 16 * s - legSwing * 0.5, 6 * s, 16 * s);

    // Torso
    const torsoW = 24 * s;
    const torsoH = 24 * s;
    const torsoY = footY - 38 * s - hop;
    ctx.fillStyle = bodyCol;
    this._roundRect(ctx, cx - torsoW * 0.5, torsoY, torsoW, torsoH, 6 * s);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.lineWidth = Math.max(1, 2 * s);
    ctx.stroke();

    // Type-specific silhouettes
    if (e.typeId === 'brute') {
      // Heavy steel shoulder pads
      ctx.fillStyle = e.flashTimer > 0 ? '#ffffff' : '#576574';
      ctx.beginPath();
      ctx.arc(cx - 15 * s, torsoY + 6 * s, 9 * s, 0, Math.PI * 2);
      ctx.arc(cx + 15 * s, torsoY + 6 * s, 9 * s, 0, Math.PI * 2);
      ctx.fill();
    } else if (e.typeId === 'bomber') {
      // Glowing pulsing toxic sacs
      const pulse = 1 + Math.sin(engine.time * 12 + e.phase) * 0.16;
      ctx.fillStyle = e.flashTimer > 0 ? '#ffffff' : '#eaff00';
      ctx.beginPath();
      ctx.arc(cx - 12 * s, torsoY + 6 * s, 7.5 * s * pulse, 0, Math.PI * 2);
      ctx.arc(cx + 12 * s, torsoY + 6 * s, 7.5 * s * pulse, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Outstretched zombie arms
      ctx.fillStyle = bodyCol;
      ctx.fillRect(cx - 17 * s, torsoY + 4 * s, 6 * s, 13 * s);
      ctx.fillRect(cx + 11 * s, torsoY + 4 * s, 6 * s, 13 * s);
    }

    // Head
    const headR = 11.5 * s;
    const headY = torsoY - 8 * s;
    ctx.fillStyle = headCol;
    ctx.beginPath();
    ctx.arc(cx, headY, headR, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.stroke();

    // Glowing menacing eyes
    ctx.fillStyle = e.typeId === 'bomber' ? '#009432' : '#ff2e63';
    ctx.beginPath();
    ctx.arc(cx - 4 * s, headY - 1 * s, 2.5 * s, 0, Math.PI * 2);
    ctx.arc(cx + 4 * s, headY - 1 * s, 2.5 * s, 0, Math.PI * 2);
    ctx.fill();

    // Mini HP bar for Brutes or damaged enemies
    if (e.hp < e.maxHp || e.typeId === 'brute') {
      const bw = 30 * s;
      const bh = Math.max(3, 5 * s);
      const bx = cx - bw * 0.5;
      const by = headY - headR - 10 * s;
      ctx.fillStyle = 'rgba(0,0,0,0.65)';
      ctx.fillRect(bx, by, bw, bh);
      ctx.fillStyle = e.chillTimer > 0 ? '#00f5ff' : '#ff4757';
      ctx.fillRect(bx + 1, by + 1, Math.max(0, (bw - 2) * (e.hp / e.maxHp)), bh - 2);
    }
  }

  _drawBoss(ctx, engine, boss) {
    const p = project(boss.x, boss.z);
    const s = p.scale * 2.55;
    const bounce = Math.abs(Math.sin(boss.age * 4.5)) * 8 * s;
    const slamLift = boss.slamAnim > 0 ? Math.sin((boss.slamAnim / 0.4) * Math.PI) * 26 * s : 0;

    const cx = p.sx;
    const footY = p.sy;

    // Massive shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.beginPath();
    ctx.ellipse(cx, footY + 4 * s, 32 * s, 11 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    const pri = boss.flashTimer > 0 ? '#ffffff' : boss.chillTimer > 0 ? '#48dbfb' : boss.primaryColor;
    const sec = boss.flashTimer > 0 ? '#ffffff' : boss.secondaryColor;
    const acc = boss.flashTimer > 0 ? '#ffffff' : boss.accentColor;

    // Legs
    ctx.fillStyle = '#222f3e';
    ctx.fillRect(cx - 19 * s, footY - 26 * s, 14 * s, 26 * s);
    ctx.fillRect(cx + 5 * s, footY - 26 * s, 14 * s, 26 * s);

    // Armored Torso
    const torsoY = footY - 68 * s - bounce - slamLift;
    ctx.fillStyle = pri;
    this._roundRect(ctx, cx - 28 * s, torsoY, 56 * s, 46 * s, 10 * s);
    ctx.fill();
    ctx.strokeStyle = '#1e272e';
    ctx.lineWidth = Math.max(2, 3 * s);
    ctx.stroke();

    // Chest reactor / armor plates
    ctx.fillStyle = sec;
    this._roundRect(ctx, cx - 14 * s, torsoY + 11 * s, 28 * s, 18 * s, 5 * s);
    ctx.fill();

    // Giant Shoulders & Boss-Style Weapons
    ctx.fillStyle = acc;
    ctx.beginPath();
    ctx.arc(cx - 30 * s, torsoY + 12 * s, 13 * s, 0, Math.PI * 2);
    ctx.arc(cx + 30 * s, torsoY + 12 * s, 13 * s, 0, Math.PI * 2);
    ctx.fill();

    if (boss.style === 'batBrute') {
      // Giant spiked bat held on right side
      ctx.save();
      ctx.translate(cx + 34 * s, torsoY + 16 * s);
      ctx.rotate(-0.45 + (boss.slamAnim > 0 ? 1.1 : 0));
      ctx.fillStyle = '#c23616';
      this._roundRect(ctx, -5 * s, -48 * s, 11 * s, 54 * s, 4 * s);
      ctx.fill();
      ctx.fillStyle = '#ffdd59';
      ctx.fillRect(-7 * s, -42 * s, 15 * s, 5 * s);
      ctx.fillRect(-7 * s, -28 * s, 15 * s, 5 * s);
      ctx.restore();
    } else if (boss.style === 'juggernaut') {
      // Heavy riot shield on left arm
      ctx.fillStyle = '#34495e';
      ctx.strokeStyle = sec;
      ctx.lineWidth = Math.max(2, 3 * s);
      this._roundRect(ctx, cx - 46 * s, torsoY + 4 * s, 20 * s, 44 * s, 5 * s);
      ctx.fill();
      ctx.stroke();
    } else if (boss.style === 'toxicGoliath') {
      // Glowing bubbling acid vats on shoulders
      const pulse = 1 + Math.sin(engine.time * 10) * 0.14;
      ctx.fillStyle = '#eaff00';
      ctx.beginPath();
      ctx.arc(cx - 26 * s, torsoY - 4 * s, 11 * s * pulse, 0, Math.PI * 2);
      ctx.arc(cx + 26 * s, torsoY - 4 * s, 11 * s * pulse, 0, Math.PI * 2);
      ctx.fill();
    } else if (boss.style === 'cyberMech') {
      // Twin shoulder plasma cannons
      ctx.fillStyle = '#222f3e';
      ctx.fillRect(cx - 42 * s, torsoY - 12 * s, 12 * s, 24 * s);
      ctx.fillRect(cx + 30 * s, torsoY - 12 * s, 12 * s, 24 * s);
      ctx.fillStyle = sec;
      ctx.beginPath();
      ctx.arc(cx - 36 * s, torsoY - 12 * s, 6 * s, 0, Math.PI * 2);
      ctx.arc(cx + 36 * s, torsoY - 12 * s, 6 * s, 0, Math.PI * 2);
      ctx.fill();
    }

    // Head / Helmet
    const headY = torsoY - 14 * s;
    ctx.fillStyle = pri;
    this._roundRect(ctx, cx - 18 * s, headY - 14 * s, 36 * s, 28 * s, 10 * s);
    ctx.fill();
    ctx.strokeStyle = '#1e272e';
    ctx.stroke();

    // Glowing Visor / Eyes
    ctx.fillStyle = sec;
    this._roundRect(ctx, cx - 12 * s, headY - 4 * s, 24 * s, 8 * s, 3 * s);
    ctx.fill();
  }

  _drawBossHazard(ctx, h) {
    const pL = project(h.x - h.width * 0.5, h.z);
    const pR = project(h.x + h.width * 0.5, h.z);
    const pC = project(h.x, h.z);
    const w = pR.sx - pL.sx;
    const hh = 26 * pC.scale;

    ctx.fillStyle = h.color;
    this._roundRect(ctx, pC.sx - w * 0.5, pC.sy - hh, w, hh, 10 * pC.scale);
    ctx.fill();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(2, 4 * pC.scale);
    ctx.stroke();
  }

  _drawBeamsAndBullets(ctx, engine) {
    // Piercing Rail Laser beams
    for (const beam of engine.beams) {
      const alpha = beam.life / beam.maxLife;
      const p1 = project(beam.x, beam.zStart);
      const p2 = project(beam.x, beam.zEnd);

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = beam.glow;
      ctx.lineWidth = 18 * alpha;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p1.sx, p1.sy - 24 * p1.scale);
      ctx.lineTo(p2.sx, p2.sy - 8 * p2.scale);
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 6 * alpha;
      ctx.beginPath();
      ctx.moveTo(p1.sx, p1.sy - 24 * p1.scale);
      ctx.lineTo(p2.sx, p2.sy - 8 * p2.scale);
      ctx.stroke();
      ctx.restore();
    }

    // Combat Drone auto-targeting laser
    if (engine.droneLaser) {
      const dl = engine.droneLaser;
      const p1 = project(dl.fromX, dl.fromZ);
      const p2 = project(dl.toX, dl.toZ);
      ctx.save();
      ctx.strokeStyle = '#2ed573';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(p1.sx, p1.sy - 72 * p1.scale);
      ctx.lineTo(p2.sx, p2.sy - 20 * p2.scale);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.restore();
    }

    // Active projectiles for Rifle, SMG, Shotgun, Plasma, Frost
    for (const b of engine.bullets) {
      const p = project(b.x, b.z);
      const s = Math.max(0.35, p.scale);
      const cy = p.sy - 24 * s;

      if (b.weaponId === 'plasma') {
        const r = 11 * s;
        const grad = ctx.createRadialGradient(p.sx, cy, r * 0.2, p.sx, cy, r * 1.6);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.45, b.color);
        grad.addColorStop(1, 'rgba(30, 144, 255, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.sx, cy, r * 1.6, 0, Math.PI * 2);
        ctx.fill();
      } else if (b.weaponId === 'frost') {
        // Crystalline cyan diamond bolt
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.moveTo(p.sx, cy - 12 * s);
        ctx.lineTo(p.sx + 6 * s, cy);
        ctx.lineTo(p.sx, cy + 10 * s);
        ctx.lineTo(p.sx - 6 * s, cy);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(p.sx, cy - 2 * s, 2.6 * s, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Crisp tracer rounds (Rifle / SMG / Shotgun)
        const len = (b.weaponId === 'shotgun' ? 14 : 20) * s;
        const wid = (b.weaponId === 'shotgun' ? 4.8 : 4.2) * s;
        ctx.strokeStyle = b.glow;
        ctx.lineWidth = wid * 1.9;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p.sx, cy);
        ctx.lineTo(p.sx - b.vx * 8 * s, cy + len);
        ctx.stroke();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = wid * 0.85;
        ctx.beginPath();
        ctx.moveTo(p.sx, cy);
        ctx.lineTo(p.sx - b.vx * 6 * s, cy + len * 0.7);
        ctx.stroke();
      }
    }
  }

  _drawPlayerSquad(ctx, engine) {
    if (engine.squadCount <= 0) return;

    const offsets = getSquadSpiralOffsets(engine.squadCount);
    const soldiers = offsets.map((off, idx) => ({
      x: Math.max(-0.92, Math.min(0.92, engine.playerX + off.dx)),
      z: 0.0 + off.dz,
      idx,
    }));

    // Sort back-to-front so front soldiers overlap rear soldiers cleanly
    soldiers.sort((a, b) => b.z - a.z);

    const overdrive = engine.powerups.overdrive > 0;
    const flash = engine.muzzleFlashTimer > 0 && engine.state === 'playing';

    for (const sol of soldiers) {
      this._drawSoldier(ctx, engine, sol.x, sol.z, sol.idx, flash, overdrive);
    }

    const centerP = project(engine.playerX, 0.0);

    // Energy Shield glowing bubble around the squad
    if (engine.powerups.shield > 0) {
      const shieldRadius = 56 + Math.min(48, Math.sqrt(engine.squadCount) * 8);
      const pulse = 1 + Math.sin(engine.time * 8) * 0.03;
      const r = shieldRadius * pulse;

      ctx.save();
      const sGrad = ctx.createRadialGradient(
        centerP.sx,
        centerP.sy - 26,
        r * 0.4,
        centerP.sx,
        centerP.sy - 26,
        r
      );
      sGrad.addColorStop(0, 'rgba(0, 245, 255, 0.05)');
      sGrad.addColorStop(0.8, engine.shieldFlashTimer > 0 ? 'rgba(255,255,255,0.45)' : 'rgba(0, 210, 211, 0.25)');
      sGrad.addColorStop(1, 'rgba(129, 236, 236, 0.72)');

      ctx.fillStyle = sGrad;
      ctx.beginPath();
      ctx.ellipse(centerP.sx, centerP.sy - 22, r, r * 0.68, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#81ecec';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    }

    // Hovering Combat Drone above squad
    if (engine.powerups.drone > 0) {
      const dp = project(engine.dronePos.x, engine.dronePos.z);
      const dy = dp.sy - 82 + Math.sin(engine.time * 7) * 5;

      // Rotor glow
      ctx.fillStyle = 'rgba(46, 213, 115, 0.35)';
      ctx.beginPath();
      ctx.ellipse(dp.sx - 18, dy - 7, 12, 4, 0, 0, Math.PI * 2);
      ctx.ellipse(dp.sx + 18, dy - 7, 12, 4, 0, 0, Math.PI * 2);
      ctx.fill();

      // Drone body
      ctx.fillStyle = '#2f3542';
      ctx.strokeStyle = '#2ed573';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(dp.sx, dy, 16, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Glowing targeting eye
      ctx.fillStyle = '#7bed9f';
      ctx.beginPath();
      ctx.arc(dp.sx, dy, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Bold glossy numeric Squad Badge floating cleanly above the group
    const badgeY = centerP.sy - 72 - Math.min(26, Math.sqrt(engine.squadCount) * 3.5);
    const badgeText = `${engine.squadCount}`;
    const badgeW = Math.max(54, badgeText.length * 16 + 26);
    const badgeH = 30;

    ctx.save();
    ctx.fillStyle = overdrive ? '#ffb703' : '#1e90ff';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    this._roundRect(ctx, centerP.sx - badgeW * 0.5, badgeY - badgeH * 0.5, badgeW, badgeH, 15);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 18px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(badgeText, centerP.sx, badgeY + 1);
    ctx.restore();
  }

  _drawSoldier(ctx, engine, x, z, idx, muzzleFlash, overdrive) {
    const p = project(x, z);
    const s = p.scale * 0.86;
    const cx = p.sx;
    const footY = p.sy;
    const bob = Math.abs(Math.sin(engine.time * 13 + idx * 1.1)) * 3.5 * s;

    // Ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.beginPath();
    ctx.ellipse(cx, footY + 1 * s, 10 * s, 4 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    // Boots / Legs
    ctx.fillStyle = '#1e272e';
    ctx.fillRect(cx - 6 * s, footY - 12 * s, 4.5 * s, 12 * s);
    ctx.fillRect(cx + 1.5 * s, footY - 12 * s, 4.5 * s, 12 * s);

    // Tactical Blue Armor Torso
    const torsoY = footY - 29 * s - bob;
    ctx.fillStyle = overdrive ? '#ffa502' : '#2e86de';
    this._roundRect(ctx, cx - 9 * s, torsoY, 18 * s, 18 * s, 4 * s);
    ctx.fill();

    // Vest strap
    ctx.fillStyle = '#1b4f72';
    ctx.fillRect(cx - 7 * s, torsoY + 3 * s, 14 * s, 6 * s);

    // Tactical Helmet
    const headY = torsoY - 7 * s;
    ctx.fillStyle = '#3498db';
    ctx.beginPath();
    ctx.arc(cx, headY, 8 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1b4f72';
    ctx.lineWidth = Math.max(1, 1.5 * s);
    ctx.stroke();

    // Bright cyan helmet rim / visor glint
    ctx.fillStyle = '#81ecec';
    ctx.fillRect(cx - 5 * s, headY - 4 * s, 10 * s, 3 * s);

    // Forward-pointed rifle barrel
    ctx.fillStyle = '#222f3e';
    ctx.fillRect(cx + 5 * s, torsoY - 5 * s, 4 * s, 14 * s);

    // Muzzle flash on front-row soldiers
    if (muzzleFlash && idx % 3 === 0) {
      ctx.fillStyle = overdrive ? '#ffe066' : '#ffdd59';
      ctx.beginPath();
      ctx.arc(cx + 7 * s, torsoY - 9 * s, (overdrive ? 7 : 5) * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(cx + 7 * s, torsoY - 9 * s, 2.5 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _drawRingsAndParticles(ctx, engine, pal) {
    // Stage ambient atmosphere particles (snow, embers, leaves, sparks)
    for (const ap of engine.ambientParticles) {
      if (pal.particleType === 'embers') {
        ctx.fillStyle = 'rgba(255, 165, 2, 0.78)';
        ctx.beginPath();
        ctx.arc(ap.x, ap.y, ap.size * 0.75, 0, Math.PI * 2);
        ctx.fill();
      } else if (pal.particleType === 'snow') {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.beginPath();
        ctx.arc(ap.x, ap.y, ap.size * 0.8, 0, Math.PI * 2);
        ctx.fill();
      } else if (pal.particleType === 'leaves') {
        ctx.fillStyle = 'rgba(186, 220, 88, 0.75)';
        ctx.fillRect(ap.x, ap.y, ap.size * 1.4, ap.size * 0.8);
      } else if (pal.particleType === 'neon' || pal.particleType === 'sparks') {
        ctx.fillStyle = 'rgba(0, 245, 255, 0.55)';
        ctx.fillRect(ap.x, ap.y, 2, ap.size * 2.2);
      }
    }

    // Expanding AoE shockwave rings
    for (const r of engine.rings) {
      const pct = 1 - r.life / r.maxLife;
      const rad = Math.max(4, r.maxRadius * pct);
      ctx.save();
      ctx.globalAlpha = (1 - pct) * 0.85;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 6 * (1 - pct) + 1;
      ctx.beginPath();
      ctx.ellipse(r.sx, r.sy, rad, rad * 0.65, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Combat particle bursts
    for (const p of engine.particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.sx, p.sy, p.size * (0.4 + 0.6 * alpha), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  _drawFloatingTexts(ctx, engine) {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const f of engine.floatingTexts) {
      const alpha = Math.min(1, (f.life / f.maxLife) * 1.4);
      ctx.save();
      ctx.globalAlpha = alpha;
      const size = Math.round(20 * f.scale);
      ctx.font = `900 ${size}px system-ui, -apple-system, sans-serif`;
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.75)';
      ctx.strokeText(f.text, f.sx, f.sy);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.sx, f.sy);
      ctx.restore();
    }
  }

  _roundRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h - radius);
    ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    ctx.lineTo(x + radius, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }
}
