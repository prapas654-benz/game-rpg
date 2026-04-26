// SettingsUI.js
// Handles Audio Settings UI and event listeners

export function setupSettingsAudio() {
    const btnBgm = document.getElementById('btn-toggle-bgm');
    const knobBgm = document.getElementById('knob-bgm');
    const sliderBgm = document.getElementById('slider-bgm');
    
    const btnSfx = document.getElementById('btn-toggle-sfx');
    const knobSfx = document.getElementById('knob-sfx');
    const sliderSfx = document.getElementById('slider-sfx');
    
    const audio = window.game?.audio;
    if (!audio) return;

    // Initialization styling based on defaults
    sliderBgm.value = audio.bgmVolume;
    sliderSfx.value = audio.sfxVolume;

    const updateToggleUI = (btn, knob, isMuted) => {
        if (isMuted) {
            btn.classList.replace('bg-green-500', 'bg-gray-600');
            knob.classList.remove('translate-x-6');
            knob.classList.add('translate-x-0');
        } else {
            btn.classList.replace('bg-gray-600', 'bg-green-500');
            knob.classList.remove('translate-x-0');
            knob.classList.add('translate-x-6');
        }
    };

    btnBgm.addEventListener('click', () => {
        const isMuted = audio.toggleBgmMute();
        updateToggleUI(btnBgm, knobBgm, isMuted);
    });

    sliderBgm.addEventListener('input', (e) => {
        audio.setBgmVolume(parseFloat(e.target.value));
        if (audio.isBgmMuted && e.target.value > 0) {
            audio.toggleBgmMute();
            updateToggleUI(btnBgm, knobBgm, false);
        }
    });

    btnSfx.addEventListener('click', () => {
        const isMuted = audio.toggleSfxMute();
        updateToggleUI(btnSfx, knobSfx, isMuted);
    });

    sliderSfx.addEventListener('input', (e) => {
        audio.setSfxVolume(parseFloat(e.target.value));
        if (audio.isSfxMuted && e.target.value > 0) {
            audio.toggleSfxMute();
            updateToggleUI(btnSfx, knobSfx, false);
        }
    });

    // Submenu events
    document.getElementById('btn-open-audio')?.addEventListener('click', () => {
        const m = document.getElementById('modal-setting-audio');
        if(m) { m.classList.remove('hidden'); m.classList.add('flex'); }
    });
    document.getElementById('btn-close-audio')?.addEventListener('click', () => {
        const m = document.getElementById('modal-setting-audio');
        if(m) { m.classList.add('hidden'); m.classList.remove('flex'); }
    });
}
