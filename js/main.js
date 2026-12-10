// Input handling (touch drag, mouse drag, A/D & Arrow keys), sleek HUD updates, menu & upgrade wiring

import { WEAPONS, POWERUPS, UPGRADES, getUpgradeCost } from './config.js';
import { STAGES, getStageConfig } from './levels.js';
import { SoundEngine } from './audio.js';
import { GameEngine } from './engine.js';
import { GameRenderer } from './renderer.js';

const SVG_SOUND_ON =
  '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';

const SVG_SOUND_OFF =
  '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>';

const canvas = document.getElementById('game-canvas');
const hudEl = document.getElementById('hud');
const menuOverlay = document.getElementById('menu-overlay');
const pauseOverlay = document.getElementById('pause-overlay');
const victoryOverlay = document.getElementById('victory-overlay');
const defeatOverlay = document.getElementById('defeat-overlay');
const resetOverlay = document.getElementById('reset-overlay');

const hudStageLabel = document.getElementById('hud-stage-label');
const hudProgressPct = document.getElementById('hud-progress-pct');
const hudProgressFill = document.getElementById('hud-progress-fill');
const hudCoins = document.getElementById('hud-coins');
const hudSquad = document.getElementById('hud-squad');
const hudPower = document.getElementById('hud-power');
const hudWeaponPill = document.getElementById('hud-weapon-pill');
const hudWeaponCode = document.getElementById('hud-weapon-code');
const hudWeaponName = document.getElementById('hud-weapon-name');
const powerupBarsEl = document.getElementById('powerup-bars');

const bossHudEl = document.getElementById('boss-hud');
const bossHudName = document.getElementById('boss-hud-name');
const bossHudHp = document.getElementById('boss-hud-hp');
const bossHpFill = document.getElementById('boss-hp-fill');
const bossBannerEl = document.getElementById('boss-banner');
const bossBannerSub = document.getElementById('boss-banner-sub');

const menuCoinsEl = document.getElementById('menu-coins');
const menuStageNum = document.getElementById('menu-stage-num');
const menuStageStatus = document.getElementById('menu-stage-status');
const menuStageName = document.getElementById('menu-stage-name');
const menuStageSub = document.getElementById('menu-stage-sub');
const btnStagePrev = document.getElementById('btn-stage-prev');
const btnStageNext = document.getElementById('btn-stage-next');
const upgradeGridEl = document.getElementById('upgrade-grid');

const btnMenuMute = document.getElementById('btn-menu-mute');
const btnHudMute = document.getElementById('btn-hud-mute');

const sound = new SoundEngine();
const renderer = new GameRenderer(canvas);

const engine = new GameEngine(sound, (eventName) => {
  if (eventName === 'stateChanged') syncOverlays();
  if (eventName === 'saveChanged') renderMenuUI();
  if (eventName === 'muteChanged') syncMuteButtons();
  if (eventName === 'hudUpdate') syncHud();
  if (eventName === 'bossIncoming') {
    bossBannerSub.textContent = engine.boss ? engine.boss.name.toUpperCase() : '';
  }
});

window.__BRIDGE_SQUAD_Z__ = { engine, sound, renderer };

// ==================== INPUT HANDLING ====================
const keys = { left: false, right: false };

window.addEventListener('keydown', (e) => {
  sound.unlock();
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
    keys.left = true;
    e.preventDefault();
  } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
    keys.right = true;
    e.preventDefault();
  } else if (e.code === 'Escape' || e.code === 'KeyP') {
    if (engine.state === 'playing' || engine.state === 'paused') {
      engine.togglePause();
    }
  }
});

window.addEventListener('keyup', (e) => {
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = false;
  if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = false;
});

let dragging = false;
let activePointerId = null;
let lastClientX = 0;

canvas.addEventListener('pointerdown', (e) => {
  sound.unlock();
  if (engine.state !== 'playing') return;
  dragging = true;
  activePointerId = e.pointerId;
  lastClientX = e.clientX;
  canvas.setPointerCapture(e.pointerId);

  const rect = canvas.getBoundingClientRect();
  const norm = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  engine.setTargetX(norm * 0.9);
});

canvas.addEventListener('pointermove', (e) => {
  if (!dragging || e.pointerId !== activePointerId || engine.state !== 'playing') return;
  const rect = canvas.getBoundingClientRect();
  const dxPx = e.clientX - lastClientX;
  lastClientX = e.clientX;
  const deltaNorm = (dxPx / rect.width) * 2.05;
  engine.moveByDeltaX(deltaNorm);
});

function endDrag(e) {
  if (e.pointerId === activePointerId) {
    dragging = false;
    activePointerId = null;
  }
}

canvas.addEventListener('pointerup', endDrag);
canvas.addEventListener('pointercancel', endDrag);

// ==================== BUTTON WIRING ====================
document.getElementById('btn-play').addEventListener('click', () => {
  sound.unlock();
  engine.startStage(engine.save.selectedStage);
});

