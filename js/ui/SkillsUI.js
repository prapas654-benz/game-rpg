// SkillsUI.js
// Handles Skill deck, picker, and mastery UI

import { CombatSystem } from '../systems/CombatSystem.js';
import { SKILLS, RUNES } from '../constants/SkillConstants.js';
import { JOBS } from '../constants/JobConstants.js';

export function setupSkillEvents() {
    // UI Sub-Tabs for Skills/Mastery
    const subSkills = document.getElementById('subtab-btn-skills');
    const subMastery = document.getElementById('subtab-btn-mastery');
    const panelSkills = document.getElementById('subtab-skills');
    const panelMastery = document.getElementById('subtab-mastery');
    
    if (subSkills && subMastery) {
        subSkills.addEventListener('click', () => {
            subSkills.classList.add('text-amber-400', 'border-amber-400');
            subSkills.classList.remove('text-gray-500');
            subMastery.classList.remove('text-amber-400', 'border-amber-400');
            subMastery.classList.add('text-gray-500');
            panelSkills.classList.remove('hidden');
            panelMastery.classList.add('hidden');
        });
        subMastery.addEventListener('click', () => {
            subMastery.classList.add('text-amber-400', 'border-amber-400');
            subMastery.classList.remove('text-gray-500');
            subSkills.classList.remove('text-amber-400', 'border-amber-400');
            subSkills.classList.add('text-gray-500');
            panelMastery.classList.remove('hidden');
            panelSkills.classList.add('hidden');
        });
    }

    // Modal Close
    const btnClosePicker = document.getElementById('btn-close-picker');
    if (btnClosePicker) {
        btnClosePicker.addEventListener('click', () => {
            document.getElementById('modal-skill-picker').classList.add('hidden');
        });
    }

    // Mastery Upgrade Buttons
    document.querySelectorAll('.btn-mastery-up').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const pStats = CombatSystem.getPlayerStats(window.gameState);
            const pts = window.gameState.level - 1 - window.gameState.mastery.spent;
            if (pts > 0) {
                const stat = btn.dataset.stat;
                if (stat === 'crit' && window.gameState.mastery.crit >= 50) return;
                if (stat === 'dmgMult' && window.gameState.mastery.dmgMult >= 20) return;
                if (stat === 'spd' && window.gameState.mastery.spd >= 25) return;
                
                window.gameState.mastery[stat]++;
                window.gameState.mastery.spent++;
                
                // Recalculate max values
                const newStats = CombatSystem.getPlayerStats(window.gameState);
                window.gameState.maxHp = newStats.maxHp;
                window.gameState.maxMp = newStats.maxMp;
                
                window.updateUI();
            } else {
                window.showInfo('แต้มไม่พอ', 'คุณไม่มีแต้มวิวัฒนาการเหลืออยู่\nจะได้แต้มเพิ่มเมื่อเลเวลตัวละครเพิ่มขึ้น!', '💡', null, 'รับทราบ');
            }
        });
    });

    // Rune Info Card (Global Rune Upgrade)
    document.querySelectorAll('.rune-info-card').forEach(card => {
        card.addEventListener('click', () => {
            const type = card.dataset.runeType;
            const isSplit = type === RUNES.SPLIT;
            const name = isSplit ? 'รูนแยกร่าง (Split)' : 'รูนพายุ (Wind)';
            const desc = isSplit 
                ? `เพิ่มจำนวนครั้งในการโจมตีต่อ 1 รอบ ทำความเสียหายลดลงเล็กน้อยตามจำนวนฮิต` 
                : `เปลี่ยนการโจมตีจากเป้าหมายเดี่ยวเป็นวงกว้าง (AoE) ทำความเสียหายลดลงต่อเป้าหมาย`;
            const icon = isSplit ? '🦊' : '🌪️';
            
            const updateBubble = () => {
                const curLvl = window.gameState.runeLvls[type];
                const bp = window.gameState.blessingPoints;
                const newDesc = `${desc}\n\n[ เลเวลปัจจุบัน: ${curLvl} ]\n[ แต้ม BP คงเหลือ: ${bp} ]`;
                
                window.showInfo(name, newDesc, icon, () => {
                    const req = 10;
                    if (window.gameState.blessingPoints >= req) {
                        window.gameState.blessingPoints -= req;
                        window.gameState.runeLvls[type]++;
                        window.updateUI();
                        updateBubble(); 
                    } else {
                        window.showInfo('แต้มไม่พอ', 'คุณมีแต้มพรศักดิ์สิทธิ์ (BP) ไม่พอกับที่ระบุไว้\nต้องฆ่ามอนสเตอร์เพื่อหาแต้มเพิ่ม!', '❌', null, 'ตกลง');
                    }
                }, 'อัปเกรด (10 BP)', 'แต้ม BP จะได้จากการฆ่ามอนสเตอร์', false);
            };
            updateBubble();
        });
    });
}

