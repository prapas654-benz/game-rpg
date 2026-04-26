// InventoryUI.js
// Handles inventory grid, item details modal, and equipping logic
import { ITEM_TYPES, RARITIES } from '../constants/ItemConstants.js';

export function setupInventoryEvents() {
    // Inventory Filter Events
    document.querySelectorAll('.inv-filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            window.currentInvFilter = btn.dataset.filter;
            document.querySelectorAll('.inv-filter-btn').forEach(b => {
                b.classList.remove('bg-amber-600', 'text-black');
                b.classList.add('bg-theme-bgPanel', 'text-gray-400');
            });
            btn.classList.add('bg-amber-600', 'text-black');
            btn.classList.remove('bg-theme-bgPanel', 'text-gray-400');
            window.updateUI();
        });
    });

    // Submenu Modals
    document.getElementById('btn-open-bag')?.addEventListener('click', () => {
        const m = document.getElementById('modal-bag');
        if(m) { m.classList.remove('hidden'); m.classList.add('flex'); window.updateUI(); }
    });
    document.getElementById('btn-close-bag')?.addEventListener('click', () => {
        const m = document.getElementById('modal-bag');
        if(m) { m.classList.add('hidden'); m.classList.remove('flex'); window.updateUI(); }
    });

    // Item Detail Modal Close
    const btnCloseItemInfo = document.getElementById('btn-close-item-info');
    if (btnCloseItemInfo) {
        btnCloseItemInfo.addEventListener('click', () => {
             document.getElementById('modal-item-info').classList.add('hidden');
             document.getElementById('modal-item-info').classList.remove('flex');
        });
    }

    // Sell All Button
    document.getElementById('btn-sell-all').addEventListener('click', () => {
        if (window.gameState.inventory.length === 0) return;
        
        window.showInfo(
            'ย่อยสลายไอเทมทั้งหมด',
            `ทิ้งไอเทมทั้งหมดในกระเป๋า (${window.gameState.inventory.length} ชิ้น) เพื่อแลกเป็น Gold ใช่หรือไม่?`,
            '🗑️',
            () => {
                let goldGain = 0;
                window.gameState.inventory.forEach(item => {
                    goldGain += (item.bonusAtk ? item.bonusAtk * 2 : 0) + (item.bonusCrit ? item.bonusCrit * 10 : 0) + (item.bonusHp ? item.bonusHp * 0.2 : 0);
                });
                window.gameState.gold += Math.floor(goldGain) || 1;
                window.gameState.inventory = [];
                window.updateUI();
            },
            'ตกลง, ย่อยทั้งหมด'
        );
    });

    // Auto-Salvage Checkboxes
    const rarities = ['common', 'uncommon', 'rare', 'epic', 'legendary'];
    const rarityNames = {common:'⚪ ทั่วไป', uncommon:'🟢 หายาก', rare:'🔵 แรร์', epic:'🟣 อีปิค', legendary:'🟠 ตำนาน'};
    
    rarities.forEach(r => {
        const cb = document.getElementById(`auto-sell-${r}`);
        if(cb) {
            cb.checked = window.gameState.autoSalvage && window.gameState.autoSalvage[r];
            cb.addEventListener('change', (e) => {
                const intendsToTurnOn = e.target.checked;
                
                if (intendsToTurnOn) {
                    e.target.checked = false;
                    window.showInfo(
                        'เปิดย่อยอัตโนมัติ', 
                        `หากเปิด ระบบจะทำการขายไอเทมระดับ ${rarityNames[r]} ที่ตกหลังจากนี้ รวมถึงทำลายของชุดเก่าที่มีในกระเป๋าตอนนี้ทั้งหมดทันที! คุณแน่ใจหรือไม่?`, 
                        '♻️', 
                        () => {
                            cb.checked = true;
                            if (!window.gameState.autoSalvage) window.gameState.autoSalvage = {};
                            window.gameState.autoSalvage[r] = true;
                            
                            let goldGained = 0;
                            let keptItems = [];
                            window.gameState.inventory.forEach(item => {
                                if (item.rarity.toLowerCase() === r) {
                                    goldGained += (item.bonusAtk ? item.bonusAtk * 2 : 0) + (item.bonusCrit ? item.bonusCrit * 10 : 0) + (item.bonusHp ? item.bonusHp * 0.2 : 0);
                                } else {
                                    keptItems.push(item);
                                }
                            });
                            if (goldGained > 0 || window.gameState.inventory.length !== keptItems.length) {
                                window.gameState.gold += Math.floor(goldGained) || 1;
                                window.gameState.inventory = keptItems;
                                window.updateUI(); 
                            }
                        },
                        'ตกลง, เปิดใช้งาน'
                    );
                } else {
                    if (!window.gameState.autoSalvage) window.gameState.autoSalvage = {};
                    window.gameState.autoSalvage[r] = false;
                }
            });
        }
    });
}