btnStagePrev.addEventListener('click', () => {
  sound.unlock();
  engine.selectStage(engine.save.selectedStage - 1);
});

btnStageNext.addEventListener('click', () => {
  sound.unlock();
  engine.selectStage(engine.save.selectedStage + 1);
});

document.getElementById('btn-pause').addEventListener('click', () => {
  sound.unlock();
  engine.togglePause();
});

document.getElementById('btn-resume').addEventListener('click', () => {
  sound.unlock();
  engine.togglePause();
});

document.getElementById('btn-pause-restart').addEventListener('click', () => {
  sound.unlock();
  engine.startStage(engine.stageConfig.stageNumber);
});

document.getElementById('btn-pause-menu').addEventListener('click', () => {
  sound.unlock();
  engine.returnToMenu();
});

document.getElementById('btn-next-stage').addEventListener('click', () => {
  sound.unlock();
  engine.startStage(engine.save.selectedStage);
});

document.getElementById('btn-victory-replay').addEventListener('click', () => {
  sound.unlock();
  engine.startStage(engine.stageConfig.stageNumber);
});

document.getElementById('btn-victory-menu').addEventListener('click', () => {
  sound.unlock();
  engine.returnToMenu();
});

document.getElementById('btn-retry').addEventListener('click', () => {
  sound.unlock();
  engine.startStage(engine.stageConfig.stageNumber);
});

document.getElementById('btn-defeat-menu').addEventListener('click', () => {
  sound.unlock();
  engine.returnToMenu();
});

function handleMuteToggle() {
  sound.unlock();
  engine.toggleMute();
}

btnMenuMute.addEventListener('click', handleMuteToggle);
btnHudMute.addEventListener('click', handleMuteToggle);

document.getElementById('btn-reset-open').addEventListener('click', () => {
  sound.unlock();
  resetOverlay.classList.remove('hidden');
});

document.getElementById('btn-reset-cancel').addEventListener('click', () => {
  resetOverlay.classList.add('hidden');
});

document.getElementById('btn-reset-confirm').addEventListener('click', () => {
  resetOverlay.classList.add('hidden');
  engine.resetSave();
});

// ==================== UI RENDERING & SYNC ====================
function pad2(n) {
  return String(n).padStart(2, '0');
}

function syncMuteButtons() {
  const icon = engine.save.muted ? SVG_SOUND_OFF : SVG_SOUND_ON;
  btnMenuMute.innerHTML = icon;
  btnHudMute.innerHTML = icon;
}

function renderMenuUI() {
  const save = engine.save;
  menuCoinsEl.textContent = save.coins.toLocaleString();

  const stageCfg = getStageConfig(save.selectedStage);
  menuStageNum.textContent =
    stageCfg.stageNumber <= STAGES.length
      ? `STAGE ${pad2(stageCfg.stageNumber)} / ${pad2(STAGES.length)}`
      : `STAGE ${stageCfg.stageNumber} · ENDLESS`;

  menuStageName.textContent = stageCfg.cycle > 0 ? `${stageCfg.name} +${stageCfg.cycle}` : stageCfg.name;
  menuStageSub.textContent = `${stageCfg.subtitle} · Boss: ${stageCfg.boss.name}`;

  if (stageCfg.stageNumber < save.highestStage) {
    menuStageStatus.textContent = 'CLEARED';
  } else if (stageCfg.stageNumber > STAGES.length) {
    menuStageStatus.textContent = 'ENDLESS';
  } else {
    menuStageStatus.textContent = 'ACTIVE';
  }

  btnStagePrev.disabled = save.selectedStage <= 1;
  btnStageNext.disabled = save.selectedStage >= save.highestStage;

  upgradeGridEl.innerHTML = '';
  for (const key of ['fireRate', 'damage', 'revenue', 'startSquad']) {
    const cfg = UPGRADES[key];
    const lvl = save.upgrades[key] || 1;
    const isMax = lvl >= cfg.maxLevel;
    const cost = getUpgradeCost(key, lvl);
    const canAfford = !isMax && save.coins >= cost;

    const card = document.createElement('div');
    card.className = `upgrade-card${canAfford ? ' affordable' : ''}`;
    card.innerHTML = `
      <div class="upgrade-head">
        <div class="upgrade-title-wrap">
          <div class="upgrade-code" style="border-left-color: ${cfg.color}">${cfg.code}</div>
          <div>
            <div class="upgrade-name">${cfg.name}</div>
            <div class="upgrade-val">${cfg.formatValue(lvl)}</div>
          </div>
        </div>
        <div class="upgrade-lvl">LV ${lvl}</div>
      </div>
      <button class="upgrade-buy-btn" data-upgrade="${key}" ${canAfford ? '' : 'disabled'}>
        ${isMax ? 'MAX LEVEL' : `<span class="dot coin-dot"></span> ${cost.toLocaleString()}`}
      </button>
    `;
    upgradeGridEl.appendChild(card);
  }

  upgradeGridEl.querySelectorAll('.upgrade-buy-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      sound.unlock();
      engine.buyUpgrade(btn.dataset.upgrade);
    });
  });

  syncMuteButtons();
}

