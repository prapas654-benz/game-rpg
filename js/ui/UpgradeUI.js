// UpgradeUI.js
// Handles general upgrades like blessing and jobs

export function setupUpgradeEvents() {
    // Blessing Upgrade
    const blessBtn = document.getElementById('btn-upg-bless');
    if (blessBtn) {
        blessBtn.addEventListener('click', () => {
            const req = Math.floor(10 * Math.pow(1.6, window.gameState.blessingLevel - 1));
            if (window.gameState.blessingPoints >= req) {
                window.gameState.blessingPoints -= req;
                window.gameState.blessingLevel++;
                window.updateUI();
            }
        });
    }
    
    // Job Change Buttons
    document.querySelectorAll('.btn-job').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const job = btn.dataset.job;
            const lvl = window.gameState.level;
            const curr = window.gameState.jobId;
            
            if (curr === 'villager' && lvl >= 10 && ['warrior', 'mage', 'archer'].includes(job)) {
                window.gameState.jobId = job;
                window.updateUI();
            } else if (curr === 'warrior' && lvl >= 30 && job === 'hero') {
                window.gameState.jobId = job;
                window.updateUI();
            } else if (curr === 'mage' && lvl >= 30 && job === 'ice_mage') {
                window.gameState.jobId = job;
                window.updateUI();
            }
        });
    });

    // Sub-modals for blessing
    document.getElementById('btn-open-blessing')?.addEventListener('click', () => {
        const m = document.getElementById('modal-blessing');
        if(m) { m.classList.remove('hidden'); m.classList.add('flex'); window.updateUI(); }
    });
    document.getElementById('btn-close-blessing')?.addEventListener('click', () => {
        const m = document.getElementById('modal-blessing');
        if(m) { m.classList.add('hidden'); m.classList.remove('flex'); window.updateUI(); }
    });

    // Sub-modals for Job Tree
    document.getElementById('btn-open-job-tree')?.addEventListener('click', () => {
        const m = document.getElementById('modal-job-tree');
        if(m) { m.classList.remove('hidden'); m.classList.add('flex'); window.updateUI(); }
    });
    document.getElementById('btn-close-job-tree')?.addEventListener('click', () => {
        const m = document.getElementById('modal-job-tree');
        if(m) { m.classList.add('hidden'); m.classList.remove('flex'); window.updateUI(); }
    });
}