/**
 * Global functions assigned to window for easy access from HTML
 */
export function initInventoryGlobalFunctions() {
    window.equipItem = function(index) {
        const item = window.gameState.inventory[index];
        window.gameState.inventory.splice(index, 1);
        const old = window.gameState.equipped[item.type];
        if (old) window.gameState.inventory.push(old);
        window.gameState.equipped[item.type] = item;
        window.updateUI();
    };

    window.unequipItem = function(type) {
        const item = window.gameState.equipped[type];
        if (item) {
            window.gameState.inventory.push(item);
            window.gameState.equipped[type] = null;
            window.updateUI();
        }
    };

    window.sellItem = function(index) {
        const item = window.gameState.inventory[index];
        if(!item) return;
        let goldGain = (item.bonusAtk ? item.bonusAtk * 2 : 0) + (item.bonusCrit ? item.bonusCrit * 10 : 0) + (item.bonusHp ? item.bonusHp * 0.2 : 0);
        goldGain = Math.floor(goldGain) || 1;
        window.gameState.gold += goldGain;
        window.gameState.inventory.splice(index, 1);
        window.updateUI();
    };

    window.showItemDetails = function(ref) {
        let item = null;
        let isEquipped = false;
        
        if (ref.type === 'equipped') {
            item = window.gameState.equipped[ref.slot];
            isEquipped = true;
        } else {
            item = window.gameState.inventory[ref.index];
        }
        
        if (!item) {
            console.error("[InventoryUI] Item not found at index:", ref.index);
            return;
        }

        const modal = document.getElementById('modal-item-info');
        if (!modal) {
            console.error("[InventoryUI] Modal 'modal-item-info' not found in DOM!");
            return;
        }


        const iconMap = { 
            [ITEM_TYPES.WEAPON]: '⚔️', 
            [ITEM_TYPES.HELMET]: '🪖', 
            [ITEM_TYPES.CHEST]: '👕', 
            [ITEM_TYPES.WINGS]: '👼', 
            [ITEM_TYPES.RING]: '💍', 
            [ITEM_TYPES.NECKLACE]: '📿' 
        };
        document.getElementById('item-info-icon').innerText = iconMap[item.type] || '❓';
        
        const nameEl = document.getElementById('item-info-name');
        nameEl.innerText = item.name;
        nameEl.style.color = item.color;

        let sTxt = '';
        if(item.bonusAtk) sTxt += `<div class="text-amber-500 mb-1">+${item.bonusAtk} ATK</div>`;
        if(item.bonusCrit) sTxt += `<div class="text-yellow-400 mb-1">+${item.bonusCrit}% Crit</div>`;
        if(item.bonusHp) sTxt += `<div class="text-red-400">+${item.bonusHp} HP</div>`;
        document.getElementById('item-info-stats').innerHTML = sTxt || '<div class="text-gray-500">ไม่มีสเตตัสพิเศษ</div>';

        const equipBtn = document.getElementById('btn-item-equip');
        const sellBtn = document.getElementById('btn-item-sell');

        if (isEquipped) {
            equipBtn.innerText = 'ถอดออก';
            equipBtn.className = 'flex-1 bg-gradient-to-t from-gray-900 to-gray-600 border border-gray-500 text-white font-black py-3 rounded-xl shadow-lg active:scale-95 transition-all text-sm';
            equipBtn.onclick = () => {
                 window.unequipItem(item.type);
                 modal.classList.add('hidden');
                 modal.classList.remove('flex');
            };
            sellBtn.classList.add('opacity-30', 'pointer-events-none');
            document.getElementById('item-sell-val').innerText = '0';
        } else {
            equipBtn.innerText = 'สวมใส่';
            equipBtn.className = 'flex-1 bg-gradient-to-t from-green-900 to-green-600 border border-green-500 text-white font-black py-3 rounded-xl shadow-lg active:scale-95 transition-all text-sm';
            equipBtn.onclick = () => {
                 window.equipItem(ref.index);
                 modal.classList.add('hidden');
                 modal.classList.remove('flex');
            };
            sellBtn.classList.remove('opacity-30', 'pointer-events-none');
            
            let goldGain = (item.bonusAtk ? item.bonusAtk * 2 : 0) + (item.bonusCrit ? item.bonusCrit * 10 : 0) + (item.bonusHp ? item.bonusHp * 0.2 : 0);
            goldGain = Math.floor(goldGain) || 1;
            document.getElementById('item-sell-val').innerText = goldGain;
            
            sellBtn.onclick = () => {
                 window.sellItem(ref.index); 
                 modal.classList.add('hidden');
                 modal.classList.remove('flex');
            };
        }

        modal.classList.remove('hidden');
        modal.classList.add('flex');
    };
}