export function initSkillGlobalFunctions() {
    let currentTargetSlot = 0;
    let currentPickerMode = 'attack'; // 'attack' or 'buff'
    
    window.openSkillPicker = function(slotIdx, mode = 'attack') {
        currentTargetSlot = slotIdx;
        currentPickerMode = mode;
        const pickerModal = document.getElementById('modal-skill-picker');
        const pickerList = document.getElementById('ui-picker-list');
        const pickerTitle = document.querySelector('#modal-skill-picker h2');
        if (!pickerModal || !pickerList) return;

        if (pickerTitle) pickerTitle.innerText = mode === 'buff' ? 'เลือกสกิลบัฟเพื่อติดตั้ง' : 'เลือกสกิลโจมตีเพื่อติดตั้ง';
        pickerList.innerHTML = '';
        
        const slots = mode === 'buff' ? window.gameState.buffSlots : window.gameState.skillSlots;
        const currentSkill = slots[slotIdx];

        if (currentSkill) {
            const clearBtn = document.createElement('div');
            clearBtn.className = 'bg-red-950/30 border border-red-500/40 p-3 rounded-lg flex items-center justify-center gap-3 mb-4 hover:bg-red-600/30 cursor-pointer transition-all text-red-400 font-bold';
            clearBtn.innerHTML = `<span>🗑️</span> <span>ถอดสกิลออก</span>`;
            clearBtn.onclick = () => {
                slots[currentTargetSlot] = null;
                window.updateUI();
                pickerModal.classList.add('hidden');
            };
            pickerList.appendChild(clearBtn);
        }

        const unlocked = CombatSystem.getUnlockedSkills(window.gameState.jobId);
        
        unlocked.forEach(sid => {
            const info = CombatSystem.getSkillStats(sid);
            const isBuff = !!info.buff;
            
            // Filter: mode 'buff' only shows buffs, 'attack' only shows non-buffs
            if (mode === 'buff' && !isBuff) return;
            if (mode === 'attack' && isBuff) return;

            const row = document.createElement('div');
            row.className = 'bg-[#1f1915] border border-[#3b3028] p-3 rounded-lg flex items-center gap-4 hover:border-amber-500 cursor-pointer transition-colors mb-2 last:mb-0 group';
            row.innerHTML = `
                <div class="text-3xl">${info.icon}</div>
                <div class="flex-1">
                    <div class="flex items-center gap-2">
                        <div class="font-bold text-white text-sm">${info.name}</div>
                        <button class="bg-[#3b3028] hover:bg-amber-600 w-5 h-5 rounded-full text-[10px] flex items-center justify-center text-gray-300 skill-info-btn">i</button>
                    </div>
                    <div class="text-[9px] text-gray-500 line-clamp-1">${info.desc}</div>
                </div>
                <div class="text-amber-500 font-bold text-xs">${(mode === 'buff' || sid === SKILLS.BASIC_ATTACK) ? 'สวมใส่ &raquo;' : 'เลือกรูน &raquo;'}</div>
            `;

            row.querySelector('.skill-info-btn').onclick = (e) => {
                e.stopPropagation();
                window.showSkillInfo(sid);
            };

            row.addEventListener('click', () => {
                // Check for uniqueness
                slots.forEach((s, idx) => {
                    if (s && s.skill === sid && idx !== currentTargetSlot) {
                        slots[idx] = null;
                    }
                });

                if (mode === 'buff' || sid === 'basic_attack') {
                    if (!slots[currentTargetSlot]) slots[currentTargetSlot] = {};
                    slots[currentTargetSlot].skill = sid;
                    slots[currentTargetSlot].rune = RUNES.NONE;
                    window.updateUI();
                    pickerModal.classList.add('hidden');
                } else {
                    window.selectRuneForSkill(sid);
                }
            });
            pickerList.appendChild(row);
        });

        pickerModal.classList.remove('hidden');
    };

    window.selectRuneForSkill = function(sid) {
        const pickerModal = document.getElementById('modal-skill-picker');
        const pickerList = document.getElementById('ui-picker-list');
        
        const info = CombatSystem.getSkillStats(sid);
        pickerList.innerHTML = `
            <div class="mb-4 text-center">
                <div class="text-4xl mb-2">${info.icon}</div>
                <div class="font-bold text-lg text-white">${info.name}</div>
                <div class="text-xs text-gray-400">เลือกรูนที่ต้องการติดตั้ง</div>
            </div>
            <div class="grid grid-cols-1 gap-2">
                <button class="rune-pick-btn bg-[#2a2420] border border-[#3b3028] p-4 rounded-xl flex items-center gap-4 hover:border-white transition-all" data-rune="none">
                    <span class="text-xl">⚪</span>
                    <div class="text-left">
                        <div class="font-bold text-white">ไม่ใส่รูน</div>
                        <div class="text-[9px] text-gray-500">คงไว้ซึ่งพลังดั้งเดิม</div>
                    </div>
                </button>
                <button class="rune-pick-btn bg-[#2a2420] border border-[#3b3028] p-4 rounded-xl flex items-center gap-4 hover:border-orange-500 transition-all font-bold" data-rune="split">
                    <span class="text-xl">🦊</span>
                    <div class="text-left">
                        <div class="font-bold text-orange-400">รูนแยกร่าง (Split)</div>
                        <div class="text-[9px] text-gray-500">โจมตีเพิ่มอีก ${window.gameState.runeLvls.split + 1} ฮิต</div>
                    </div>
                </button>
                <button class="rune-pick-btn bg-[#2a2420] border border-[#3b3028] p-4 rounded-xl flex items-center gap-4 hover:border-teal-500 transition-all font-bold" data-rune="wind">
                    <span class="text-xl">🌪️</span>
                    <div class="text-left">
                        <div class="font-bold text-teal-400">รูนพายุ (Wind)</div>
                        <div class="text-[9px] text-gray-500">เปลี่ยนดาเมจเป็นวงกว้าง AoE</div>
                    </div>
                </button>
                <button id="btn-clear-skill" class="mt-2 bg-red-950/40 border border-red-500/30 p-3 rounded-xl flex items-center justify-center gap-2 hover:bg-red-800/40 text-red-400 font-bold transition-all">
                    <span>🗑️</span>
                    <span class="text-sm">ถอดสกิลออก (ว่าง)</span>
                </button>
            </div>
            <button id="btn-back-to-skills" class="mt-4 text-[10px] text-gray-500 hover:text-white underline w-full text-center">กลับไปเลือกสกิลอื่น</button>
        `;

        document.getElementById('btn-back-to-skills').onclick = () => window.openSkillPicker(currentTargetSlot);
        document.getElementById('btn-clear-skill').onclick = () => {
            window.gameState.skillSlots[currentTargetSlot] = null;
            window.updateUI();
            pickerModal.classList.add('hidden');
        };
        
        document.querySelectorAll('.rune-pick-btn').forEach(btn => {
            btn.onclick = () => {
                const rune = btn.dataset.rune;
                
                window.gameState.skillSlots.forEach((slot, idx) => {
                    if (slot && slot.skill === sid && idx !== currentTargetSlot) {
                        window.gameState.skillSlots[idx] = null;
                    }
                });
                
                if (rune !== 'none') {
                    window.gameState.skillSlots.forEach((slot, idx) => {
                        if (slot && slot.rune === rune && idx !== currentTargetSlot) {
                            slot.rune = 'none'; 
                        }
                    });
                }
                
                if (!window.gameState.skillSlots[currentTargetSlot]) window.gameState.skillSlots[currentTargetSlot] = {};
                window.gameState.skillSlots[currentTargetSlot].skill = sid;
                window.gameState.skillSlots[currentTargetSlot].rune = rune;
                
                window.updateUI();
                pickerModal.classList.add('hidden');
            };
        });
    };

    window.showSkillInfo = function(sid) {
        const info = CombatSystem.getSkillStats(sid);
        const name = `${info.name} ${info.icon}`;
        const cdText = (info.cooldown > 0) ? `${(info.cooldown/1000).toFixed(1)} วินาที` : 'ไม่มี';
        
        let desc = `${info.desc}\n\n`;
        const curLvl = window.gameState.skillLvls?.[sid] || 1;
        
        if (info.buff) {
            const durationText = info.buff.duration ? `${(info.buff.duration/1000).toFixed(0)} วินาที` : 'ถาวร';
            if (sid === SKILLS.DOUBLE_CAST) {
                const dcChance = Math.min(35, 15 + (curLvl - 1) * 2);
                desc += `⚡ โอกาส Double Cast: ${dcChance}%\n` +
                        `⏳ ระยะเวลา: ${durationText}\n`;
            } else if (sid === SKILLS.FROST_NOVA) {
                desc += `🛡️ ลดความเสียหาย: ${(100 - info.buff.value * 100).toFixed(0)}%\n` +
                        `⏳ ระยะเวลา: ${durationText}\n`;
            } else {
                desc += `✨ สถานะ: +${(info.buff.value * 100 - 100).toFixed(0)}%\n` +
                        `⏳ ระยะเวลา: ${durationText}\n`;
            }
        } else if (info.dmgMult !== undefined) {
            desc += `🔹 ความแรง: x${(info.dmgMult || 0).toFixed(1)}\n` +
                    `🔹 จำนวนฮิต: ${info.hits || 0}\n` +
                    `🔹 เป้าหมาย: ${info.maxTargets || 0}\n`;
        }
        
        desc += `⏱️ คูลดาวน์: ${cdText}\n` +
                `💧 ใช้มานา: ${info.manaCost || 0} MP`;
                
        const bpReq = (sid === SKILLS.BASIC_ATTACK) ? 5 * curLvl : 20 * curLvl;
        
        desc += `\n\n⭐ ระดับสกิลปัจจุบัน: Lv.${curLvl}`;
        if (sid === SKILLS.DRAGON_SWORD_RAIN) {
            desc += `\nดาบที่ตก: ${10 + (curLvl * 5)} เล่ม`;
        } else if (sid === SKILLS.DIVINE_LIGHTNING_STORM) {
            desc += `\nสายฟ้าต่อวินาที: ${4 + Math.floor(curLvl / 2)} ครั้ง`;
        } else if (sid === SKILLS.DOUBLE_CAST) {
            const dcChance = Math.min(35, 15 + (curLvl - 1) * 2);
            desc += `\nโอกาส: ${dcChance}%`;
        } else if (sid === SKILLS.METEOR_RAIN) {
            desc += `\nอุกกาบาต: ${8 + Math.floor(curLvl * 1.5)} ลูก`;
        }
        
        window.showInfo(name, desc, info.icon, () => {
            if (window.gameState.blessingPoints >= bpReq) {
                window.gameState.blessingPoints -= bpReq;
                if (!window.gameState.skillLvls) window.gameState.skillLvls = {};
                window.gameState.skillLvls[sid] = curLvl + 1;
                window.updateUI();
                // Refresh the bubble with updated stats and next level cost
                window.showSkillInfo(sid); 
            } else {
                window.showInfo('แต้มไม่พอ', 'แต้มพรศักดิ์สิทธิ์ (BP) ไม่พอสำหรับการอัปเกรด!', '❌', null, 'ตกลง');
            }
        }, `อัปเกรด (ใช้ ${bpReq} BP)`, 'แต้ม BP ได้จากการฆ่ามอนสเตอร์', false);
    };
}
