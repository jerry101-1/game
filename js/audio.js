// ================= Web Audio API 合成音效系統 =================
class SoundFX {
    constructor() { 
        this.ctx = null; 
        this.muted = false; 
    }
    
    init() {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) this.ctx = new AudioCtx();
        }
        if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    }
    
    playTone(freq, type, duration, vol = 0.12, slideTo = null) {
        if (this.muted) return;
        this.init(); 
        if (!this.ctx) return;
        try {
            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
            osc.type = type; 
            osc.frequency.setValueAtTime(freq, now);
            if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
            gain.gain.setValueAtTime(vol, now); 
            gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
            osc.connect(gain); gain.connect(this.ctx.destination); 
            osc.start(now); osc.stop(now + duration);
        } catch (e) {}
    }
    
    playSlash() { this.playTone(320, 'sawtooth', 0.12, 0.08, 90); }
    playFireball() { this.playTone(520, 'triangle', 0.25, 0.12, 110); }
    playHeal() { 
        this.playTone(440, 'sine', 0.2, 0.1, 660); 
        setTimeout(() => this.playTone(660, 'sine', 0.25, 0.1, 880), 90); 
    }
    playLoot() { 
        this.playTone(780, 'sine', 0.12, 0.1, 1040); 
        setTimeout(() => this.playTone(1040, 'sine', 0.18, 0.1, 1320), 80); 
    }
    playLevelUp() { 
        [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => setTimeout(() => this.playTone(f, 'triangle', 0.22, 0.12), idx * 80)); 
    }
    playRebirth() { 
        [330, 440, 554.37, 659.25, 880].forEach((f, idx) => setTimeout(() => this.playTone(f, 'sine', 0.35, 0.14), idx * 90)); 
    }
}

const sfx = new SoundFX();

// 切換音效開關 (綁定在 HTML 按鈕上)
function toggleSound() {
    sfx.muted = !sfx.muted;
    const icon = document.getElementById('sound-icon'), btn = document.getElementById('btn-sound');
    if (sfx.muted) { 
        icon.className = 'fa-solid fa-volume-xmark'; 
        btn.classList.remove('text-amber-300'); 
        btn.classList.add('text-slate-500'); 
    } else { 
        icon.className = 'fa-solid fa-volume-high'; 
        btn.classList.add('text-amber-300'); 
        btn.classList.remove('text-slate-500'); 
        sfx.playLoot(); 
    }
}
