import { GameConfig } from '../config/GameConfig.js';
import { SKILLS, RUNES, BUFF_TYPES } from '../constants/SkillConstants.js';
import { logicGuard } from './LogicGuard.js';

export class CombatSystem {

    static getSkillStats(skillId, state = window.gameState) {
        const base = GameConfig.SKILLS[skillId] || GameConfig.SKILLS[SKILLS.BASIC_ATTACK];
        const lvl = state?.skillLvls?.[skillId] || 1;
        
        if (lvl === 1 && skillId !== SKILLS.DRAGON_SWORD_RAIN) return base;

        // Specialized scaling logic
        if (skillId === SKILLS.DRAGON_SWORD_RAIN) {
            return {
                ...base,
                dmgMult: base.dmgMult + (lvl * 0.5),
                hits: base.hits + Math.floor(lvl / 2),
                maxTargets: base.maxTargets + Math.floor(lvl / 2),
                level: lvl
            };
        }

        if (skillId === SKILLS.DIVINE_LIGHTNING_STORM) {
            return {
                ...base,
                dmgMult: base.dmgMult + (lvl * 0.4),
                hits: base.hits + Math.floor(lvl / 2),
                maxTargets: Math.min(15, base.maxTargets + Math.floor(lvl / 3)),
                level: lvl
            };
        }

        if (skillId === SKILLS.METEOR_RAIN) {
            return {
                ...base,
                dmgMult: base.dmgMult + (lvl * 0.6),
                maxTargets: base.maxTargets + Math.floor(lvl / 2),
                level: lvl
            };
        }

        if (skillId === SKILLS.ABSOLUTE_ZERO) {
            return {
                ...base,
                dmgMult: base.dmgMult + (lvl * 1.5), // Massive damage scaling
                level: lvl
            };
        }

        // Generic scaling for other skills
        return {
            ...base,
            dmgMult: base.dmgMult + ((lvl - 1) * 0.25),
            maxTargets: base.maxTargets + (base.maxTargets > 1 ? Math.floor((lvl - 1) / 2) : 0),
            level: lvl
        };
    }
    
    static getUnlockedSkills(jobId) {
        return GameConfig.JOBS[jobId]?.unlockedSkills || [SKILLS.BASIC_ATTACK];
    }

    static getPlayerStats(playerState) {
        const mastery = playerState.mastery || {};
        const cfg = GameConfig.MASTERY;
        const level = playerState.level || 1;
        
        // Item Bonuses
        let eqAtk = 0, eqCritBonus = 0, eqHpBonus = 0, eqMpBonus = 0, eqDefBonus = 0;
        if (playerState.equipped) {
            Object.values(playerState.equipped).forEach(item => {
                if (item) {
                    eqAtk += (item.bonusAtk || 0);
                    eqCritBonus += (item.bonusCrit || 0);
                    eqHpBonus += (item.bonusHp || 0);
                    eqMpBonus += (item.bonusMp || 0);
                    eqDefBonus += (item.bonusDef || 0);
                }
            });
        }

        // Base Stats from Level
        const baseHp = 100 + (level * 25);
        const baseMp = 50 + (level * 10);
        const baseAtk = 10 + (level * 5);
        const baseDef = 5 + (level * 2);

        // Calculate Totals
        const maxHp = baseHp + (mastery.hp || 0) * cfg.HP_BONUS + eqHpBonus;
        const maxMp = baseMp + (mastery.mp || 0) * cfg.MP_BONUS + eqMpBonus;
        const def = baseDef + (mastery.def || 0) * cfg.DEF_BONUS + eqDefBonus;
        const spdBonus = (mastery.spd || 0) * cfg.SPD_COOLDOWN_REDUC;
        
        const hpRegen = cfg.HP_REGEN_BASE + (mastery.hpRegen || 0) * cfg.HP_REGEN_MASTERY;
        const mpRegen = cfg.MP_REGEN_BASE + (mastery.mpRegen || 0) * cfg.MP_REGEN_MASTERY;
        
        const masteryAtk = (mastery.atk || 0) * cfg.ATK_BONUS;
        const masteryCrit = (mastery.crit || 0) * cfg.CRIT_BONUS;
        const masteryDmgMult = (mastery.dmgMult || 0) * cfg.DMG_MULT_BONUS;

        let finalAtk = baseAtk + eqAtk + masteryAtk;
        let finalMpRegen = mpRegen;

        // Apply Active Buffs
        if (playerState.activeBuffs) {
            playerState.activeBuffs.forEach(buff => {
                if (buff.type === BUFF_TYPES.ATK_MULT) finalAtk *= buff.value;
                if (buff.type === BUFF_TYPES.MP_REGEN) finalMpRegen *= buff.value;
            });
        }
        
        return {
            maxHp, maxMp, def, spdBonus, hpRegen, 
            mpRegen: finalMpRegen,
            atk: finalAtk,
            crit: (playerState.critChance || 10) + eqCritBonus + masteryCrit,
            dmgMult: 1.0 + masteryDmgMult,
            level: level
        };
    }

    static calculateDamage(playerState, targetCount = 1, skillMult = 1.0, runeType = RUNES.NONE) {
        const stats = this.getPlayerStats(playerState);
        let dmg = stats.atk * Math.pow(stats.level, 1.2) * (skillMult + (stats.dmgMult - 1));
        
        if (runeType === RUNES.SPLIT) dmg *= 0.5; 
        else if (runeType === RUNES.WIND) dmg *= 0.4; 
        
        let isCrit = false;
        if (Math.random() * 100 <= stats.crit) {
            isCrit = true;
            dmg *= 2.5;
        }
        
        return { amount: Math.max(1, Math.floor(dmg)), isCrit };
    }

    static calculateMonsterDamage(stage, playerDef) {
        const baseDmg = GameConfig.MONSTERS.getBaseATK(stage);
        return Math.max(1, Math.floor(baseDmg - playerDef));
    }
    
    static calculateMonsterHP(stage, level, isBoss) {
        return GameConfig.MONSTERS.getBaseHP(stage, level, isBoss);
    }
    
    static calculateRewards(stage, isBoss) {
        return GameConfig.MONSTERS.getRewards(stage, isBoss);
    }
}

// Register for integrity checks
logicGuard.registerFunction('CombatSystem.calculateDamage', CombatSystem.calculateDamage);
logicGuard.registerFunction('CombatSystem.getPlayerStats', CombatSystem.getPlayerStats);


