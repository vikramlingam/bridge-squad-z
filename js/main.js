// Input handling, resilient 60 FPS loop, clean HUD & menu wiring (cache-busted v4)

import { WEAPONS, POWERUPS, UPGRADES, getUpgradeCost } from './config.js?v=4';
import { STAGES, getStageConfig } from './levels.js?v=4';
import { SoundEngine } from './audio.js?v=4';
import { GameEngine } from './engine.js?v=4';
import { GameRenderer } from './renderer.js?v=4';

const SVG_SOUND_ON =
  '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';

const SVG_SOUND_OFF =
  '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>';

const UPGRADE_SVGS = {
  fireRate:
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
  damage:
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><line x1="12" y1="2" x2="12" y2="5"/><line x1="12" y1="19" x2="12" y2="22"/><line x1="2" y1="12" x2="5" y2="12"/><line x1="19" y1="12" x2="22" y2="12"/></svg>',
  revenue:
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#facc15" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v10"/><path d="M9.5 9.5a2.5 2.5 0 0 1 5 0c0 2-5 2-5 4a2.5 2.5 0 0 0 5 0"/></svg>',
  startSquad:
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
};

const $ = (id) => document.getElementById(id);

const canvas = $('game-canvas');
const hudEl = $('hud');
const menuOverlay = $('menu-overlay');
const pauseOverlay = $('pause-overlay');
const victoryOverlay = $('victory-overlay');
const defeatOverlay = $('defeat-overlay');
const resetOverlay = $('reset-overlay');

const hudStageLabel = $('hud-stage-label');
const hudProgressPct = $('hud-progress-pct');
const hudProgressFill = $('hud-progress-fill');
const hudCoins = $('hud-coins');
const hudSquad = $('hud-squad');
const hudPower = $('hud-power');
const hudWeaponPill = $('hud-weapon-pill');
const hudWeaponDot = $('hud-weapon-dot');
const hudWeaponName = $('hud-weapon-name');
const powerupBarsEl = $('powerup-bars');

const bossHudEl = $('boss-hud');
const bossHudName = $('boss-hud-name');
const bossHudHp = $('boss-hud-hp');
const bossHpFill = $('boss-hp-fill');
const bossBannerEl = $('boss-banner');
const bossBannerSub = $('boss-banner-sub');

const menuCoinsEl = $('menu-coins');
const menuStageNum = $('menu-stage-num');
const menuStageStatus = $('menu-stage-status');
const menuStageName = $('menu-stage-name');
const menuStageSub = $('menu-stage-sub');
const btnStagePrev = $('btn-stage-prev');
const btnStageNext = $('btn-stage-next');
const upgradeGridEl = $('upgrade-grid');

const btnMenuMute = $('btn-menu-mute');
const btnHudMute = $('btn-hud-mute');

const sound = new SoundEngine();
const renderer = new GameRenderer(canvas);

const engine = new GameEngine(sound, (eventName) => {
  if (eventName === 'stateChanged') syncOverlays();
  if (eventName === 'saveChanged') renderMenuUI();
  if (eventName === 'muteChanged') syncMuteButtons();
  if (eventName === 'hudUpdate') syncHud();
  if (eventName === 'bossIncoming' && bossBannerSub) {
    bossBannerSub.textContent = engine.boss ? engine.boss.name.toUpperCase() : '';
  }
});

window.__BRIDGE_SQUAD_Z__ = { engine, sound, renderer };

// ==================== INPUT HANDLING (Touch, Mouse Drag, Keyboard) ====================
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

window.addEventListener('blur', () => {
  keys.left = false;
  keys.right = false;
  dragging = false;
  activePointerId = null;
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
  try {
    canvas.setPointerCapture(e.pointerId);
  } catch {
    // Ignore pointer capture errors on unsupported synthetic events
  }

  const rect = canvas.getBoundingClientRect();
  if (rect.width > 0) {
    const norm = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    engine.setTargetX(norm * 0.9);
  }
});

