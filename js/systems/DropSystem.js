import { GameConfig } from '../config/GameConfig.js';
import { logicGuard } from './LogicGuard.js';

export class DropSystem {
    static rollDrop(stage, isBoss, state) {
        const blessingLevel = state.blessingLevel || 1;
        const blessingMult = GameConfig.DROPS.getBlessingMultiplier(blessingLevel);
        const dropChance = isBoss ? 100 : (30 * blessingMult);
        
        const droppedItems = [];
        const rolls = isBoss ? 2 : 1; 
        
        for (let i = 0; i < rolls; i++) {
            if (Math.random() * 100 <= dropChance) {
                droppedItems.push(this.generateItem(stage, blessingLevel, state.jobId, state.level));
            }
        }
        
        return droppedItems;
    }

    static generateItem(stage, blessingLevel, jobId, charLevel) {
        const types = ['weapon', 'chest', 'helmet', 'wings', 'ring', 'necklace'];
        const type = types[Math.floor(Math.random() * types.length)];
        
        const cfg = GameConfig.DROPS;
        const blessingMult = cfg.getBlessingMultiplier(blessingLevel);
        
        let selectedRarity = cfg.RARITY_CHANCES[cfg.RARITY_CHANCES.length - 1]; // Default to Common
        const roll = Math.random();
        
        let cumulative = 0;
        for (const r of cfg.RARITY_CHANCES) {
            // Apply blessing bonus to rare types by reducing the total chance relative to common? 
            // Actually, let's just scale the chance.
            const adjustedChance = (r.type === 'Common') ? 1.0 : r.chance * blessingMult;
            if (roll <= adjustedChance) {
                selectedRarity = r;
                break;
            }
        }
        
        const rarity = selectedRarity.type;
        const color = selectedRarity.color;
        
        // Rarity Multiplier
        const rarityMults = { 'Common': 1, 'Uncommon': 2, 'Rare': 5, 'Epic': 10, 'Legendary': 25 };
        const mult = rarityMults[rarity] || 1;
        
        const baseStat = Math.floor(Math.random() * 5 * stage * mult) + (1 * stage);
        const randId = Math.floor(Math.random() * 9999);
        
        const jobCfg = GameConfig.JOBS[jobId] || GameConfig.JOBS.villager;
        let typeName = type.charAt(0).toUpperCase() + type.slice(1);
        
        if (type === 'weapon') {
            if (charLevel < 10) typeName = 'Stick';
            else {
                if (jobId === 'warrior' || jobId === 'hero') typeName = 'Sword';
                else if (jobId === 'mage' || jobId === 'ice_mage') typeName = 'Staff';
                else if (jobId === 'archer') typeName = 'Bow';
            }
        }

        return {
            id: `item_${Date.now()}_${randId}`,
            name: `${rarity} ${typeName}`,
            type: type,
            rarity: rarity,
            color: color,
            bonusAtk: (type === 'weapon' || type === 'ring') ? baseStat + 5 : 0,
            bonusCrit: (type === 'necklace' || type === 'wings') ? Math.max(1, Math.floor(baseStat / 5)) : 0,
            bonusHp: (type === 'chest' || type === 'helmet') ? baseStat * 10 : 0,
            bonusDef: (type === 'chest' || type === 'helmet') ? Math.floor(baseStat / 2) : 0,
            bonusMp: (type === 'ring' || type === 'necklace') ? baseStat * 5 : 0
        };
    }
}

// Register for integrity checks
logicGuard.registerFunction('DropSystem.rollDrop', DropSystem.rollDrop);
logicGuard.registerFunction('DropSystem.generateItem', DropSystem.generateItem);


