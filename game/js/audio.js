class SoundFX {
    constructor() { this.ctx = null; this.muted = false; }
    init() { if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)(); if (this.ctx.state === 'suspended') this.ctx.resume(); }
    playTone(freq, type, duration, vol = 0.12, slideTo = null) {
        if (this.muted) return; this.init(); if (!this.ctx) return;
        try {
            const now = this.ctx.currentTime; const osc = this.ctx.createOscillator(); const gain = this.ctx.createGain();
            osc.type = type; osc.frequency.setValueAtTime(freq, now);
            if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
            gain.gain.setValueAtTime(vol, now); gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
            osc.connect(gain); gain.connect(this.ctx.destination); osc.start(now); osc.stop(now + duration);
        } catch (e) {}
    }
    playSlash() { this.playTone(320, 'sawtooth', 0.12, 0.08, 90); }
    playLoot() { this.playTone(780, 'sine', 0.12, 0.1, 1040); setTimeout(() => this.playTone(1040, 'sine', 0.18, 0.1, 1320), 80); }
    playLevelUp() { [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => setTimeout(() => this.playTone(f, 'triangle', 0.22, 0.12), idx * 80)); }
    playRebirth() { [330, 440, 554.37, 659.25, 880].forEach((f, idx) => setTimeout(() => this.playTone(f, 'sine', 0.35, 0.14), idx * 90)); }
}
export const sfx = new SoundFX();
