// app.js
// Main entry point for the Idle RPG game - Refactored for Modularity

import { StorageAdapter } from './data/StorageAdapter.js';
import { LocalStorageDB } from './data/LocalStorageDB.js';
import { Game } from './core/Game.js';
import { CombatSystem } from './systems/CombatSystem.js';
import { GameConfig } from './config/GameConfig.js';

// Import UI Modules
import { setupUITabs, setupGenericModalEvents, showInfo } from './ui/UIManager.js';
import { setupSettingsAudio } from './ui/SettingsUI.js';
import { setupInventoryEvents, initInventoryGlobalFunctions } from './ui/InventoryUI.js';
import { setupSkillEvents, initSkillGlobalFunctions } from './ui/SkillsUI.js';
import { setupUpgradeEvents } from './ui/UpgradeUI.js';

import { defaultState } from './data/DefaultState.js';
import { JOBS } from './constants/JobConstants.js';
import { SKILLS, BUFF_TYPES } from './constants/SkillConstants.js';
import { COLORS } from './constants/UIConstants.js';

// Global State
window.gameState = null;
const storageAdapter = new StorageAdapter();

window.updateUI = function () {
    if (!window.gameState) return;

    // --- Header & Stats ---
    document.getElementById('ui-level').innerText = `Lv.${window.gameState.level}`;
    document.getElementById('ui-gold').innerText = Math.floor(window.gameState.gold);
    document.getElementById('ui-bp').innerText = window.gameState.blessingPoints;

    // HP / MP Orbs Filling
    const hpOrb = document.getElementById('ui-hp-fill');
    const mpOrb = document.getElementById('ui-mp-fill');
    if (hpOrb) {
        const hpPct = Math.min(100, (window.gameState.hp / window.gameState.maxHp) * 100);
        hpOrb.style.height = `${hpPct}%`;
    }
    if (mpOrb) {
        const mpPct = Math.min(100, (window.gameState.mp / window.gameState.maxMp) * 100);
        mpOrb.style.height = `${mpPct}%`;
    }
    if (document.getElementById('ui-hp-text')) document.getElementById('ui-hp-text').innerText = `${Math.floor(window.gameState.hp)}/${window.gameState.maxHp}`;
    if (document.getElementById('ui-mp-text')) document.getElementById('ui-mp-text').innerText = `${Math.floor(window.gameState.mp)}/${window.gameState.maxMp}`;

    const maxExp = GameConfig.LEVELING.getRequiredExp(window.gameState.level);
    window.gameState.maxExp = maxExp; // Keep in sync
    const expPercent = Math.min(100, (window.gameState.exp / maxExp) * 100);
    if (document.getElementById('ui-exp-bar')) document.getElementById('ui-exp-bar').style.width = `${expPercent}%`;
    if (document.getElementById('ui-exp-text')) document.getElementById('ui-exp-text').innerText = `EXP ${Math.floor(window.gameState.exp)}/${Math.floor(maxExp)}`;

    // ATK / DEF Display
    const uiAtk = document.getElementById('ui-atk');
    if (uiAtk) {
        const stats = CombatSystem.getPlayerStats(window.gameState);
        const displayAtk = Math.floor(stats.atk * Math.pow(window.gameState.level, 1.2));
        if (displayAtk >= 1000000) uiAtk.innerText = (displayAtk / 1000000).toFixed(1) + 'M';
        else if (displayAtk >= 1000) uiAtk.innerText = (displayAtk / 1000).toFixed(1) + 'K';
        else uiAtk.innerText = displayAtk.toLocaleString();
    }

    const uiCrit = document.getElementById('ui-crit');
    if (uiCrit) uiCrit.innerText = `${CombatSystem.getPlayerStats(window.gameState).crit}%`;

    if (document.getElementById('ui-stage')) document.getElementById('ui-stage').innerText = `Stage ${window.gameState.stage} - Wave ${window.gameState.wave || 1}/10`;
    const progressPct = ((window.gameState.wave || 1) / 10) * 100;
    if (document.getElementById('ui-stage-progress')) document.getElementById('ui-stage-progress').style.width = `${Math.min(100, progressPct)}%`;

    // --- Job & Icons ---
    const jobCfg = GameConfig.JOBS[window.gameState.jobId] || GameConfig.JOBS.villager;
    if (document.getElementById('ui-class')) document.getElementById('ui-class').innerText = jobCfg.name;
    if (document.getElementById('ui-profile-icon')) document.getElementById('ui-profile-icon').innerText = jobCfg.icon;

    // --- HUD Buffs (Active Buffs) ---
    const buffContainer = document.getElementById('ui-buffs-container');
    if (buffContainer) {
        buffContainer.innerHTML = '';
        if (window.gameState.activeBuffs && window.gameState.activeBuffs.length > 0) {
            window.gameState.activeBuffs.forEach(buff => {
                const el = document.createElement('div');
                // Use a color map or default to a generic buff color
                const buffColor = (buff.type === BUFF_TYPES.ATK_MULT) ? 'bg-red-900 border-red-500' :
                    (buff.type === BUFF_TYPES.MP_REGEN) ? 'bg-blue-900 border-blue-500' :
                        'bg-amber-900 border-amber-500';

                el.className = `w-4 h-4 ${buffColor} border rounded-sm flex items-center justify-center text-[8.5px] shadow-lg cursor-help relative group active:scale-90 transition-transform`;
                el.innerHTML = buff.icon;

                // Add remaining duration overlay if desired
                const timeLeft = (buff.duration / 1000).toFixed(0);
                el.title = `${buff.name}: ${timeLeft}s`;

                el.onclick = () => window.showInfo(buff.name, `ได้รับสถานะพิเศษ: ${buff.desc}\nเวลาคงเหลือ: ${timeLeft} วินาที`, buff.icon);
                buffContainer.appendChild(el);
            });
        }
    }

    // --- Blessing UI ---
    const blessReq = Math.floor(10 * Math.pow(1.6, window.gameState.blessingLevel - 1));
    if (document.getElementById('ui-bless-lvl')) document.getElementById('ui-bless-lvl').innerText = window.gameState.blessingLevel;
    if (document.getElementById('ui-bless-current')) document.getElementById('ui-bless-current').innerText = window.gameState.blessingPoints;
    if (document.getElementById('ui-bless-req')) document.getElementById('ui-bless-req').innerText = blessReq;

    const blessPct = Math.min(100, (window.gameState.blessingPoints / blessReq) * 100);
    if (document.getElementById('ui-bless-bar')) document.getElementById('ui-bless-bar').style.width = `${blessPct}%`;
    const blessBtn = document.getElementById('btn-upg-bless');
    if (blessBtn) {
        blessBtn.disabled = window.gameState.blessingPoints < blessReq;
        blessBtn.classList.toggle('opacity-50', window.gameState.blessingPoints < blessReq);
    }

    // --- Skill Library ---
    const skillLib = document.getElementById('ui-skill-library');
    if (skillLib) {
        skillLib.innerHTML = '';
        const unlocked = CombatSystem.getUnlockedSkills(window.gameState.jobId);
        unlocked.forEach(sid => {
            const info = CombatSystem.getSkillStats(sid);
            const el = document.createElement('div');
            el.className = 'aspect-square bg-theme-bgPanel border border-theme-borderMain rounded-xl flex items-center justify-center text-3xl shadow-inner relative cursor-pointer hover:border-amber-500 transition-all active:scale-95';
            el.innerHTML = `<span>${info.icon}</span>`;
            el.onclick = () => window.showSkillInfo(sid);
            skillLib.appendChild(el);
        });
    }

    // --- Inventory UI ---
    const invList = document.getElementById('ui-inv-list');
    if (invList) {
        invList.innerHTML = '';
        if (!window.currentInvFilter) window.currentInvFilter = 'all';
        let displayList = [...window.gameState.inventory];
        Object.values(window.gameState.equipped).forEach(eq => { if (eq) displayList.push({ ...eq, isEquipped: true }); });

        const filtered = displayList.filter(item => window.currentInvFilter === 'all' || window.currentInvFilter.split(',').includes(item.type));
        const rarityScore = { 'Legendary': 5, 'Epic': 4, 'Rare': 3, 'Uncommon': 2, 'Common': 1 };
        filtered.sort((a, b) => {
            if (a.isEquipped && !b.isEquipped) return -1;
            if (!a.isEquipped && b.isEquipped) return 1;
            const scoreDiff = (rarityScore[b.rarity] || 0) - (rarityScore[a.rarity] || 0);
            if (scoreDiff !== 0) return scoreDiff;
            return ((b.bonusAtk || 0) + (b.bonusCrit || 0) + (b.bonusHp || 0)) - ((a.bonusAtk || 0) + (a.bonusCrit || 0) + (a.bonusHp || 0));
        });

        if (filtered.length === 0) {
            invList.innerHTML = `<div class="col-span-4 flex flex-col items-center justify-center opacity-30 mt-6"><div class="text-3xl mb-1">🎒</div><p class="text-[9px] font-bold tracking-wider pt-1">ไม่มีไอเทม</p></div>`;
        } else {
            filtered.forEach(item => {
                const el = document.createElement('div');
                el.className = "aspect-square bg-gradient-to-t from-black to-[#161413] border border-[#3b3028] rounded-xl flex items-center justify-center relative cursor-pointer hover:scale-105 hover:border-amber-500 transition-all overflow-hidden";
                el.style.borderColor = item.color;
                if (item.isEquipped) {
                    el.innerHTML += `<div class="absolute -top-1 opacity-10 text-[40px] pointer-events-none">E</div>`;
                    el.innerHTML += `<div class="absolute bottom-0 w-full bg-green-900/90 text-white text-center text-[7px] font-black py-0.5 border-t border-green-500 truncate">ใช้อยู่</div>`;
                }
                const iconMap = { weapon: '⚔️', helmet: '🪖', chest: '👕', wings: '👼', ring: '💍', necklace: '📿' };
                el.innerHTML += `<div class="text-3xl filter drop-shadow-lg pointer-events-none">${iconMap[item.type] || '❓'}</div>`;
                const rarityDot = document.createElement('div');
                rarityDot.className = "absolute top-1.5 left-1.5 w-1.5 h-1.5 rounded-full pointer-events-none";
                rarityDot.style.backgroundColor = item.color;
                el.appendChild(rarityDot);
                el.onclick = () => {
                    if (item.isEquipped) window.showItemDetails({ type: 'equipped', slot: item.type });
                    else {
                        const realIdx = window.gameState.inventory.findIndex(i => i.id === item.id);
                        if (realIdx > -1) window.showItemDetails({ type: 'inventory', index: realIdx });
                    }
                };

                invList.appendChild(el);
            });
        }
    }

    // --- Equipment Summary ---
    ['weapon', 'helmet', 'chest', 'wings', 'ring', 'necklace'].forEach(type => {
        const el = document.getElementById(`ui-eq-${type}`);
        if (el) {
            const gear = window.gameState.equipped[type];
            if (gear) {
                let sText = (gear.bonusAtk ? `+${gear.bonusAtk} ATK ` : '') + (gear.bonusCrit ? `+${gear.bonusCrit}% CRT ` : '') + (gear.bonusHp ? `+${gear.bonusHp} HP` : '');
                el.innerHTML = `
                    <div class="flex flex-col items-center justify-between h-full w-full py-1">
                        <div class="flex flex-col items-center flex-1 justify-center">
                            <span style="color:${gear.color}" class="font-black text-[10px] leading-tight mb-0.5">${gear.name}</span>
                            <span class="text-[8px] text-gray-400 font-bold uppercase tracking-tighter opacity-80">${sText.trim()}</span>
                        </div>
                        <button onclick="window.unequipItem('${type}')" class="w-full mt-2 bg-red-900/60 hover:bg-red-600 border border-red-500/30 py-1 rounded-lg text-white font-black text-[9px]">ถอดออก</button>
                    </div>
                `;
            } else el.innerHTML = "<span class='opacity-20 text-[9px] font-black tracking-widest'>ว่าง</span>";
        }
    });

    // --- Buff Skills Deck ---
    const buffDeck = document.getElementById('ui-buff-deck');
    if (buffDeck) {
        buffDeck.innerHTML = '';
        window.gameState.buffSlots.forEach((slot, idx) => {
            const el = document.createElement('div');
            el.className = 'w-12 h-12 bg-[#1a1c23] border border-[#3b3028] rounded-xl flex items-center justify-center text-2xl relative cursor-pointer hover:border-amber-500 transition-all shadow-lg';
            if (slot && slot.skill) {
                const sInfo = CombatSystem.getSkillStats(slot.skill);
                el.innerHTML = `<span>${sInfo.icon}</span>`;

                // Cooldown overlay (using a separate buff index offset for game logic later)
                const gameSlotIdx = 5 + idx; // Buffs start after the 5 main slots
                if (window.gameInstance && window.gameInstance.slotCooldowns[gameSlotIdx] > 0) {
                    const cd = window.gameInstance.slotCooldowns[gameSlotIdx];
                    const baseCD = sInfo.cooldown;
                    const pct = Math.min(100, (cd / baseCD) * 100);
                    el.innerHTML += `
                        <div class="absolute inset-0 bg-black/60 rounded-xl overflow-hidden flex items-center justify-center pointer-events-none">
                            <div class="absolute bottom-0 left-0 w-full bg-blue-500/30" style="height: ${pct}%"></div>
                            <span class="text-[9px] font-black text-white">${(cd / 1000).toFixed(0)}s</span>
                        </div>
                    `;
                }
            } else {
                el.innerHTML = `<span class="text-gray-700 text-[10px] font-black">BUFF</span>`;
            }
            el.onclick = () => window.openSkillPicker(idx, 'buff');
            buffDeck.appendChild(el);
        });
    }

    // --- Skills Deck ---
    const activeDeck = document.getElementById('ui-active-deck');
    if (activeDeck) {
        activeDeck.innerHTML = '';
        window.gameState.skillSlots.forEach((slot, idx) => {
            const el = document.createElement('div');
            el.className = 'w-full aspect-square bg-[#1a1c23] border border-[#3b3028] rounded-xl flex items-center justify-center text-3xl relative cursor-pointer hover:border-amber-500 transition-all';
            if (slot && slot.skill) {
                const sInfo = CombatSystem.getSkillStats(slot.skill);
                el.innerHTML = `<span>${sInfo.icon}</span>`;

                // Cooldown overlay
                if (window.gameInstance && window.gameInstance.slotCooldowns[idx] > 0) {
                    const cd = window.gameInstance.slotCooldowns[idx];
                    const pts = CombatSystem.getPlayerStats(window.gameState);
                    const baseCD = (slot.skill === 'basic_attack') ? sInfo.speed : sInfo.cooldown;
                    const totalCD = baseCD / (1 + pts.spdBonus);
                    const pct = Math.min(100, (cd / totalCD) * 100);

                    el.innerHTML += `
                        <div class="absolute inset-0 bg-black/50 rounded-2xl overflow-hidden flex items-center justify-center pointer-events-none">
                            <div class="absolute bottom-0 left-0 w-full bg-amber-500/30" style="height: ${pct}%"></div>
                            <span class="text-[10px] font-black text-white drop-shadow-md z-10">${(cd / 1000).toFixed(1)}s</span>
                        </div>
                    `;
                }

                if (slot.rune !== 'none') {
                    const rIco = slot.rune === 'split' ? '🦊' : '🌪️';
                    el.innerHTML += `<div class="absolute -bottom-2 -right-2 bg-[#221d19] rounded-lg border border-[#5c4a3d] text-[12px] w-6 h-6 flex items-center justify-center shadow-lg z-20">${rIco}</div>`;
                }
            } else el.innerHTML = `<span class="text-gray-600 text-[10px] font-bold">ว่าง</span>`;
            el.onclick = () => window.openSkillPicker(idx);
            activeDeck.appendChild(el);
        });
    }

    // --- Rune Levels ---
    if (document.querySelector('.ui-rune-split-lvl')) document.querySelector('.ui-rune-split-lvl').innerText = window.gameState.runeLvls.split;
    if (document.querySelector('.ui-rune-wind-lvl')) document.querySelector('.ui-rune-wind-lvl').innerText = window.gameState.runeLvls.wind;

    // --- Mastery Points ---
    const mastery = window.gameState.mastery || {};
    const pts = Math.max(0, window.gameState.level - 1 - (mastery.spent || 0));
    if (document.getElementById('ui-mastery-pts')) document.getElementById('ui-mastery-pts').innerText = pts;

    // Update individual mastery labels
    const masteryLabels = ['atk', 'crit', 'dmgMult', 'hp', 'mp', 'spd', 'def', 'hpRegen', 'mpRegen'];
    masteryLabels.forEach(key => {
        const span = document.getElementById(`ui-mastery-${key.toLowerCase()}-lvl`);
        if (span) span.innerText = mastery[key] || 0;
    });

    // --- Job Cards UI Sync ---
    const jobList = document.getElementById('ui-job-list');
    if (jobList) {
        jobList.innerHTML = '';
        Object.entries(GameConfig.JOBS).forEach(([id, job]) => {
            if (id === JOBS.VILLAGER) return; // Skip base

            const isCurrent = window.gameState.jobId === id;
            const isSoon = job.isComingSoon;
            const isParent = window.gameState.jobId === job.parent;
            const isLevelMet = window.gameState.level >= job.reqLevel;
            const canUnlock = isParent && !isCurrent && !isSoon;

            const card = document.createElement('div');
            card.className = `p-4 rounded-3xl border-2 transition-all shadow-xl relative overflow-hidden group ${isSoon ? 'bg-zinc-900 border-zinc-800 opacity-60 grayscale cursor-not-allowed' :
                isCurrent ? 'bg-gradient-to-br from-amber-600 to-amber-900 border-amber-400 scale-105' :
                    isParent ? 'bg-[#2a1e16] border-[#5c4a3d] hover:border-amber-500 hover:scale-[1.02] cursor-pointer' :
                        'bg-black/40 border-zinc-800 opacity-50 grayscale'
                }`;

            let statusHTML = '';
            if (isSoon) {
                statusHTML = `<span class="bg-zinc-800 text-zinc-400 px-3 py-1 rounded-full text-[10px] uppercase font-black shadow-md">Soon</span>`;
            } else if (isCurrent) {
                statusHTML = `<span class="bg-amber-400 text-black px-3 py-1 rounded-full text-[10px] uppercase font-black shadow-md">Active</span>`;
            } else if (isParent) {
                if (isLevelMet) {
                    statusHTML = `<button class="bg-amber-600 hover:bg-amber-500 text-white px-4 py-1.5 rounded-full text-[11px] font-black uppercase shadow-lg transition-all active:scale-95">Unlock</button>`;
                } else {
                    statusHTML = `<button disabled class="bg-zinc-700 text-zinc-400 px-4 py-1.5 rounded-full text-[10px] font-black uppercase opacity-50 cursor-not-allowed">LV.${job.reqLevel} Req</button>`;
                }
            } else {
                statusHTML = `<span class="text-zinc-500 text-[10px] font-bold">Locked</span>`;
            }

            card.innerHTML = `
                <div class="flex flex-col items-center gap-3 relative z-10">
                    <div class="w-16 h-16 bg-black/40 rounded-2xl flex items-center justify-center text-4xl shadow-inner border border-white/5">${job.icon}</div>
                    <div class="text-center">
                        <div class="text-sm font-black text-white uppercase tracking-wider">${job.name}</div>
                        <div class="mt-2 text-center h-6 flex items-center justify-center">${statusHTML}</div>
                    </div>
                </div>
                ${isSoon ? '<div class="absolute inset-0 flex items-center justify-center pointer-events-none z-20"><div class="rotate-[-25deg] bg-amber-500 text-black font-black px-8 text-[11px] shadow-2xl">COMING SOON</div></div>' : ''}
            `;

            if (canUnlock && isLevelMet) {
                card.onclick = () => {
                    window.gameState.jobId = id;
                    window.updateUI();
                };
            }
            jobList.appendChild(card);
        });
    }

    // --- Job Tree Modal Sync (The one in the screenshot) ---
    const treeJobs = [JOBS.WARRIOR, JOBS.MAGE, JOBS.HERO, JOBS.ICE_MAGE];
    treeJobs.forEach(j => {
        const card = document.getElementById(`ui-card-${j}`);
        if (!card) return;

        const jobCfg = GameConfig.JOBS[j];
        const isCurrent = window.gameState.jobId === j;
        const isParentMatch = window.gameState.jobId === jobCfg.parent;
        const isLevelMet = window.gameState.level >= jobCfg.reqLevel;

        const btn = card.querySelector('.btn-job');
        const reqText = card.querySelector('.job-req');
        const title = card.querySelector('h4');

        if (isCurrent) {
            card.classList.remove('opacity-40', 'grayscale', 'opacity-50');
            card.classList.add('border-amber-400', 'bg-amber-900/40');
            if (btn) {
                btn.innerText = 'ใช้อยู่';
                btn.className = 'btn-job absolute right-3 top-3 text-[9px] bg-green-600/80 text-white px-3 py-1.5 rounded-lg';
                btn.disabled = true;
                btn.classList.remove('hidden');
            }
            if (reqText) reqText.classList.add('hidden');
            if (title) title.classList.remove('text-opacity-50');
        } else if (isParentMatch) {
            card.classList.remove('opacity-40', 'grayscale', 'opacity-50');
            card.classList.add('border-[#4a3625]');
            if (title) title.classList.remove('text-opacity-50');

            if (btn) {
                btn.classList.remove('hidden');
                btn.innerText = 'เปลี่ยนอาชีพ';
                if (isLevelMet) {
                    btn.disabled = false;
                    btn.className = 'btn-job absolute right-3 top-3 text-[10px] bg-amber-600 hover:bg-amber-500 text-white px-3 py-1.5 rounded-lg shadow-lg';
                    if (reqText) reqText.classList.add('hidden');
                } else {
                    btn.disabled = true;
                    btn.className = 'btn-job absolute right-3 top-3 text-[10px] bg-zinc-700 text-zinc-400 px-3 py-1.5 rounded-lg opacity-50 cursor-not-allowed';
                    if (reqText) {
                        reqText.classList.remove('hidden');
                        reqText.innerText = `ต้องการเลเวล ${jobCfg.reqLevel}`;
                    }
                }
            }
        } else {
            // Not parent and not current -> Locked
            card.classList.add('opacity-40', 'grayscale');
            if (btn) btn.classList.add('hidden');
            if (reqText) reqText.classList.add('hidden');
            if (title) title.classList.add('text-opacity-50');
        }
    });
};

