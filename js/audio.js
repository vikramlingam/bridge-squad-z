// Crisp procedural Web Audio API sound engine for 10 weapons, streaks, and arcade cues

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.lastShotTime = 0;
    this.lastHitTime = 0;
    this.lastCoinTime = 0;
    this.lastGateTick = 0;
  }

  unlock() {
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    } catch {
      // Ignore audio unlock errors in restricted browsers
    }
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
  }

  _canPlay() {
    if (this.muted) return false;
    if (!this.ctx) this.unlock();
    return Boolean(this.ctx && this.ctx.state === 'running');
  }

  playShot(weaponId, overdrive = false) {
    if (!this._canPlay()) return;
    const now = this.ctx.currentTime;
    const minInterval = weaponId === 'minigun' ? 0.042 : weaponId === 'smg' ? 0.05 : 0.065;
    if (now - this.lastShotTime < minInterval) return;
    this.lastShotTime = now;

    const p = overdrive ? 1.15 : 1.0;

    if (weaponId === 'rifle') {
      this._tone('triangle', 460 * p, 120, 0.06, 0.075);
      this._noise(0.03, 0.045, 1900);
    } else if (weaponId === 'smg') {
      this._tone('square', 610 * p, 220, 0.045, 0.05);
      this._noise(0.025, 0.038, 2600);
    } else if (weaponId === 'minigun') {
      this._tone('sawtooth', 520 * p, 190, 0.038, 0.05);
      this._noise(0.022, 0.04, 2900);
    } else if (weaponId === 'shotgun') {
      this._tone('sawtooth', 180 * p, 48, 0.14, 0.115);
      this._noise(0.11, 0.105, 920);
    } else if (weaponId === 'plasma') {
      this._tone('sine', 520 * p, 160, 0.14, 0.095);
      this._tone('triangle', 840 * p, 320, 0.1, 0.055);
    } else if (weaponId === 'frost') {
      this._tone('sine', 1240 * p, 680, 0.09, 0.07);
      this._tone('triangle', 1860 * p, 1220, 0.07, 0.042);
    } else if (weaponId === 'tesla') {
      this._tone('sawtooth', 1480 * p, 520, 0.08, 0.058);
      this._tone('square', 920 * p, 1640, 0.06, 0.042);
    } else if (weaponId === 'grenade') {
      this._tone('triangle', 220 * p, 62, 0.16, 0.12);
      this._noise(0.09, 0.08, 650);
    } else if (weaponId === 'sniper') {
      this._tone('sawtooth', 980 * p, 140, 0.15, 0.1);
      this._noise(0.08, 0.085, 2400);
    } else if (weaponId === 'laser') {
      this._tone('sawtooth', 1350 * p, 420, 0.13, 0.07);
      this._tone('sine', 960 * p, 1800, 0.11, 0.052);
    }
  }

  playGateTick(value, flippedPositive = false) {
    if (!this._canPlay()) return;
    const now = this.ctx.currentTime;
    if (!flippedPositive && now - this.lastGateTick < 0.045) return;
    this.lastGateTick = now;

    if (flippedPositive) {
      this._tone('triangle', 523.25, 523.25, 0.1, 0.1, 0);
      this._tone('triangle', 659.25, 659.25, 0.12, 0.1, 0.05);
      this._tone('triangle', 783.99, 1046.5, 0.18, 0.11, 0.1);
      return;
    }

    const baseFreq = Math.max(260, Math.min(980, 440 + value * 16));
    this._tone('sine', baseFreq, baseFreq * 1.15, 0.055, 0.065);
  }

  playGatePass(isPositive) {
    if (!this._canPlay()) return;
    if (isPositive) {
      this._tone('triangle', 523.25, 523.25, 0.09, 0.11, 0);
      this._tone('triangle', 659.25, 659.25, 0.1, 0.11, 0.055);
      this._tone('sine', 1046.5, 1318.5, 0.18, 0.11, 0.11);
    } else {
      this._tone('sawtooth', 220, 110, 0.22, 0.1, 0);
      this._tone('square', 165, 88, 0.22, 0.075, 0.05);
    }
  }

  playStreak() {
    if (!this._canPlay()) return;
    this._tone('triangle', 659.25, 783.99, 0.1, 0.09, 0);
    this._tone('triangle', 987.77, 1318.51, 0.16, 0.1, 0.07);
  }

  playCoin() {
    if (!this._canPlay()) return;
    const now = this.ctx.currentTime;
    if (now - this.lastCoinTime < 0.05) return;
    this.lastCoinTime = now;
    this._tone('sine', 987.77, 987.77, 0.055, 0.07, 0);
    this._tone('sine', 1318.51, 1396.91, 0.11, 0.075, 0.04);
  }

  playWeaponSwap() {
    if (!this._canPlay()) return;
    this._tone('sawtooth', 300, 900, 0.14, 0.085, 0);
    this._tone('triangle', 600, 1200, 0.18, 0.1, 0.08);
  }

  playPowerup() {
    if (!this._canPlay()) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => {
      this._tone('triangle', n, n * 1.03, 0.12, 0.085, i * 0.05);
    });
  }

  playEnemyHit() {
    if (!this._canPlay()) return;
    const now = this.ctx.currentTime;
    if (now - this.lastHitTime < 0.045) return;
    this.lastHitTime = now;
    this._tone('triangle', 260, 140, 0.04, 0.04);
  }

  playExplosion(big = false) {
    if (!this._canPlay()) return;
    this._tone('sawtooth', big ? 130 : 180, 32, big ? 0.34 : 0.18, big ? 0.15 : 0.095);
    this._noise(big ? 0.28 : 0.15, big ? 0.15 : 0.085, big ? 600 : 1000);
  }

  playShieldBlock() {
    if (!this._canPlay()) return;
    this._tone('sine', 680, 1180, 0.14, 0.1);
    this._tone('triangle', 420, 740, 0.12, 0.075, 0.03);
  }

  playSquadHurt() {
    if (!this._canPlay()) return;
    this._tone('sawtooth', 190, 75, 0.16, 0.1);
  }

  playBossRoar() {
    if (!this._canPlay()) return;
    this._tone('sawtooth', 145, 52, 0.65, 0.16, 0);
    this._tone('square', 98, 42, 0.72, 0.11, 0.04);
    this._noise(0.55, 0.11, 420);
  }

  playBossTelegraph() {
    if (!this._canPlay()) return;
    this._tone('square', 440, 560, 0.12, 0.07, 0);
    this._tone('square', 440, 560, 0.12, 0.07, 0.16);
  }

  playUpgrade() {
    if (!this._canPlay()) return;
    this._tone('triangle', 440, 660, 0.09, 0.095, 0);
    this._tone('triangle', 660, 880, 0.14, 0.1, 0.07);
  }

  playVictory() {
    if (!this._canPlay()) return;
    const fanfare = [
      { f: 523.25, t: 0, d: 0.14 },
      { f: 659.25, t: 0.12, d: 0.14 },
      { f: 783.99, t: 0.24, d: 0.14 },
      { f: 1046.5, t: 0.38, d: 0.42 },
    ];
    fanfare.forEach((n) => {
      this._tone('triangle', n.f, n.f * 1.01, n.d, 0.13, n.t);
      this._tone('sine', n.f * 0.5, n.f * 0.5, n.d, 0.075, n.t);
    });
  }

  playDefeat() {
    if (!this._canPlay()) return;
    [
      { f: 392.0, t: 0, d: 0.2 },
      { f: 349.23, t: 0.2, d: 0.2 },
      { f: 311.13, t: 0.4, d: 0.22 },
      { f: 261.63, t: 0.62, d: 0.45 },
    ].forEach((n) => {
      this._tone('sawtooth', n.f, n.f * 0.94, n.d, 0.095, n.t);
    });
  }

  _tone(type, startFreq, endFreq, duration, volume, delay = 0) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, startFreq), t0);
    if (endFreq !== startFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t0 + duration);
    }
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(volume, t0 + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  _noise(duration, volume, filterFreq = 1200) {
    if (!this.ctx) return;
    const bufferSize = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

    const source = this.ctx.createBufferSource();
    source.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;

    const gain = this.ctx.createGain();
    const t0 = this.ctx.currentTime;
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    source.start(t0);
  }
}
