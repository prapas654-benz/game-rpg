// UIManager.js
// Handles core UI navigation, tabs, and generic modals

export function setupUITabs() {
    const tabs = document.querySelectorAll('.nav-tab');
    const contents = document.querySelectorAll('.tab-content');
    
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            contents.forEach(c => c.classList.add('hidden'));
            
            tab.classList.add('active');
            
            const targetId = tab.getAttribute('data-target');
            const targetEl = document.getElementById(targetId);
            if(targetEl) targetEl.classList.remove('hidden');
        });
    });
}

/**
 * Shows a generic info modal with optional action button
 */
export function showInfo(title, desc, icon = '❓', actionCallback = null, actionText = 'ตกลง', subtext = null, closeOnAction = true, secondaryActionCallback = null, secondaryActionText = null) {
    const modal = document.getElementById('modal-info-bubble');
    const actionArea = document.getElementById('info-bubble-action-area');
    const actionBtn = document.getElementById('info-bubble-action-btn');
    const subtextEl = document.getElementById('info-bubble-subtext');
    if (!modal) return;
    
    document.getElementById('info-bubble-title').innerText = title;
    document.getElementById('info-bubble-desc').innerText = desc;
    document.getElementById('info-bubble-icon').innerText = icon;
    
    // Clear existing extra buttons
    const oldSecondary = document.getElementById('info-bubble-secondary-btn');
    if (oldSecondary) oldSecondary.remove();

    if (actionCallback) {
        actionArea.classList.remove('hidden');
        actionBtn.innerText = actionText;
        actionBtn.onclick = () => {
            actionCallback();
            if (closeOnAction) {
                modal.classList.add('hidden');
                modal.classList.remove('flex');
            }
        };

        if (secondaryActionCallback && secondaryActionText) {
            const secBtn = document.createElement('button');
            secBtn.id = 'info-bubble-secondary-btn';
            secBtn.className = 'flex-1 bg-red-700 hover:bg-red-600 text-white font-black py-3 rounded-xl transition-all active:scale-95 shadow-lg';
            secBtn.innerText = secondaryActionText;
            secBtn.onclick = () => {
                secondaryActionCallback();
                if (closeOnAction) {
                    modal.classList.add('hidden');
                    modal.classList.remove('flex');
                }
            };
            actionArea.appendChild(secBtn);
            actionBtn.className = 'flex-1 bg-amber-600 hover:bg-amber-500 text-white font-black py-3 rounded-xl transition-all active:scale-95 shadow-lg';
        } else {
            actionBtn.className = 'w-full bg-amber-600 hover:bg-amber-500 text-white font-black py-3 rounded-xl transition-all active:scale-95 shadow-lg';
        }

        if (subtext) {
            subtextEl.innerText = subtext;
            subtextEl.classList.remove('hidden');
        } else {
            subtextEl.classList.add('hidden');
        }
    } else {
        actionArea.classList.add('hidden');
    }
    
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

export function setupGenericModalEvents() {
    // Tooltip Info Bubble Close
    const btnCloseBubble = document.getElementById('btn-close-bubble');
    if (btnCloseBubble) {
        btnCloseBubble.addEventListener('click', () => {
             document.getElementById('modal-info-bubble').classList.add('hidden');
             document.getElementById('modal-info-bubble').classList.remove('flex');
        });
    }
}