function initStyleVariables() {
    Object.entries(COLORS).forEach(([key, val]) => {
        if (typeof val === 'string') {
            document.documentElement.style.setProperty(`--color-${key.toLowerCase().replace(/_/g, '-')}`, val);
        } else if (typeof val === 'object') {
            Object.entries(val).forEach(([subKey, subVal]) => {
                document.documentElement.style.setProperty(`--color-${key.toLowerCase()}-${subKey.toLowerCase().replace(/_/g, '-')}`, subVal);
            });
        }
    });
}

async function init() {
    initStyleVariables();
    console.log("Initializing Idle RPG...");
    storageAdapter.setProvider(new LocalStorageDB());

    const savedState = await storageAdapter.loadState();
    if (savedState) {
        window.gameState = { ...defaultState, ...savedState };
        window.gameState.mastery = { ...defaultState.mastery, ...(savedState.mastery || {}) };
    } else {
        window.gameState = JSON.parse(JSON.stringify(defaultState));
    }

    window.showInfo = showInfo;
    initInventoryGlobalFunctions();
    initSkillGlobalFunctions();

    setupUITabs();
    setupGenericModalEvents();
    setupUpgradeEvents();
    setupInventoryEvents();
    setupSkillEvents();

    const game = new Game('gameCanvas');
    window.game = game;
    game.start();

    setupSettingsAudio();
    window.showCharacterStatus = function () {
        if (!window.gameState) return;
        const stats = CombatSystem.getPlayerStats(window.gameState);
        const job = GameConfig.JOBS[window.gameState.jobId] || GameConfig.JOBS[JOBS.VILLAGER];

        const content = `
อาชีพ: ${job.name} (Level ${window.gameState.level})

❤ พลังชีวิต: ${Math.floor(window.gameState.hp)} / ${stats.maxHp}
💧 มานา: ${Math.floor(window.gameState.mp)} / ${stats.maxMp}
⚔ พลังโจมตี: ${stats.atk.toLocaleString()} (+x${(stats.dmgMult - 1).toFixed(1)} Bonus)
🛡 พลังป้องกัน: ${stats.def}
💥 คริติคอล: ${stats.crit}%
👟 ความเร็ว: +${(stats.spdBonus * 100).toFixed(0)}%
🩸 ฟื้นฟู HP: ${(stats.hpRegen * 100).toFixed(1)}% / วินาที
🌌 ฟื้นฟู MP: ${(stats.mpRegen * 100).toFixed(1)}% / วินาที
        `.trim();

        window.showInfo('ข้อมูลตัวละคร', content, '📜', null, 'ตกลง');
    };

    const profileBtn = document.getElementById('btn-profile-status');
    if (profileBtn) profileBtn.onclick = window.showCharacterStatus;

    window.updateUI();

    // --- Security Check Loop ---
    import('./systems/LogicGuard.js').then(({ logicGuard }) => {
        logicGuard.setOnTamper((msg) => {
            window.showInfo('พบความไม่ปกติ!', `โปรดรีโหลดเกม: ${msg}`, '🛑', () => location.reload(), 'รีโหลด');
        });

        // Loop runs every 2.5 seconds to be lighter on the thread
        setInterval(() => {
            try {
                logicGuard.verify();
                if (window.gameState) {
                    // Smart Gold Watchdog
                    const maxGoldChange = 50000 + (window.gameState.level * 10000);
                    logicGuard.watchValue('Gold', window.gameState.gold, maxGoldChange);

                    // Level Watchdog
                    logicGuard.watchValue('Level', window.gameState.level, 1);

                    // BP Watchdog
                    logicGuard.watchValue('BP', window.gameState.blessingPoints, 1000);
                }
            } catch (e) {
                console.warn("[LogicGuard] Security check skipped due to state transition.");
            }
        }, 2500);
    });



    setInterval(() => {
        storageAdapter.saveState(window.gameState);
    }, 5000);
}

window.addEventListener('DOMContentLoaded', init);

