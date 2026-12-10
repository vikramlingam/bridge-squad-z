// Clean, vibrant, arcade-grade 2.5D bridge renderer for 12 worlds, 10 weapons, 6 enemies & flying coins

import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  PERSPECTIVE,
  WEAPONS,
  POWERUPS,
  ENEMIES,
} from './config.js?v=4';
import { project, getSquadSpiralOffsets } from './engine.js?v=4';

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

    if (engine.shakeTime > 0 && engine.shakeIntensity > 0) {
      const mag = engine.shakeIntensity * Math.min(1, engine.shakeTime * 4);
      ctx.translate((Math.random() - 0.5) * 2 * mag, (Math.random() - 0.5) * 2 * mag);
    }

    const pal = engine.stageConfig.palette;

    this._drawSkyAndHorizon(ctx, engine, pal);
    this._drawTerrainBelow(ctx, engine, pal);
    this._drawBridge(ctx, engine, pal);
    this._drawHorizonMist(ctx, pal);
    this._drawTelegraphs(ctx, engine);
    this._drawEntitiesSorted(ctx, engine);
    this._drawBeamsAndBullets(ctx, engine);
    this._drawPlayerSquad(ctx, engine);
    this._drawRingsAndParticles(ctx, engine, pal);
    this._drawFlyingCoins(ctx, engine);
    this._drawFloatingTexts(ctx, engine);

    // Subtle kill-streak badge in top-right canvas corner when >= 5x
    if (engine.state === 'playing' && engine.streak >= 5) {
      this._drawStreakBadge(ctx, engine);
    }

    if (engine.damageFlashTimer > 0) {
      const alpha = (engine.damageFlashTimer / 0.16) * 0.22;
      const vGrad = ctx.createRadialGradient(
        CANVAS_WIDTH * 0.5,
        CANVAS_HEIGHT * 0.5,
        160,
        CANVAS_WIDTH * 0.5,
        CANVAS_HEIGHT * 0.5,
        540
      );
      vGrad.addColorStop(0, 'rgba(239, 68, 68, 0)');
      vGrad.addColorStop(1, `rgba(239, 68, 68, ${alpha.toFixed(3)})`);
      ctx.fillStyle = vGrad;
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    }

    ctx.restore();
  }

  _drawStreakBadge(ctx, engine) {
    const x = CANVAS_WIDTH - 68;
    const y = 132;
    const pulse = 1 + Math.sin(engine.time * 10) * 0.04;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    this._roundRect(ctx, -50, -16, 100, 32, 16);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fde047';
    ctx.font = '800 14px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${engine.streak}× STREAK`, 0, 1);
    ctx.restore();
  }

  _drawSkyAndHorizon(ctx, engine, pal) {
    const horizonY = PERSPECTIVE.horizonY;
    const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY + 10);
    skyGrad.addColorStop(0, pal.skyTop);
    skyGrad.addColorStop(0.55, pal.skyMid);
    skyGrad.addColorStop(1, pal.skyBottom);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, CANVAS_WIDTH, horizonY + 10);

    if (pal.accentTheme === 'orbital') {
      for (const ap of engine.ambientParticles) {
        const sy = (ap.y * 0.25) % (horizonY - 12);
        const tw = 0.35 + Math.abs(Math.sin(ap.phase)) * 0.65;
        ctx.fillStyle = `rgba(224, 242, 254, ${tw.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(ap.x, sy, Math.max(0.8, ap.size * 0.45), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.75)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(CANVAS_WIDTH * 0.5, horizonY + 340, 440, Math.PI * 1.18, Math.PI * 1.82);
      ctx.stroke();
    }

    const sunX = CANVAS_WIDTH * 0.5;
    const sunY = horizonY - 76;
    const sunR = pal.accentTheme === 'cyber' ? 50 : pal.accentTheme === 'orbital' ? 28 : 38;

    const glowGrad = ctx.createRadialGradient(sunX, sunY, sunR * 0.2, sunX, sunY, sunR * 2.7);
    glowGrad.addColorStop(0, pal.sunGlow);
    glowGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glowGrad;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR * 2.7, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = pal.sunColor;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
    ctx.fill();

    if (pal.accentTheme === 'cyber') {
      ctx.fillStyle = pal.skyMid;
      for (let i = 0; i < 4; i++) {
        ctx.fillRect(sunX - sunR - 2, sunY + 6 + i * 10, sunR * 2 + 4, 2.5 + i * 0.6);
      }
    }

    if (['suspension', 'frostArches', 'jungleArches', 'solar'].includes(pal.accentTheme)) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
      const drift = (engine.time * 8) % (CANVAS_WIDTH + 200);
      this._roundRect(ctx, ((drift + 50) % (CANVAS_WIDTH + 200)) - 100, 84, 92, 18, 9);
      ctx.fill();
      this._roundRect(ctx, ((drift + 310) % (CANVAS_WIDTH + 200)) - 100, 126, 76, 14, 7);
      ctx.fill();
      this._roundRect(ctx, ((drift + 470) % (CANVAS_WIDTH + 200)) - 100, 68, 64, 12, 6);
      ctx.fill();
    }

    ctx.fillStyle = pal.horizonColor;
    if (pal.accentTheme === 'cyber' || pal.accentTheme === 'neonPylons') {
      const buildings = [
        [0, 56, 58], [54, 94, 48], [98, 66, 46], [142, 104, 40],
        [360, 98, 44], [402, 74, 50], [450, 96, 52], [498, 64, 50],
      ];
      for (const [bx, bh, bw] of buildings) {
        ctx.fillStyle = pal.horizonColor;
        ctx.fillRect(bx, horizonY - bh, bw, bh + 4);
        ctx.fillStyle = pal.accentTheme === 'cyber' ? '#22d3ee' : '#fde047';
        ctx.globalAlpha = 0.4;
        ctx.fillRect(bx + 5, horizonY - bh + 5, bw - 10, 2.5);
        ctx.globalAlpha = 1;
      }
    } else if (pal.accentTheme === 'frostArches' || pal.accentTheme === 'sakura') {
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      ctx.lineTo(80, horizonY - 78);
      ctx.lineTo(165, horizonY - 24);
      ctx.lineTo(235, horizonY - 62);
      ctx.lineTo(315, horizonY - 22);
      ctx.lineTo(395, horizonY - 86);
      ctx.lineTo(475, horizonY - 36);
      ctx.lineTo(CANVAS_WIDTH, horizonY - 66);
      ctx.lineTo(CANVAS_WIDTH, horizonY + 4);
      ctx.lineTo(0, horizonY + 4);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
      ctx.beginPath();
      ctx.moveTo(80, horizonY - 78);
      ctx.lineTo(58, horizonY - 54);
      ctx.lineTo(100, horizonY - 56);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(395, horizonY - 86);
      ctx.lineTo(370, horizonY - 56);
      ctx.lineTo(418, horizonY - 58);
      ctx.closePath();
      ctx.fill();
    } else if (pal.accentTheme === 'lamps' || pal.accentTheme === 'solar') {
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      ctx.lineTo(0, horizonY - 64);
      ctx.lineTo(105, horizonY - 64);
      ctx.lineTo(138, horizonY - 26);
      ctx.lineTo(388, horizonY - 26);
      ctx.lineTo(418, horizonY - 70);
      ctx.lineTo(CANVAS_WIDTH, horizonY - 70);
      ctx.lineTo(CANVAS_WIDTH, horizonY + 4);
      ctx.closePath();
      ctx.fill();
    } else if (pal.accentTheme !== 'orbital') {
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      ctx.quadraticCurveTo(95, horizonY - 60, 198, horizonY - 10);
      ctx.quadraticCurveTo(270, horizonY + 8, 352, horizonY - 16);
      ctx.quadraticCurveTo(455, horizonY - 66, CANVAS_WIDTH, horizonY - 22);
      ctx.lineTo(CANVAS_WIDTH, horizonY + 4);
      ctx.lineTo(0, horizonY + 4);
      ctx.closePath();
      ctx.fill();
    }
  }

  _drawTerrainBelow(ctx, engine, pal) {
    const horizonY = PERSPECTIVE.horizonY;
    const grad = ctx.createLinearGradient(0, horizonY, 0, CANVAS_HEIGHT);
    grad.addColorStop(0, pal.waterTop);
    grad.addColorStop(1, pal.waterBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, horizonY, CANVAS_WIDTH, CANVAS_HEIGHT - horizonY);

    const rows = 14;
    for (let i = 0; i < rows; i++) {
      let z = (i / rows - engine.scrollOffset / rows) % 1;
      if (z < 0) z += 1;
      const p = project(0, z);

      if (pal.accentTheme === 'jungleArches') {
        const r = Math.max(6, 32 * p.scale + 8);
        ctx.fillStyle = i % 2 === 0 ? '#16a34a' : '#22c55e';
        ctx.beginPath();
        ctx.arc(p.sx - p.halfWidth - r * 0.9, p.sy, r, 0, Math.PI * 2);
        ctx.arc(p.sx + p.halfWidth + r * 0.9, p.sy, r, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.strokeStyle = pal.waterShimmer;
        ctx.lineWidth = Math.max(1.2, 3.8 * p.scale);
        const waveW = 46 * p.scale + 12;
        const offset = Math.sin(engine.time * 1.6 + i * 1.4) * 14 * p.scale;

        ctx.beginPath();
        ctx.moveTo(p.sx - p.halfWidth - waveW * 1.85 + offset, p.sy);
        ctx.lineTo(p.sx - p.halfWidth - waveW * 0.48 + offset, p.sy);
        ctx.moveTo(p.sx + p.halfWidth + waveW * 0.48 - offset, p.sy);
        ctx.lineTo(p.sx + p.halfWidth + waveW * 1.85 - offset, p.sy);
        ctx.stroke();
      }
    }
  }

  _drawBridge(ctx, engine, pal) {
    const farL = project(-1.07, 1.0);
    const farR = project(1.07, 1.0);
    const nearL = project(-1.07, -0.2);
    const nearR = project(1.07, -0.2);

    ctx.fillStyle = 'rgba(2, 6, 23, 0.3)';
    ctx.beginPath();
    ctx.moveTo(farL.sx - 6, farL.sy + 4);
    ctx.lineTo(farR.sx + 6, farR.sy + 4);
    ctx.lineTo(nearR.sx + 30, nearR.sy);
    ctx.lineTo(nearL.sx - 30, nearL.sy);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = pal.curbColor;
    ctx.beginPath();
    ctx.moveTo(farL.sx, farL.sy);
    ctx.lineTo(farR.sx, farR.sy);
    ctx.lineTo(nearR.sx, nearR.sy);
    ctx.lineTo(nearL.sx, nearL.sy);
    ctx.closePath();
    ctx.fill();

    const rFarL = project(-0.96, 1.0);
    const rFarR = project(0.96, 1.0);
    const rNearL = project(-0.96, -0.2);
    const rNearR = project(0.96, -0.2);

    const deckGrad = ctx.createLinearGradient(0, PERSPECTIVE.horizonY, 0, CANVAS_HEIGHT);
    deckGrad.addColorStop(0, pal.deckColor);
    deckGrad.addColorStop(1, '#1e293b');
    ctx.fillStyle = deckGrad;
    ctx.beginPath();
    ctx.moveTo(rFarL.sx, rFarL.sy);
    ctx.lineTo(rFarR.sx, rFarR.sy);
    ctx.lineTo(rNearR.sx, rNearR.sy);
    ctx.lineTo(rNearL.sx, rNearL.sy);
    ctx.closePath();
    ctx.fill();

    const segs = 12;
    for (let i = 0; i < segs; i++) {
      let zA = (i / segs - engine.scrollOffset / segs) % 1;
      if (zA < 0) zA += 1;
      const zB = Math.max(-0.18, zA - 0.042);

      for (const lx of [-0.33, 0.33]) {
        const p1 = project(lx, zA);
        const p2 = project(lx, zB);
        ctx.strokeStyle = pal.deckStripe;
        ctx.globalAlpha = 0.72;
        ctx.lineWidth = Math.max(1.4, 4.8 * p2.scale);
        ctx.beginPath();
        ctx.moveTo(p1.sx, p1.sy);
        ctx.lineTo(p2.sx, p2.sy);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      if (pal.accentTheme === 'hazard' && i % 2 === 0) {
        for (const [xa, xb] of [[-1.06, -0.96], [0.96, 1.06]]) {
          const c1 = project(xa, zA);
          const c2 = project(xb, zA);
          const c3 = project(xb, zB);
          const c4 = project(xa, zB);
          ctx.fillStyle = '#0f172a';
          ctx.beginPath();
          ctx.moveTo(c1.sx, c1.sy);
          ctx.lineTo(c2.sx, c2.sy);
          ctx.lineTo(c3.sx, c3.sy);
          ctx.lineTo(c4.sx, c4.sy);
          ctx.closePath();
          ctx.fill();
        }
      }
    }

    for (const side of [-1, 1]) {
      const topFar = project(side * 1.06, 1.0);
      const topNear = project(side * 1.06, -0.2);

      ctx.strokeStyle = pal.railColor;
      ctx.lineWidth = 7.5;
      ctx.beginPath();
      ctx.moveTo(topFar.sx, topFar.sy - 8);
      ctx.lineTo(topNear.sx, topNear.sy - 28);
      ctx.stroke();

      ctx.strokeStyle = pal.railHighlight;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(topFar.sx, topFar.sy - 11);
      ctx.lineTo(topNear.sx, topNear.sy - 32);
      ctx.stroke();
    }

    const propCount = 4;
    for (let i = 0; i < propCount; i++) {
      let z = (i / propCount - engine.scrollOffset / propCount) % 1;
      if (z < 0) z += 1;
      if (z < 0.04) continue;
      this._drawBridgeProp(ctx, pal, z);
    }
  }

  _drawBridgeProp(ctx, pal, z) {
    const pL = project(-1.11, z);
    const pR = project(1.11, z);
    const s = pL.scale;

    if (pal.accentTheme === 'suspension') {
      const h = 160 * s;
      const w = 14 * s;
      ctx.fillStyle = pal.towerColor;
      ctx.fillRect(pL.sx - w * 0.5, pL.sy - h, w, h);
      ctx.fillRect(pR.sx - w * 0.5, pR.sy - h, w, h);
      ctx.fillStyle = pal.railColor;
      ctx.fillRect(pL.sx - w * 0.5, pL.sy - h + 8 * s, pR.sx - pL.sx + w, 10 * s);
      ctx.strokeStyle = 'rgba(248, 113, 113, 0.5)';
      ctx.lineWidth = Math.max(1, 2 * s);
      ctx.beginPath();
      ctx.moveTo(pL.sx, pL.sy - h + 12 * s);
      ctx.lineTo(pL.sx - 24 * s, pL.sy);
      ctx.moveTo(pR.sx, pR.sy - h + 12 * s);
      ctx.lineTo(pR.sx + 24 * s, pR.sy);
      ctx.stroke();
    } else if (pal.accentTheme === 'lamps') {
      const h = 112 * s;
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = Math.max(1.8, 5 * s);
      ctx.beginPath();
      ctx.moveTo(pL.sx, pL.sy);
      ctx.lineTo(pL.sx, pL.sy - h);
      ctx.lineTo(pL.sx + 24 * s, pL.sy - h);
      ctx.moveTo(pR.sx, pR.sy);
      ctx.lineTo(pR.sx, pR.sy - h);
      ctx.lineTo(pR.sx - 24 * s, pR.sy - h);
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(pL.sx + 24 * s, pL.sy - h + 2 * s, Math.max(1.5, 5 * s), 0, Math.PI * 2);
      ctx.arc(pR.sx - 24 * s, pR.sy - h + 2 * s, Math.max(1.5, 5 * s), 0, Math.PI * 2);
      ctx.fill();
    } else if (pal.accentTheme === 'sakura') {
      const h = 138 * s;
      const w = 12 * s;
      ctx.fillStyle = pal.towerColor;
      ctx.fillRect(pL.sx - w * 0.5, pL.sy - h, w, h);
      ctx.fillRect(pR.sx - w * 0.5, pR.sy - h, w, h);
      ctx.fillStyle = pal.railColor;
      ctx.fillRect(pL.sx - w * 1.4, pL.sy - h, pR.sx - pL.sx + w * 2.8, 9 * s);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(pL.sx - w * 0.5, pL.sy - h + 20 * s, pR.sx - pL.sx + w, 4 * s);
    } else if (pal.accentTheme === 'solar') {
      const h = 95 * s;
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(pL.sx - 6 * s, pL.sy - h, 8 * s, h);
      ctx.fillRect(pR.sx - 2 * s, pR.sy - h, 8 * s, h);
      ctx.fillStyle = '#0284c7';
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = Math.max(1, 1.5 * s);
      ctx.fillRect(pL.sx - 34 * s, pL.sy - h - 6 * s, 42 * s, 14 * s);
      ctx.strokeRect(pL.sx - 34 * s, pL.sy - h - 6 * s, 42 * s, 14 * s);
      ctx.fillRect(pR.sx - 8 * s, pR.sy - h - 6 * s, 42 * s, 14 * s);
      ctx.strokeRect(pR.sx - 8 * s, pR.sy - h - 6 * s, 42 * s, 14 * s);
    } else if (pal.accentTheme === 'abyssal' || pal.accentTheme === 'frostArches' || pal.accentTheme === 'jungleArches') {
      const h = 126 * s;
      ctx.strokeStyle = pal.towerColor;
      ctx.lineWidth = Math.max(2, 8 * s);
      ctx.beginPath();
      ctx.moveTo(pL.sx, pL.sy);
      ctx.quadraticCurveTo(CANVAS_WIDTH * 0.5, pL.sy - h * 1.42, pR.sx, pR.sy);
      ctx.stroke();
      if (pal.accentTheme === 'abyssal') {
        ctx.strokeStyle = 'rgba(153, 246, 228, 0.45)';
        ctx.lineWidth = Math.max(1, 2.5 * s);
        ctx.stroke();
      }
    } else if (pal.accentTheme === 'orbital') {
      const h = 130 * s;
      const w = 10 * s;
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(pL.sx - w * 0.5, pL.sy - h, w, h);
      ctx.fillRect(pR.sx - w * 0.5, pR.sy - h, w, h);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(pL.sx - w * 0.2, pL.sy - h + 10 * s, w * 0.4, h - 18 * s);
      ctx.fillRect(pR.sx - w * 0.2, pR.sy - h + 10 * s, w * 0.4, h - 18 * s);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(pL.sx - w * 0.6, pL.sy - h, w * 1.2, 6 * s);
      ctx.fillRect(pR.sx - w * 0.6, pR.sy - h, w * 1.2, 6 * s);
    } else {
      const h = 115 * s;
      const w = 11 * s;
      ctx.fillStyle = pal.towerColor;
      ctx.fillRect(pL.sx - w * 0.5, pL.sy - h, w, h);
      ctx.fillRect(pR.sx - w * 0.5, pR.sy - h, w, h);
      ctx.fillStyle = pal.railHighlight;
      ctx.fillRect(pL.sx - w * 0.2, pL.sy - h + 6 * s, w * 0.4, h - 14 * s);
      ctx.fillRect(pR.sx - w * 0.2, pR.sy - h + 6 * s, w * 0.4, h - 14 * s);
    }
  }

  _drawHorizonMist(ctx, pal) {
    const hy = PERSPECTIVE.horizonY;
    const mist = ctx.createLinearGradient(0, hy - 14, 0, hy + 52);
    mist.addColorStop(0, 'rgba(255, 255, 255, 0)');
    mist.addColorStop(0.28, pal.fogColor || 'rgba(255, 255, 255, 0.3)');
    mist.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = mist;
    ctx.fillRect(0, hy - 14, CANVAS_WIDTH, 66);
  }

  _drawTelegraphs(ctx, engine) {
    for (const tg of engine.telegraphs) {
      const pulse = 0.24 + Math.abs(Math.sin(engine.time * 12)) * 0.3;
      const farL = project(tg.x - tg.width * 0.48, 0.56);
      const farR = project(tg.x + tg.width * 0.48, 0.56);
      const nearL = project(tg.x - tg.width * 0.48, -0.05);
      const nearR = project(tg.x + tg.width * 0.48, -0.05);

      ctx.fillStyle = `rgba(239, 68, 68, ${pulse.toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(farL.sx, farL.sy);
      ctx.lineTo(farR.sx, farR.sy);
      ctx.lineTo(nearR.sx, nearR.sy);
      ctx.lineTo(nearL.sx, nearL.sy);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(254, 202, 202, 0.85)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(farL.sx, farL.sy);
      ctx.lineTo(nearL.sx, nearL.sy);
      ctx.moveTo(farR.sx, farR.sy);
      ctx.lineTo(nearR.sx, nearR.sy);
      ctx.stroke();

      const mid = project(tg.x, 0.22);
      const cs = 16 * mid.scale;
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = Math.max(2, 3.8 * mid.scale);
      ctx.beginPath();
      ctx.moveTo(mid.sx - cs, mid.sy - cs * 0.5);
      ctx.lineTo(mid.sx, mid.sy + cs * 0.5);
      ctx.lineTo(mid.sx + cs, mid.sy - cs * 0.5);
      ctx.stroke();
    }
  }

  _drawEntitiesSorted(ctx, engine) {
    const items = [];
    for (const r of engine.rewards) if (!r.collected) items.push({ z: r.z, kind: 'reward', data: r });
    for (const bar of engine.barricades) if (!bar.destroyed) items.push({ z: bar.z, kind: 'barricade', data: bar });
    for (const g of engine.gates) if (!g.triggered) items.push({ z: g.z, kind: 'gate', data: g });
    for (const e of engine.enemies) if (!e.dead) items.push({ z: e.z, kind: 'enemy', data: e });
    for (const h of engine.bossHazards) items.push({ z: h.z, kind: 'hazard', data: h });
    if (engine.boss && !engine.boss.dead) items.push({ z: engine.boss.z, kind: 'boss', data: engine.boss });

    items.sort((a, b) => b.z - a.z);

    for (const item of items) {
      if (item.kind === 'reward') this._drawReward(ctx, engine, item.data);
      else if (item.kind === 'barricade') this._drawBarricade(ctx, item.data);
      else if (item.kind === 'gate') this._drawGate(ctx, item.data);
      else if (item.kind === 'enemy') this._drawEnemy(ctx, engine, item.data);
      else if (item.kind === 'hazard') this._drawBossHazard(ctx, item.data);
      else if (item.kind === 'boss') this._drawBoss(ctx, engine, item.data);
    }
  }

  _drawGate(ctx, g) {
    const pLeft = project(g.x - g.width * 0.5, g.z);
    const pRight = project(g.x + g.width * 0.5, g.z);
    const pCenter = project(g.x, g.z);
    const w = Math.max(16, pRight.sx - pLeft.sx);
    const h = Math.max(16, 110 * pCenter.scale * g.popScale);
    const drawW = w * g.popScale;
    const x = pCenter.sx - drawW * 0.5;
    const y = pCenter.sy - h;

    let accent, fillTop, fillBot, label, sublabel;

    if (g.kind === 'weapon') {
      const wp = WEAPONS[g.weaponId] || WEAPONS.rifle;
      accent = '#67e8f9';
      fillTop = 'rgba(6, 182, 212, 0.84)';
      fillBot = 'rgba(14, 116, 144, 0.78)';
      label = wp.shortName;
      sublabel = 'WEAPON';
    } else if (g.kind === 'powerup') {
      const pu = POWERUPS[g.powerupId] || POWERUPS.overdrive;
      accent = '#fde047';
      fillTop = 'rgba(245, 158, 11, 0.86)';
      fillBot = 'rgba(180, 83, 9, 0.78)';
      label = pu.tag;
      sublabel = 'BOOST';
    } else if (g.kind === 'mystery') {
      accent = '#e879f9';
      fillTop = 'rgba(168, 85, 247, 0.86)';
      fillBot = 'rgba(107, 33, 168, 0.8)';
      label = '?';
      sublabel = 'MYSTERY';
    } else if (g.kind === 'gold') {
      accent = '#fef08a';
      fillTop = 'rgba(250, 204, 21, 0.88)';
      fillBot = 'rgba(202, 138, 4, 0.8)';
      label = g.op === 'mul' ? `×${g.value}` : `+${g.value}`;
      sublabel = g.op === 'mul' ? 'MULTIPLY' : 'BONUS';
    } else {
      const positive = g.value >= 0;
      accent = positive ? '#86efac' : '#fca5a5';
      fillTop = positive ? 'rgba(34, 197, 94, 0.84)' : 'rgba(239, 68, 68, 0.86)';
      fillBot = positive ? 'rgba(21, 128, 61, 0.76)' : 'rgba(185, 28, 28, 0.78)';
      label = g.value >= 0 ? `+${g.value}` : `${g.value}`;
      sublabel = positive ? 'SQUAD' : 'SHOOT!';
    }

    if (g.flashTimer > 0) {
      fillTop = 'rgba(255, 255, 255, 0.94)';
      fillBot = 'rgba(255, 255, 255, 0.72)';
    }

    const rad = Math.max(4, 12 * pCenter.scale);
    const grad = ctx.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, fillTop);
    grad.addColorStop(1, fillBot);

    ctx.save();
    this._roundRect(ctx, x, y, drawW, h, rad);
    ctx.fillStyle = grad;
    ctx.fill();

    // Clean diagonal glass reflection
    ctx.clip();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.beginPath();
    ctx.moveTo(x - 10, y + h * 0.36);
    ctx.lineTo(x + drawW * 0.65, y - 10);
    ctx.lineTo(x + drawW * 0.92, y - 10);
    ctx.lineTo(x + drawW * 0.22, y + h * 0.68);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = accent;
    ctx.lineWidth = Math.max(1.8, 3.6 * pCenter.scale);
    this._roundRect(ctx, x, y, drawW, h, rad);
    ctx.stroke();

    const postW = Math.max(3, 7 * pCenter.scale);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x - postW * 0.45, y - 3 * pCenter.scale, postW, h + 5 * pCenter.scale);
    ctx.fillRect(x + drawW - postW * 0.55, y - 3 * pCenter.scale, postW, h + 5 * pCenter.scale);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const isLong = label.length > 4;
    const fontSize = Math.max(10, Math.round((isLong ? 21 : 36) * pCenter.scale * g.popScale));
    ctx.font = `900 ${fontSize}px Inter, system-ui, -apple-system, sans-serif`;
    ctx.lineWidth = Math.max(2, 4.5 * pCenter.scale);
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
    ctx.strokeText(label, pCenter.sx, y + h * 0.45);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(label, pCenter.sx, y + h * 0.45);

    const subSize = Math.max(7.5, Math.round(12.5 * pCenter.scale));
    ctx.font = `800 ${subSize}px Inter, system-ui, -apple-system, sans-serif`;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.fillText(sublabel, pCenter.sx, y + h * 0.78);
  }

  _drawBarricade(ctx, bar) {
    const pL = project(bar.x - bar.width * 0.48, bar.z);
    const pR = project(bar.x + bar.width * 0.48, bar.z);
    const pC = project(bar.x, bar.z);
    const w = Math.max(14, pR.sx - pL.sx);
    const h = Math.max(14, (bar.isCrate ? 72 : 64) * pC.scale);
    const x = pC.sx - w * 0.5;
    const y = pC.sy - h;

    if (bar.isCrate) {
      const grad = ctx.createLinearGradient(x, y, x, y + h);
      grad.addColorStop(0, bar.flashTimer > 0 ? '#ffffff' : '#0284c7');
      grad.addColorStop(1, bar.flashTimer > 0 ? '#ffffff' : '#1e3a8a');
      ctx.fillStyle = grad;
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = Math.max(1.5, 3 * pC.scale);
      this._roundRect(ctx, x, y, w, h, 9 * pC.scale);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.fillRect(x + 4 * pC.scale, y + 6 * pC.scale, w - 8 * pC.scale, 10 * pC.scale);
    } else {
      const tireR = Math.max(3, 13 * pC.scale);
      ctx.fillStyle = bar.flashTimer > 0 ? '#ffffff' : '#1e293b';
      for (let t = 0; t < 3; t++) {
        const tx = x + w * (0.22 + t * 0.28);
        ctx.beginPath();
        ctx.ellipse(tx, y + 6 * pC.scale, tireR, tireR * 0.6, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = bar.flashTimer > 0 ? '#ffffff' : '#94a3b8';
      this._roundRect(ctx, x, y + h * 0.2, w, h * 0.8, 7 * pC.scale);
      ctx.fill();

      ctx.fillStyle = bar.flashTimer > 0 ? '#ffffff' : '#facc15';
      ctx.fillRect(x + 2, y + h * 0.24, Math.max(2, w - 4), h * 0.18);
      ctx.fillStyle = '#0f172a';
      const stripes = 5;
      const sw = Math.max(1, (w - 4) / (stripes * 2));
      for (let i = 0; i < stripes; i++) {
        ctx.fillRect(x + 2 + i * sw * 2, y + h * 0.24, sw, h * 0.18);
      }

      ctx.strokeStyle = '#334155';
      ctx.lineWidth = Math.max(1.5, 2.8 * pC.scale);
      this._roundRect(ctx, x, y + h * 0.2, w, h * 0.8, 7 * pC.scale);
      ctx.stroke();
    }

    const hpText = `${Math.ceil(bar.hp)}`;
    const fontSize = Math.max(10, Math.round(21 * pC.scale));
    ctx.font = `900 ${fontSize}px Inter, system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = Math.max(2, 4 * pC.scale);
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.7)';
    ctx.strokeText(hpText, pC.sx, y + h * 0.68);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(hpText, pC.sx, y + h * 0.68);
  }

  _drawReward(ctx, engine, r) {
    const p = project(r.x, r.z);
    const s = p.scale;
    const bob = Math.sin(engine.time * 4.5 + r.bobPhase) * 7 * s;

    if (r.isCoinToken) {
      const cy = p.sy - 26 * s + bob * 0.7;
      const rad = Math.max(4, 14 * s);
      const spin = Math.max(0.32, Math.abs(Math.cos(engine.time * 4 + r.bobPhase)));

      ctx.fillStyle = 'rgba(250, 204, 21, 0.34)';
      ctx.beginPath();
      ctx.arc(p.sx, cy, rad * 1.55, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = Math.max(1.2, 2.4 * s);
      ctx.beginPath();
      ctx.ellipse(p.sx, cy, rad * spin, rad, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      return;
    }

    const cy = p.sy - 64 * s + bob;
    const rw = r.reward;
    let bg = '#facc15';
    let label = `+${rw.amount}`;
    let sub = 'COINS';

    if (rw.type === 'weapon') {
      const wp = WEAPONS[rw.weaponId] || WEAPONS.rifle;
      bg = '#06b6d4';
      label = wp.shortName;
      sub = 'GUN';
    } else if (rw.type === 'powerup') {
      const pu = POWERUPS[rw.powerupId] || POWERUPS.overdrive;
      bg = pu.color;
      label = pu.tag;
      sub = 'BOOST';
    }

    const rad = Math.max(8, 25 * s);
    const halo = ctx.createRadialGradient(p.sx, cy, rad * 0.2, p.sx, cy, rad * 1.75);
    halo.addColorStop(0, bg);
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save();
    ctx.globalAlpha = 0.52;
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(p.sx, cy, rad * 1.75, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = bg;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(1.5, 2.6 * s);
    this._roundRect(ctx, p.sx - rad * 1.15, cy - rad * 0.72, rad * 2.3, rad * 1.44, 9 * s);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `900 ${Math.max(8, Math.round((label.length > 5 ? 11.5 : 14) * s))}px Inter, system-ui, sans-serif`;
    ctx.fillStyle = '#0f172a';
    ctx.fillText(label, p.sx, cy - 3 * s);

    ctx.font = `800 ${Math.max(7, Math.round(9 * s))}px Inter, system-ui, sans-serif`;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    ctx.fillText(sub, p.sx, cy + 10 * s);
  }

  _drawEnemy(ctx, engine, e) {
    const def = ENEMIES[e.typeId] || ENEMIES.shambler;
    const p = project(e.x, e.z);
    const s = p.scale * def.scale * (e.hitScale || 1);
    const hop = Math.abs(Math.sin(e.age * (e.typeId === 'sprinter' || e.typeId === 'crawler' ? 12 : 7) + e.phase)) * 5 * s;

    const cx = p.sx;
    const footY = p.sy;

    ctx.fillStyle = 'rgba(2, 6, 23, 0.3)';
    ctx.beginPath();
    ctx.ellipse(cx, footY + 2 * s, Math.max(2, 15 * s), Math.max(1, 5.5 * s), 0, 0, Math.PI * 2);
    ctx.fill();

    const bodyCol = e.flashTimer > 0 ? '#ffffff' : e.chillTimer > 0 ? '#38bdf8' : def.bodyColor;
    const headCol = e.flashTimer > 0 ? '#ffffff' : e.chillTimer > 0 ? '#bae6fd' : def.headColor;
    const accentCol = e.flashTimer > 0 ? '#ffffff' : def.accentColor;

    ctx.fillStyle = accentCol;
    const legSwing = Math.sin(e.age * 9 + e.phase) * 3.5 * s;
    ctx.fillRect(cx - 8 * s, footY - 15 * s + legSwing * 0.5, 5.5 * s, 15 * s);
    ctx.fillRect(cx + 2.5 * s, footY - 15 * s - legSwing * 0.5, 5.5 * s, 15 * s);

    const torsoW = e.typeId === 'crawler' ? 28 * s : 23 * s;
    const torsoH = e.typeId === 'crawler' ? 17 * s : 23 * s;
    const torsoY = footY - (e.typeId === 'crawler' ? 28 : 37) * s - hop;

    ctx.fillStyle = bodyCol;
    this._roundRect(ctx, cx - torsoW * 0.5, torsoY, torsoW, torsoH, 6 * s);
    ctx.fill();

    if (e.typeId === 'brute') {
      ctx.fillStyle = e.flashTimer > 0 ? '#ffffff' : '#475569';
      ctx.beginPath();
      ctx.arc(cx - 14 * s, torsoY + 6 * s, Math.max(2, 8.5 * s), 0, Math.PI * 2);
      ctx.arc(cx + 14 * s, torsoY + 6 * s, Math.max(2, 8.5 * s), 0, Math.PI * 2);
      ctx.fill();
    } else if (e.typeId === 'rioter') {
      ctx.fillStyle = e.flashTimer > 0 ? '#ffffff' : '#1e293b';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = Math.max(1.2, 2.4 * s);
      this._roundRect(ctx, cx - 15 * s, torsoY - 2 * s, 30 * s, 26 * s, 5 * s);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(cx - 9 * s, torsoY + 4 * s, 18 * s, 4 * s);
    } else if (e.typeId === 'bomber') {
      const pulse = 1 + Math.sin(engine.time * 10 + e.phase) * 0.14;
      ctx.fillStyle = e.flashTimer > 0 ? '#ffffff' : '#ecfccb';
      ctx.beginPath();
      ctx.arc(cx - 12 * s, torsoY + 6 * s, Math.max(2, 7 * s * pulse), 0, Math.PI * 2);
      ctx.arc(cx + 12 * s, torsoY + 6 * s, Math.max(2, 7 * s * pulse), 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = bodyCol;
      ctx.fillRect(cx - 16 * s, torsoY + 4 * s, 5.5 * s, 12 * s);
      ctx.fillRect(cx + 10.5 * s, torsoY + 4 * s, 5.5 * s, 12 * s);
    }

    const headR = Math.max(2.5, 10.5 * s);
    const headY = torsoY - 8 * s;
    ctx.fillStyle = headCol;
    ctx.beginPath();
    ctx.arc(cx, headY, headR, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = e.typeId === 'bomber' ? '#14532d' : '#ff2e63';
    ctx.fillRect(cx - 6 * s, headY - 2 * s, 4 * s, 3 * s);
    ctx.fillRect(cx + 2 * s, headY - 2 * s, 4 * s, 3 * s);

    if (e.hp < e.maxHp || e.typeId === 'brute' || e.typeId === 'rioter') {
      const bw = 28 * s;
      const bh = Math.max(2.5, 4.5 * s);
      const bx = cx - bw * 0.5;
      const by = headY - headR - 9 * s;
      ctx.fillStyle = 'rgba(2, 6, 23, 0.72)';
      ctx.fillRect(bx, by, bw, bh);
      ctx.fillStyle = e.chillTimer > 0 ? '#38bdf8' : '#f43f5e';
      ctx.fillRect(bx, by, Math.max(0, bw * (e.hp / e.maxHp)), bh);
    }
  }

  _drawBoss(ctx, engine, boss) {
    const p = project(boss.x, boss.z);
    const s = p.scale * 2.55;
    const bounce = Math.abs(Math.sin(boss.age * 4)) * 7 * s;
    const slamLift = boss.slamAnim > 0 ? Math.sin((boss.slamAnim / 0.4) * Math.PI) * 24 * s : 0;

    const cx = p.sx;
    const footY = p.sy;

    ctx.fillStyle = 'rgba(2, 6, 23, 0.42)';
    ctx.beginPath();
    ctx.ellipse(cx, footY + 4 * s, Math.max(6, 32 * s), Math.max(3, 10 * s), 0, 0, Math.PI * 2);
    ctx.fill();

    // Pulsing crimson-gold ENRAGED aura in Phase 2 (< 50% HP)
    if (boss.enraged) {
      const auraR = Math.max(18, 46 * s * (1 + Math.sin(engine.time * 12) * 0.08));
      const aura = ctx.createRadialGradient(cx, footY - 40 * s, auraR * 0.25, cx, footY - 40 * s, auraR);
      aura.addColorStop(0, 'rgba(239, 68, 68, 0.48)');
      aura.addColorStop(0.7, 'rgba(250, 204, 21, 0.22)');
      aura.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, footY - 40 * s, auraR, 0, Math.PI * 2);
      ctx.fill();
    }

    const pri = boss.flashTimer > 0 ? '#ffffff' : boss.chillTimer > 0 ? '#38bdf8' : boss.primaryColor;
    const sec = boss.flashTimer > 0 ? '#ffffff' : boss.secondaryColor;
    const acc = boss.flashTimer > 0 ? '#ffffff' : boss.accentColor;

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(cx - 19 * s, footY - 26 * s, 13 * s, 26 * s);
    ctx.fillRect(cx + 6 * s, footY - 26 * s, 13 * s, 26 * s);

    const torsoY = footY - 68 * s - bounce - slamLift;
    ctx.fillStyle = pri;
    this._roundRect(ctx, cx - 28 * s, torsoY, 56 * s, 46 * s, 10 * s);
    ctx.fill();
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.8)';
    ctx.lineWidth = Math.max(1.5, 2.5 * s);
    ctx.stroke();

    ctx.fillStyle = sec;
    this._roundRect(ctx, cx - 14 * s, torsoY + 12 * s, 28 * s, 15 * s, 5 * s);
    ctx.fill();

    ctx.fillStyle = acc;
    ctx.beginPath();
    ctx.arc(cx - 30 * s, torsoY + 12 * s, Math.max(3, 12 * s), 0, Math.PI * 2);
    ctx.arc(cx + 30 * s, torsoY + 12 * s, Math.max(3, 12 * s), 0, Math.PI * 2);
    ctx.fill();

    if (boss.style === 'batBrute') {
      ctx.save();
      ctx.translate(cx + 34 * s, torsoY + 16 * s);
      ctx.rotate(-0.45 + (boss.slamAnim > 0 ? 1.1 : 0));
      ctx.fillStyle = '#b91c1c';
      this._roundRect(ctx, -5 * s, -48 * s, 10 * s, 54 * s, 4 * s);
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-7 * s, -42 * s, 14 * s, 4.5 * s);
      ctx.fillRect(-7 * s, -28 * s, 14 * s, 4.5 * s);
      ctx.restore();
    } else if (boss.style === 'juggernaut') {
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = sec;
      ctx.lineWidth = Math.max(1.5, 2.8 * s);
      this._roundRect(ctx, cx - 46 * s, torsoY + 4 * s, 20 * s, 44 * s, 5 * s);
      ctx.fill();
      ctx.stroke();
    } else if (boss.style === 'toxicGoliath') {
      const pulse = 1 + Math.sin(engine.time * 9) * 0.14;
      ctx.fillStyle = sec;
      ctx.beginPath();
      ctx.arc(cx - 26 * s, torsoY - 4 * s, Math.max(3, 10.5 * s * pulse), 0, Math.PI * 2);
      ctx.arc(cx + 26 * s, torsoY - 4 * s, Math.max(3, 10.5 * s * pulse), 0, Math.PI * 2);
      ctx.fill();
    } else if (boss.style === 'cyberMech') {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(cx - 42 * s, torsoY - 12 * s, 11 * s, 24 * s);
      ctx.fillRect(cx + 31 * s, torsoY - 12 * s, 11 * s, 24 * s);
      ctx.fillStyle = sec;
      ctx.beginPath();
      ctx.arc(cx - 36.5 * s, torsoY - 12 * s, Math.max(2, 5.5 * s), 0, Math.PI * 2);
      ctx.arc(cx + 36.5 * s, torsoY - 12 * s, Math.max(2, 5.5 * s), 0, Math.PI * 2);
      ctx.fill();
    }

    const headY = torsoY - 14 * s;
    ctx.fillStyle = pri;
    this._roundRect(ctx, cx - 18 * s, headY - 13 * s, 36 * s, 26 * s, 9 * s);
    ctx.fill();
    ctx.fillStyle = sec;
    this._roundRect(ctx, cx - 12 * s, headY - 3 * s, 24 * s, 6.5 * s, 3 * s);
    ctx.fill();
  }

  _drawBossHazard(ctx, h) {
    const pL = project(h.x - h.width * 0.5, h.z);
    const pR = project(h.x + h.width * 0.5, h.z);
    const pC = project(h.x, h.z);
    const w = Math.max(12, pR.sx - pL.sx);

    if (h.isOrb) {
      const r = Math.max(8, 22 * pC.scale);
      const grad = ctx.createRadialGradient(pC.sx, pC.sy - r, r * 0.2, pC.sx, pC.sy - r, r * 1.4);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.5, h.color);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(pC.sx, pC.sy - r, r * 1.4, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const hh = Math.max(8, 24 * pC.scale);
      ctx.fillStyle = h.color;
      this._roundRect(ctx, pC.sx - w * 0.5, pC.sy - hh, w, hh, 9 * pC.scale);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(1.5, 3 * pC.scale);
      ctx.stroke();
    }
  }

  _drawBeamsAndBullets(ctx, engine) {
    for (const beam of engine.beams) {
      const alpha = Math.max(0, beam.life / beam.maxLife);
      const p1 = project(beam.x, beam.zStart);
      const p2 = project(beam.x, beam.zEnd);

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = beam.glow;
      ctx.lineWidth = Math.max(1, 16 * alpha);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p1.sx, p1.sy - 24 * p1.scale);
      ctx.lineTo(p2.sx, p2.sy - 8 * p2.scale);
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(1, 5 * alpha);
      ctx.beginPath();
      ctx.moveTo(p1.sx, p1.sy - 24 * p1.scale);
      ctx.lineTo(p2.sx, p2.sy - 8 * p2.scale);
      ctx.stroke();
      ctx.restore();
    }

    for (const arc of engine.lightningArcs) {
      const alpha = Math.max(0, arc.life / arc.maxLife);
      const p1 = project(arc.x1, arc.z1);
      const p2 = project(arc.x2, arc.z2);
      const mx = (p1.sx + p2.sx) * 0.5 + (Math.random() - 0.5) * 18;
      const my = (p1.sy + p2.sy) * 0.5 - 16 + (Math.random() - 0.5) * 14;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(p1.sx, p1.sy - 18 * p1.scale);
      ctx.lineTo(mx, my);
      ctx.lineTo(p2.sx, p2.sy - 18 * p2.scale);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }

    if (engine.droneLaser) {
      const dl = engine.droneLaser;
      const p1 = project(dl.fromX, dl.fromZ);
      const p2 = project(dl.toX, dl.toZ);
      ctx.save();
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(p1.sx, p1.sy - 72 * p1.scale);
      ctx.lineTo(p2.sx, p2.sy - 20 * p2.scale);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }

    for (const b of engine.bullets) {
      const p = project(b.x, b.z);
      const s = Math.max(0.35, p.scale);
      const cy = p.sy - 24 * s;

      if (b.weaponId === 'plasma') {
        const r = Math.max(4, 10.5 * s);
        const grad = ctx.createRadialGradient(p.sx, cy, r * 0.2, p.sx, cy, r * 1.55);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.45, b.color);
        grad.addColorStop(1, 'rgba(59, 130, 246, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.sx, cy, r * 1.55, 0, Math.PI * 2);
        ctx.fill();
      } else if (b.weaponId === 'grenade') {
        const r = Math.max(3, 8.5 * s);
        ctx.fillStyle = '#1e293b';
        ctx.strokeStyle = '#f97316';
        ctx.lineWidth = Math.max(1.5, 2.8 * s);
        ctx.beginPath();
        ctx.arc(p.sx, cy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(p.sx, cy, r * 0.4, 0, Math.PI * 2);
        ctx.fill();
      } else if (b.weaponId === 'frost') {
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.moveTo(p.sx, cy - 11 * s);
        ctx.lineTo(p.sx + 5.5 * s, cy);
        ctx.lineTo(p.sx, cy + 9 * s);
        ctx.lineTo(p.sx - 5.5 * s, cy);
        ctx.closePath();
        ctx.fill();
      } else if (b.weaponId === 'sniper') {
        ctx.strokeStyle = b.color;
        ctx.lineWidth = 6 * s;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p.sx, cy - 8 * s);
        ctx.lineTo(p.sx, cy + 36 * s);
        ctx.stroke();
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2.4 * s;
        ctx.stroke();
      } else if (b.weaponId === 'tesla') {
        ctx.strokeStyle = '#22d3ee';
        ctx.lineWidth = 4.5 * s;
        ctx.beginPath();
        ctx.moveTo(p.sx - 3 * s, cy - 10 * s);
        ctx.lineTo(p.sx + 3 * s, cy);
        ctx.lineTo(p.sx - 2 * s, cy + 10 * s);
        ctx.stroke();
      } else {
        const len = (b.weaponId === 'shotgun' ? 13 : b.weaponId === 'minigun' ? 16 : 20) * s;
        const wid = (b.weaponId === 'minigun' ? 3.2 : 4.2) * s;
        ctx.strokeStyle = b.glow;
        ctx.lineWidth = wid * 1.85;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p.sx, cy);
        ctx.lineTo(p.sx - b.vx * 8 * s, cy + len);
        ctx.stroke();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = wid * 0.8;
        ctx.beginPath();
        ctx.moveTo(p.sx, cy);
        ctx.lineTo(p.sx - b.vx * 6 * s, cy + len * 0.7);
        ctx.stroke();
      }
    }
  }

  _drawPlayerSquad(ctx, engine) {
    if (engine.squadCount <= 0) return;

    const centerP = project(engine.playerX, 0.0);
    const baseR = 34 + Math.min(44, Math.sqrt(engine.squadCount) * 7);

    // Subtle glowing ground ring beneath squad
    ctx.save();
    ctx.strokeStyle =
      engine.powerups.magnet > 0
        ? 'rgba(168, 85, 247, 0.8)'
        : engine.powerups.overdrive > 0
          ? 'rgba(250, 204, 21, 0.85)'
          : 'rgba(56, 189, 248, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(centerP.sx, centerP.sy + 4, baseR, baseR * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    const offsets = getSquadSpiralOffsets(engine.squadCount);
    const soldiers = offsets.map((off, idx) => ({
      x: Math.max(-0.92, Math.min(0.92, engine.playerX + off.dx)),
      z: 0.0 + off.dz,
      idx,
    }));
    soldiers.sort((a, b) => b.z - a.z);

    const overdrive = engine.powerups.overdrive > 0;
    const flash = engine.muzzleFlashTimer > 0 && engine.state === 'playing';
    const wCol = (WEAPONS[engine.weaponId] || WEAPONS.rifle).glow;
    const sizeFactor = soldiers.length > 140 ? 0.72 : soldiers.length > 70 ? 0.79 : 0.86;

    for (const sol of soldiers) {
      this._drawSoldier(ctx, engine, sol.x, sol.z, sol.idx, flash, overdrive, wCol, sizeFactor);
    }

    if (engine.powerups.shield > 0) {
      const shieldRadius = 56 + Math.min(46, Math.sqrt(engine.squadCount) * 7.8);
      const r = shieldRadius * (1 + Math.sin(engine.time * 7) * 0.025);

      ctx.save();
      const sGrad = ctx.createRadialGradient(centerP.sx, centerP.sy - 26, r * 0.45, centerP.sx, centerP.sy - 26, r);
      sGrad.addColorStop(0, 'rgba(6, 182, 212, 0.05)');
      sGrad.addColorStop(0.82, engine.shieldFlashTimer > 0 ? 'rgba(255,255,255,0.45)' : 'rgba(6, 182, 212, 0.24)');
      sGrad.addColorStop(1, 'rgba(165, 243, 252, 0.72)');

      ctx.fillStyle = sGrad;
      ctx.beginPath();
      ctx.ellipse(centerP.sx, centerP.sy - 22, r, r * 0.68, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#67e8f9';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.restore();
    }

    if (engine.powerups.drone > 0) {
      const dp = project(engine.dronePos.x, engine.dronePos.z);
      const dy = dp.sy - 82 + Math.sin(engine.time * 6) * 5;

      ctx.fillStyle = 'rgba(16, 185, 129, 0.34)';
      ctx.beginPath();
      ctx.ellipse(dp.sx - 18, dy - 7, 11, 3.5, 0, 0, Math.PI * 2);
      ctx.ellipse(dp.sx + 18, dy - 7, 11, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(dp.sx, dy, 15, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#6ee7b7';
      ctx.beginPath();
      ctx.arc(dp.sx, dy, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Crisp floating exact Squad Badge
    const badgeY = centerP.sy - 72 - Math.min(34, Math.sqrt(engine.squadCount) * 3.1);
    const badgeText = engine.squadCount.toLocaleString();
    const badgeW = Math.max(54, badgeText.length * 12 + 26);
    const badgeH = 28;

    ctx.save();
    ctx.fillStyle = overdrive ? '#f59e0b' : '#2563eb';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    this._roundRect(ctx, centerP.sx - badgeW * 0.5, badgeY - badgeH * 0.5, badgeW, badgeH, 14);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 16px Inter, system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(badgeText, centerP.sx, badgeY + 0.5);
    ctx.restore();
  }

  _drawSoldier(ctx, engine, x, z, idx, muzzleFlash, overdrive, weaponGlow, sizeFactor = 0.86) {
    const p = project(x, z);
    const s = p.scale * sizeFactor;
    const cx = p.sx;
    const footY = p.sy;
    const bob = Math.abs(Math.sin(engine.time * 11 + idx * 1.1)) * 3 * s;

    ctx.fillStyle = 'rgba(2, 6, 23, 0.28)';
    ctx.beginPath();
    ctx.ellipse(cx, footY + 1 * s, Math.max(2, 9.5 * s), Math.max(1, 3.8 * s), 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(cx - 5.5 * s, footY - 11.5 * s, 4.2 * s, 11.5 * s);
    ctx.fillRect(cx + 1.3 * s, footY - 11.5 * s, 4.2 * s, 11.5 * s);

    const torsoY = footY - 28 * s - bob;
    ctx.fillStyle = overdrive ? '#f59e0b' : '#3b82f6';
    this._roundRect(ctx, cx - 8.5 * s, torsoY, 17 * s, 17 * s, 4 * s);
    ctx.fill();

    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(cx - 6.5 * s, torsoY + 3 * s, 13 * s, 5.5 * s);

    const headY = torsoY - 7 * s;
    ctx.fillStyle = '#2563eb';
    ctx.beginPath();
    ctx.arc(cx, headY, Math.max(2, 7.8 * s), 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = overdrive ? '#fde047' : '#7dd3fc';
    ctx.fillRect(cx - 5 * s, headY - 3 * s, 10 * s, 3 * s);

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(cx + 5 * s, torsoY - 5 * s, 3.6 * s, 13 * s);

    if (muzzleFlash && idx % 3 === 0) {
      ctx.fillStyle = overdrive ? '#fde047' : weaponGlow;
      ctx.beginPath();
      ctx.arc(cx + 6.8 * s, torsoY - 9 * s, Math.max(1.5, (overdrive ? 6.5 : 4.8) * s), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(cx + 6.8 * s, torsoY - 9 * s, Math.max(1, 2.2 * s), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _drawFlyingCoins(ctx, engine) {
    const targetX = CANVAS_WIDTH - 52;
    const targetY = 34;
    for (const c of engine.flyingCoins) {
      const k = Math.min(1, c.t / c.dur);
      const ease = 1 - Math.pow(1 - k, 3);
      const x = c.sx + (targetX - c.sx) * ease;
      const y = c.sy + (targetY - c.sy) * ease - Math.sin(k * Math.PI) * 40;
      const r = 6.5 * (1 - k * 0.3);

      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(x, y, Math.max(2, r), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  _drawRingsAndParticles(ctx, engine, pal) {
    for (const ap of engine.ambientParticles) {
      const sz = Math.max(1, ap.size);
      if (pal.particleType === 'embers') {
        ctx.fillStyle = 'rgba(251, 146, 60, 0.78)';
        ctx.beginPath();
        ctx.arc(ap.x, ap.y, sz * 0.7, 0, Math.PI * 2);
        ctx.fill();
      } else if (pal.particleType === 'snow') {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.beginPath();
        ctx.arc(ap.x, ap.y, sz * 0.75, 0, Math.PI * 2);
        ctx.fill();
      } else if (pal.particleType === 'petals') {
        ctx.fillStyle = 'rgba(251, 207, 232, 0.88)';
        ctx.beginPath();
        ctx.ellipse(ap.x, ap.y, sz * 1.1, sz * 0.55, ap.phase, 0, Math.PI * 2);
        ctx.fill();
      } else if (pal.particleType === 'bubbles') {
        ctx.strokeStyle = 'rgba(153, 246, 228, 0.65)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(ap.x, ap.y, sz, 0, Math.PI * 2);
        ctx.stroke();
      } else if (pal.particleType === 'leaves') {
        ctx.fillStyle = 'rgba(163, 230, 53, 0.75)';
        ctx.fillRect(ap.x, ap.y, sz * 1.3, sz * 0.7);
      } else if (pal.particleType === 'neon' || pal.particleType === 'sparks') {
        ctx.fillStyle = 'rgba(34, 211, 238, 0.5)';
        ctx.fillRect(ap.x, ap.y, 2, sz * 2.2);
      }
    }

    for (const r of engine.rings) {
      const pct = Math.max(0, Math.min(1, 1 - r.life / r.maxLife));
      const rad = Math.max(4, r.maxRadius * pct);
      ctx.save();
      ctx.globalAlpha = (1 - pct) * 0.82;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = Math.max(1, 5 * (1 - pct) + 1);
      ctx.beginPath();
      ctx.ellipse(r.sx, r.sy, rad, rad * 0.65, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (const p of engine.particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.sx, p.sy, Math.max(1, p.size * (0.4 + 0.6 * alpha)), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  _drawFloatingTexts(ctx, engine) {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const f of engine.floatingTexts) {
      const alpha = Math.max(0, Math.min(1, (f.life / f.maxLife) * 1.4));
      ctx.save();
      ctx.globalAlpha = alpha;
      const size = Math.round(18 * f.scale);
      ctx.font = `900 ${size}px Inter, system-ui, -apple-system, sans-serif`;
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.75)';
      ctx.strokeText(f.text, f.sx, f.sy);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.sx, f.sy);
      ctx.restore();
    }
  }

  _roundRect(ctx, x, y, w, h, r) {
    const ww = Math.max(0, w);
    const hh = Math.max(0, h);
    const radius = Math.max(0, Math.min(r, ww * 0.5, hh * 0.5));
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + ww - radius, y);
    ctx.quadraticCurveTo(x + ww, y, x + ww, y + radius);
    ctx.lineTo(x + ww, y + hh - radius);
    ctx.quadraticCurveTo(x + ww, y + hh, x + ww - radius, y + hh);
    ctx.lineTo(x + radius, y + hh);
    ctx.quadraticCurveTo(x, y + hh, x, y + hh - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }
}