canvas.addEventListener('pointermove', (e) => {
  if (!dragging || e.pointerId !== activePointerId || engine.state !== 'playing') return;
  const rect = canvas.getBoundingClientRect();
  if (rect.width <= 0) return;
  const dxPx = e.clientX - lastClientX;
  lastClientX = e.clientX;
  engine.moveByDeltaX((dxPx / rect.width) * 2.05);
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
const onClick = (id, fn) => {
  const el = $(id);
  if (el) el.addEventListener('click', () => {
    sound.unlock();
    fn();
  });
};

onClick('btn-play', () => engine.startStage(engine.save.selectedStage));
onClick('btn-stage-prev', () => engine.selectStage(engine.save.selectedStage - 1));
onClick('btn-stage-next', () => engine.selectStage(engine.save.selectedStage + 1));
onClick('btn-pause', () => engine.togglePause());
onClick('btn-resume', () => engine.togglePause());
onClick('btn-pause-restart', () => engine.startStage(engine.stageConfig.stageNumber));
onClick('btn-pause-menu', () => engine.returnToMenu());
onClick('btn-next-stage', () => engine.startStage(engine.save.selectedStage));
onClick('btn-victory-replay', () => engine.startStage(engine.stageConfig.stageNumber));
onClick('btn-victory-menu', () => engine.returnToMenu());
onClick('btn-retry', () => engine.startStage(engine.stageConfig.stageNumber));
onClick('btn-defeat-menu', () => engine.returnToMenu());
onClick('btn-menu-mute', () => engine.toggleMute());
onClick('btn-hud-mute', () => engine.toggleMute());
onClick('btn-reset-open', () => resetOverlay?.classList.remove('hidden'));
onClick('btn-reset-cancel', () => resetOverlay?.classList.add('hidden'));
onClick('btn-reset-confirm', () => {
  resetOverlay?.classList.add('hidden');
  engine.resetSave();
});

// ==================== UI RENDERING & SYNC ====================
function syncMuteButtons() {
  const icon = engine.save.muted ? SVG_SOUND_OFF : SVG_SOUND_ON;
  if (btnMenuMute) btnMenuMute.innerHTML = icon;
  if (btnHudMute) btnHudMute.innerHTML = icon;
}

function renderMenuUI() {
  const save = engine.save;
  if (menuCoinsEl) menuCoinsEl.textContent = save.coins.toLocaleString();

  const stageCfg = getStageConfig(save.selectedStage);
  if (menuStageNum) {
    menuStageNum.textContent =
      stageCfg.stageNumber <= STAGES.length
        ? `STAGE ${stageCfg.stageNumber} / ${STAGES.length}`
        : `STAGE ${stageCfg.stageNumber} · ENDLESS`;
  }
  if (menuStageName) {
    menuStageName.textContent = stageCfg.cycle > 0 ? `${stageCfg.name} +${stageCfg.cycle}` : stageCfg.name;
  }
  if (menuStageSub) {
    menuStageSub.textContent = `Boss: ${stageCfg.boss.name}`;
  }
  if (menuStageStatus) {
    menuStageStatus.textContent =
      stageCfg.stageNumber < save.highestStage
        ? 'CLEARED'
        : stageCfg.stageNumber > STAGES.length
          ? 'ENDLESS'
          : 'READY';
  }

  if (btnStagePrev) btnStagePrev.disabled = save.selectedStage <= 1;
  if (btnStageNext) btnStageNext.disabled = save.selectedStage >= save.highestStage;

  if (upgradeGridEl) {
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
          <div class="upgrade-left">
            <div class="upgrade-icon-box">${UPGRADE_SVGS[key]}</div>
            <div>
              <div class="upgrade-name">${cfg.name}</div>
              <div class="upgrade-val">${cfg.formatValue(lvl)}</div>
            </div>
          </div>
          <div class="upgrade-lvl">Lv ${lvl}</div>
        </div>
        <button class="upgrade-buy-btn" data-upgrade="${key}" ${canAfford ? '' : 'disabled'}>
          ${isMax ? 'MAX' : `<span class="coin-icon"></span> ${cost.toLocaleString()}`}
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
  }

  syncMuteButtons();
}

function syncOverlays() {
  const st = engine.state;
  menuOverlay?.classList.toggle('hidden', st !== 'menu');
  hudEl?.classList.toggle('hidden', st !== 'playing' && st !== 'paused');
  pauseOverlay?.classList.toggle('hidden', st !== 'paused');
  victoryOverlay?.classList.toggle('hidden', st !== 'victory');
  defeatOverlay?.classList.toggle('hidden', st !== 'defeat');

  if (st === 'paused') {
    const el = $('pause-stage-info');
    if (el) el.textContent = engine.stageConfig.displayTitle;
  } else if (st === 'victory') {
    if ($('victory-stage-name')) $('victory-stage-name').textContent = `${engine.stageConfig.name} Cleared`;
    if ($('victory-coins')) $('victory-coins').textContent = `+${engine.runCoins.toLocaleString()}`;
    if ($('victory-kills')) $('victory-kills').textContent = `${engine.kills}`;
    if ($('victory-squad')) $('victory-squad').textContent = engine.squadCount.toLocaleString();
  } else if (st === 'defeat') {
    const pct = Math.round(engine.progress * 100);
    if ($('defeat-progress')) $('defeat-progress').textContent = `Reached ${pct}% of ${engine.stageConfig.name}`;
    if ($('defeat-coins')) $('defeat-coins').textContent = `+${engine.runCoins.toLocaleString()}`;
    if ($('defeat-kills')) $('defeat-kills').textContent = `${engine.kills}`;
  } else if (st === 'menu') {
    renderMenuUI();
  }
  syncHud();
}

function syncHud() {
  if (engine.state !== 'playing' && engine.state !== 'paused') {
    bossBannerEl?.classList.add('hidden');
    return;
  }

  const pct = Math.min(100, Math.round(engine.progress * 100));
  if (hudStageLabel) hudStageLabel.textContent = `Stage ${engine.stageConfig.stageNumber}`;
  if (hudProgressPct) hudProgressPct.textContent = engine.boss && !engine.boss.dead ? 'BOSS' : `${pct}%`;
  if (hudProgressFill) hudProgressFill.style.width = `${pct}%`;

  if (hudCoins) hudCoins.textContent = (engine.save.coins + engine.runCoins).toLocaleString();
  if (hudSquad) hudSquad.textContent = engine.squadCount.toLocaleString();
  if (hudPower) hudPower.textContent = engine.getPowerScore().toLocaleString();

  const w = WEAPONS[engine.weaponId] || WEAPONS.rifle;
  if (hudWeaponDot) hudWeaponDot.style.background = w.color;
  if (hudWeaponPill) hudWeaponPill.style.borderColor = w.color;
  if (hudWeaponName) hudWeaponName.textContent = w.shortName;

  bossBannerEl?.classList.toggle('hidden', engine.bossBannerTimer <= 0);
  if (engine.boss && !engine.boss.dead) {
    bossHudEl?.classList.remove('hidden');
    if (bossHudName) {
      bossHudName.textContent = engine.boss.enraged
        ? `${engine.boss.name.toUpperCase()} · ENRAGED`
        : engine.boss.name.toUpperCase();
    }
    if (bossHudHp) {
      bossHudHp.textContent = `${Math.ceil(engine.boss.hp).toLocaleString()} / ${engine.boss.maxHp.toLocaleString()}`;
    }
    if (bossHpFill) bossHpFill.style.width = `${Math.max(0, (engine.boss.hp / engine.boss.maxHp) * 100)}%`;
  } else {
    bossHudEl?.classList.add('hidden');
  }

  if (powerupBarsEl) {
    const activeHtml = [];
    for (const key of ['overdrive', 'shield', 'drone', 'explosive', 'magnet']) {
      const rem = engine.powerups[key];
      if (rem > 0) {
        const cfg = POWERUPS[key];
        const pctRem = Math.max(0, Math.min(100, (rem / cfg.duration) * 100));
        const extra = key === 'shield' ? ` (${engine.powerups.shieldHits})` : '';
        activeHtml.push(`
          <div class="powerup-bar-item" style="border-color: ${cfg.color}">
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
}

// ==================== RESILIENT 60 FPS LOOP ====================
let lastTime = performance.now();
let hudAccum = 0;

function frame(now) {
  requestAnimationFrame(frame);
  try {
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
  } catch (err) {
    console.error('Frame error recovered:', err);
  }
}

renderMenuUI();
syncOverlays();
requestAnimationFrame(frame);
