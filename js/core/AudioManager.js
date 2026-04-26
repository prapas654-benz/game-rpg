export class AudioManager {
    constructor() {
        this.audioCtx = null;
        this.bgmGain = null;
        this.sfxGain = null;
        
        this.bgmVolume = 0.3;
        this.sfxVolume = 0.5;
        this.isBgmMuted = false;
        this.isSfxMuted = false;
        
        this.hasStarted = false;
        this.bgmPlaying = false;
        
        const initAudio = () => {
            if (!this.audioCtx) {
                const AudioContext = window.AudioContext || window.webkitAudioContext;
                this.audioCtx = new AudioContext();
                
                this.bgmGain = this.audioCtx.createGain();
                this.bgmGain.connect(this.audioCtx.destination);
                this.bgmGain.gain.value = this.isBgmMuted ? 0 : this.bgmVolume;
                
                this.sfxGain = this.audioCtx.createGain();
                this.sfxGain.connect(this.audioCtx.destination);
                this.sfxGain.gain.value = this.isSfxMuted ? 0 : this.sfxVolume;
            }
            if (this.audioCtx.state === 'suspended') {
                this.audioCtx.resume();
            }
            this.startBGM();
            document.body.removeEventListener('click', initAudio);
            document.body.removeEventListener('touchstart', initAudio);
        };
        document.body.addEventListener('click', initAudio);
        document.body.addEventListener('touchstart', initAudio);
    }

    startBGM() {
        if (this.bgmPlaying || !this.audioCtx) return;
        this.bgmPlaying = true;
        this.hasStarted = true;
        this.bgmLoop();
    }

    bgmLoop() {
        if (!this.bgmPlaying || !this.audioCtx) return;
        
        const now = this.audioCtx.currentTime;
        const notes = [
            196.00, 261.63, 311.13, 392.00,
            466.16, 392.00, 311.13, 261.63,
            261.63, 311.13, 392.00, 466.16,
            523.25, 466.16, 392.00, 311.13
        ]; // 16 note loop (C minor pentatonic)
        const step = 0.25; 
        
        notes.forEach((freq, i) => {
            const osc = this.audioCtx.createOscillator();
            const noteGain = this.audioCtx.createGain();
            
            osc.type = 'triangle';
            osc.connect(noteGain);
            noteGain.connect(this.bgmGain);
            
            osc.frequency.value = freq;
            
            const time = now + (i * step);
            noteGain.gain.setValueAtTime(0, time);
            noteGain.gain.linearRampToValueAtTime(0.1, time + 0.02);
            noteGain.gain.exponentialRampToValueAtTime(0.001, time + step - 0.01);
            
            osc.start(time);
            osc.stop(time + step);
        });
        
        this.bgmTimeout = setTimeout(() => {
            this.bgmLoop();
        }, (notes.length * step) * 1000);
    }

    playTone(freq, type, duration, vol, slideFreq) {
        if (!this.audioCtx || this.isSfxMuted) return;
        
        const osc = this.audioCtx.createOscillator();
        const noteGain = this.audioCtx.createGain();
        
        osc.type = type;
        osc.connect(noteGain);
        noteGain.connect(this.sfxGain);
        
        const now = this.audioCtx.currentTime;
        osc.frequency.setValueAtTime(freq, now);
        if (slideFreq) {
            osc.frequency.exponentialRampToValueAtTime(slideFreq, now + duration);
        }
        
        noteGain.gain.setValueAtTime(vol, now);
        noteGain.gain.exponentialRampToValueAtTime(0.01, now + duration);
        
        osc.start(now);
        osc.stop(now + duration);
    }

    playSound(name) {
        if (this.isSfxMuted || !this.audioCtx) return;
        
        if (name === 'hit') {
            this.playTone(150, 'square', 0.1, 0.4, 50);
        } else if (name === 'attack') {
            this.playTone(600, 'sine', 0.1, 0.2, 1200);
        } else if (name === 'drop') {
            this.playTone(1200, 'sine', 0.15, 0.2, 2000);
        } else if (name === 'levelUp') {
            const now = this.audioCtx.currentTime;
            const freqs = [440, 554, 659, 880];
            freqs.forEach((f, i) => {
                const osc = this.audioCtx.createOscillator();
                const noteGain = this.audioCtx.createGain();
                osc.type = 'square';
                osc.connect(noteGain);
                noteGain.connect(this.sfxGain);
                
                osc.frequency.value = f;
                
                const time = now + (i * 0.1);
                noteGain.gain.setValueAtTime(0, time);
                noteGain.gain.linearRampToValueAtTime(0.2, time + 0.05);
                noteGain.gain.exponentialRampToValueAtTime(0.01, time + 0.3);
                
                osc.start(time);
                osc.stop(time + 0.3);
            });
        }
    }

    setBgmVolume(volume) {
        this.bgmVolume = Math.max(0, Math.min(1, volume));
        if (this.bgmGain) {
            this.bgmGain.gain.value = this.isBgmMuted ? 0 : this.bgmVolume;
        }
    }

    setSfxVolume(volume) {
        this.sfxVolume = Math.max(0, Math.min(1, volume));
        if (this.sfxGain) {
            this.sfxGain.gain.value = this.isSfxMuted ? 0 : this.sfxVolume;
        }
    }

    toggleBgmMute() {
        this.isBgmMuted = !this.isBgmMuted;
        if (this.bgmGain) {
            this.bgmGain.gain.value = this.isBgmMuted ? 0 : this.bgmVolume;
        }
        return this.isBgmMuted;
    }

    toggleSfxMute() {
        this.isSfxMuted = !this.isSfxMuted;
        if (this.sfxGain) {
            this.sfxGain.gain.value = this.isSfxMuted ? 0 : this.sfxVolume;
        }
        return this.isSfxMuted;
    }
}
