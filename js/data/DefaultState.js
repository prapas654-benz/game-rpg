/**
 * DefaultState.js
 * Initial state template for new players
 */
import { JOBS } from '../constants/JobConstants.js';
import { RUNES } from '../constants/SkillConstants.js';

export const defaultState = {
    level: 1, 
    exp: 0, 
    maxExp: 20,
    gold: 0, 
    blessingPoints: 0,
    hp: 125, 
    maxHp: 125,
    mp: 60, 
    maxMp: 60,
    def: 7, 
    spd: 10,
    jobId: JOBS.VILLAGER, 
    rune: RUNES.NONE,
    upgradeLvl: { atk: 1, crit: 1 },
    blessingLevel: 1,
    inventory: [],
    equipped: { 
        weapon: null, 
        chest: null, 
        helmet: null, 
        wings: null, 
        ring: null, 
        necklace: null 
    },
    runeLvls: { 
        split: 1, 
        wind: 1 
    },
    skillLvls: {},
    skillSlots: [
        { skill: 'basic_attack', rune: RUNES.NONE }, 
        null, null, null, null
    ],
    buffSlots: [null, null],
    mastery: { 
        atk: 0, crit: 0, dmgMult: 0, hp: 0, mp: 0, 
        spd: 0, def: 0, hpRegen: 0, mpRegen: 0, spent: 0 
    },
    stage: 1, 
    wave: 1, 
    monstersKilled: 0, 
    monstersReqForBoss: 20,
    autoSalvage: { 
        common: false, uncommon: false, rare: false, 
        epic: false, legendary: false 
    },
    activeBuffs: []
};