function syncOverlays() {
  const st = engine.state;
  menuOverlay.classList.toggle('hidden', st !== 'menu');
  hudEl.classList.toggle('hidden', st !== 'playing' && st !== 'paused');
  pauseOverlay.classList.toggle('hidden', st !== 'paused');
  victoryOverlay.classList.toggle('hidden', st !== 'victory');
  defeatOverlay.classList.toggle('hidden', st !== 'defeat');

  if (st === 'paused') {
    document.getElementById('pause-stage-info').textContent = engine.stageConfig.displayTitle;
  } else if (st === 'victory') {
    document.getElementById('victory-stage-name').textContent = `${engine.stageConfig.name} Cleared`;
    document.getElementById('victory-coins').textContent = `+${engine.runCoins.toLocaleString()}`;
    document.getElementById('victory-kills').textContent = `${engine.kills}`;
    document.getElementById('victory-squad').textContent = `${engine.squadCount}`;
  } else if (st === 'defeat') {
    const pct = Math.round(engine.progress * 100);
    document.getElementById('defeat-progress').textContent = `Reached ${pct}% of ${engine.stageConfig.name}`;
    document.getElementById('defeat-coins').textContent = `+${engine.runCoins.toLocaleString()}`;
    document.getElementById('defeat-kills').textContent = `${engine.kills}`;
  } else if (st === 'menu') {
    renderMenuUI();
  }
  syncHud();
}

function syncHud() {
  if (engine.state !== 'playing' && engine.state !== 'paused') {
    bossBannerEl.classList.add('hidden');
    return;
  }

  const pct = Math.min(100, Math.round(engine.progress * 100));
  hudStageLabel.textContent = `STAGE ${pad2(engine.stageConfig.stageNumber)}`;
  hudProgressPct.textContent = engine.boss && !engine.boss.dead ? 'BOSS' : `${pct}%`;
  hudProgressFill.style.width = `${pct}%`;

  hudCoins.textContent = (engine.save.coins + engine.runCoins).toLocaleString();
  hudSquad.textContent = `${engine.squadCount}`;
  hudPower.textContent = engine.getPowerScore().toLocaleString();

  const w = WEAPONS[engine.weaponId] || WEAPONS.rifle;
  hudWeaponCode.textContent = w.code;
  hudWeaponCode.style.color = w.color;
  hudWeaponPill.style.borderColor = w.color;
  hudWeaponName.textContent = w.shortName;

  bossBannerEl.classList.toggle('hidden', engine.bossBannerTimer <= 0);
  if (engine.boss && !engine.boss.dead) {
    bossHudEl.classList.remove('hidden');
    bossHudName.textContent = engine.boss.name.toUpperCase();
    bossHudHp.textContent = `${Math.ceil(engine.boss.hp)} / ${engine.boss.maxHp}`;
    bossHpFill.style.width = `${Math.max(0, (engine.boss.hp / engine.boss.maxHp) * 100)}%`;
  } else {
    bossHudEl.classList.add('hidden');
  }

  const activeHtml = [];
  for (const key of ['overdrive', 'shield', 'drone', 'explosive', 'magnet']) {
    const rem = engine.powerups[key];
    if (rem > 0) {
      const cfg = POWERUPS[key];
      const pctRem = Math.max(0, Math.min(100, (rem / cfg.duration) * 100));
      const extra = key === 'shield' ? ` (${engine.powerups.shieldHits})` : '';
      activeHtml.push(`
        <div class="powerup-bar-item" style="border-left-color: ${cfg.color}">
          <div class="powerup-bar-top">
            <span>${cfg.shortName}${extra}</span>
            <span>${rem.toFixed(1)}s</span>
          </div>
          <div class="powerup-bar-track">
            <div class="powerup-bar-fill" style="width:${pctRem}%; background:${cfg.color}"></div>
          </div>
        </div>
      `);
    }
  }
  powerupBarsEl.innerHTML = activeHtml.join('');
}

// ==================== MAIN ANIMATION LOOP ====================
let lastTime = performance.now();
let hudAccum = 0;

function frame(now) {
  const dt = (now - lastTime) / 1000;
  lastTime = now;

  const kbDir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
  engine.update(dt, kbDir);
  renderer.render(engine);

  hudAccum += dt;
  if (hudAccum >= 0.08 && engine.state === 'playing') {
    hudAccum = 0;
    syncHud();
  }

  requestAnimationFrame(frame);
}

renderMenuUI();
syncOverlays();
requestAnimationFrame(frame);
