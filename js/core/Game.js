import { AssetManager } from './AssetManager.js';
import { SkillManager } from '../skills/SkillManager.js';
import { CombatSystem } from '../systems/CombatSystem.js';
import { DamageText } from '../entities/DamageText.js';
import { DropSystem } from '../systems/DropSystem.js';
import { AudioManager } from './AudioManager.js';
import { Renderer } from './Renderer.js';
import { GameConfig } from '../config/GameConfig.js';
import { JOBS } from '../constants/JobConstants.js';
import { SKILLS, RUNES, BUFF_TYPES } from '../constants/SkillConstants.js';
import { UI_CONFIG } from '../constants/UIConstants.js';

export class Game {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
        
        this.lastTime = 0;
        this.assets = new AssetManager();
        this.audio = new AudioManager();
        this.damageTextSystem = new DamageText();
        this.renderer = new Renderer(this.canvas, this.assets, this.damageTextSystem);
        
        this.bgOffset = 0;
        this.walkTimer = 0;
        this.slotCooldowns = [0, 0, 0, 0, 0, 0, 0];
        this.waveCleared = true;
        this.monsters = [];
        this.attackAnimationTimer = 0;
        this.screenShake = 0;
        this.regenTimer = 0;
        this.isSkillAnimation = false;
        this.lastUsedSkillId = null;
        this.skillManager = new SkillManager();
        
        this.setupAssetQueue();
    }

    setupAssetQueue() {
        GameConfig.MAPS.forEach(map => {
            if (map.image) this.assets.queueDownload(map.image, `assets/images/backgrounds/${map.image}.png`);
        });
        
        this.assets.queueDownload('slime', 'assets/images/monsters/slime.png');
        
        Object.entries(GameConfig.JOBS).forEach(([jobId, job]) => {
            if (job.isComingSoon) return; 
            if (jobId === JOBS.HERO || jobId === JOBS.ICE_MAGE) return;
            const label = jobId === JOBS.MAGE ? 'magician' : jobId;
            for (let i = 1; i <= 6; i++) this.assets.queueDownload(`${jobId}_walk_${i}`, `assets/images/characters/${label}/walk_${i}.png`);
            for (let i = 1; i <= 4; i++) this.assets.queueDownload(`${jobId}_attack_front_${i}`, `assets/images/characters/${label}/attack_front_${i}.png`);
            for (let i = 1; i <= 3; i++) this.assets.queueDownload(`${jobId}_idle_${i}`, `assets/images/characters/${label}/idle_${i}.png`);
            for(let i=1; i<=3; i++) this.assets.queueDownload(`${jobId}_skill_${i}`, `assets/images/characters/${label}/skill_action_${i}.png`);
        });

        // Removed dynamic skill image loading as requested. Using code-driven VFX instead.
    }

    resizeCanvas() {
        const parent = this.canvas.parentElement;
        if (!parent) return;
        this.canvas.width = parent.clientWidth;
        this.canvas.height = parent.clientHeight;
    }

    start() {
        this.assets.onReady(() => {
            this.initCharacterFrames();
            requestAnimationFrame((timestamp) => this.loop(timestamp));
        });
    }

    initCharacterFrames() {
        this.framesByJob = {};
        Object.keys(GameConfig.JOBS).forEach(jobId => {
            if (GameConfig.JOBS[jobId].isComingSoon) return;
            if (jobId === JOBS.HERO || jobId === JOBS.ICE_MAGE) return;
            this.framesByJob[jobId] = { walk: [], attack: [], idle: [], skill: [] };
            for(let i=1; i<=6; i++) {
                const img = this.assets.getAsset(`${jobId}_walk_${i}`);
                if (img) this.framesByJob[jobId].walk.push(img);
            }
            for(let i=1; i<=4; i++) {
                const img = this.assets.getAsset(`${jobId}_attack_front_${i}`);
                if (img) this.framesByJob[jobId].attack.push(img);
            }
            for(let i=1; i<=3; i++) {
                const img = this.assets.getAsset(`${jobId}_idle_${i}`);
                if (img) this.framesByJob[jobId].idle.push(img);
            }
            for(let i=1; i<=3; i++) {
                const img = this.assets.getAsset(`${jobId}_skill_${i}`);
                if (img) this.framesByJob[jobId].skill.push(img);
            }
        });
        this.framesByJob[JOBS.HERO] = this.framesByJob[JOBS.WARRIOR];
        this.framesByJob[JOBS.ICE_MAGE] = this.framesByJob[JOBS.MAGE];

        this.effects = {};
    }

    loop(timestamp) {
        const deltaTime = timestamp - this.lastTime;
        this.lastTime = timestamp;
        this.update(deltaTime);
        this.draw();
        requestAnimationFrame((timestamp) => this.loop(timestamp));
    }

    update(dt) {
        const state = window.gameState;
        if (!state) return;

        if (this.screenShake > 0) this.screenShake -= dt * 0.01;

        if (this.waveCleared) {
            this.bgOffset -= 0.1 * dt;
            this.walkTimer += dt;
            if (this.bgOffset <= -this.canvas.width) this.bgOffset = 0;

            if (this.spawnTimer > 0) this.spawnTimer -= dt;
            else this.spawnMonster();
        } else {
            const pStats = CombatSystem.getPlayerStats(state);
            const pX = this.canvas.width * 0.15;
            
            // Get current max engagement range from skills
            let maxRange = 0.15;
            if (state.skillSlots) {
                state.skillSlots.forEach(slot => {
                    if (slot) {
                        const info = CombatSystem.getSkillStats(slot.skill);
                        if (info.range > maxRange) maxRange = info.range;
                    }
                });
            }
            
            // Gap closing logic: Walk if nearest monster is out of reach
            const nearest = [...this.monsters].sort((a,b) => a.currentX - b.currentX)[0];
            const inRange = nearest && (nearest.currentX <= pX + (maxRange * this.canvas.width) + 20);
            
            if (!inRange && nearest) {
                const moveStep = 0.1 * dt;
                this.bgOffset -= moveStep;
                if (this.bgOffset <= -this.canvas.width) this.bgOffset = 0;
                this.walkTimer += dt;
                // Shift all monsters left to simulate character walking towards them
                this.monsters.forEach(m => {
                    m.currentX -= moveStep;
                    m.targetX -= moveStep; // Also move their stop point relative to world
                });
            }
            
            state.maxHp = pStats.maxHp;
            state.maxMp = pStats.maxMp;
            
            // Safety cap to prevent corrupted high values from persisting
            state.hp = Math.min(state.hp, state.maxHp);
            state.mp = Math.min(state.mp, state.maxMp);

            this.regenTimer += dt;
            if (this.regenTimer >= 1000) {
                this.regenTimer = 0;
                const healAmt = Math.floor(state.maxHp * pStats.hpRegen);
                const manaAmt = Math.floor(state.maxMp * pStats.mpRegen);
                if (state.hp < state.maxHp && healAmt > 0) {
                    state.hp = Math.min(state.maxHp, state.hp + healAmt);
                    this.damageTextSystem.addDamage(healAmt, pX, this.canvas.height * 0.45, false, true, 'heal');
                }
                if (state.mp < state.maxMp && manaAmt > 0) {
                    state.mp = Math.min(state.maxMp, state.mp + manaAmt);
                    this.damageTextSystem.addDamage(manaAmt, pX, this.canvas.height * 0.55, false, true, 'mana');
                }
                if (window.updateUI) window.updateUI();
            }

            // --- Monster Handling ---
            if (this.monsters.length > 0) {
                const minAllowedX = pX + (this.canvas.width * 0.05); // Stop 5% in front of player

                this.monsters.forEach(m => {
                    // Safety check: Don't let anything (current or target) go past the wall
                    if (m.targetX < minAllowedX) m.targetX = minAllowedX;
                    if (m.currentX < minAllowedX) m.currentX = minAllowedX;

                    // Standard Walk-to-Target logic
                    if (m.currentX > m.targetX) {
                        m.currentX -= 0.08 * dt;
                        if (m.currentX < m.targetX) m.currentX = m.targetX;
                    } else {
                        // Monster Attack
                        m.attackTimer -= dt;
                        if (m.attackTimer <= 0) {
                            m.attackTimer = GameConfig.TIMINGS.MONSTER_ATTACK_INTERVAL;
                            let dmgTaken = CombatSystem.calculateMonsterDamage(state.stage, pStats.def);
                            
                            // Apply DEF_MULT buff (e.g. Frost Nova)
                            const defBuff = state.activeBuffs?.find(b => b.type === BUFF_TYPES.DEF_MULT);
                            if (defBuff) {
                                dmgTaken = Math.floor(dmgTaken * defBuff.value);
                            }
                            
                            state.hp -= dmgTaken;
                            this.damageTextSystem.addDamage(dmgTaken, pX, this.canvas.height * 0.6, false, true, 'damage');
                            this.screenShake = 3;
                            this.audio.playSound('hit');
                            if (state.hp <= 0) this.handlePlayerDeath();
                        }
                    }
                });

                // --- Skill Usage ---
                const slots = state.skillSlots || [];
                const buffSlots = state.buffSlots || [];
                
                // Main Attack Skills
                for (let i = 0; i < slots.length; i++) {
                    if (this.slotCooldowns[i] > 0) this.slotCooldowns[i] -= dt;
                    if (slots[i] && this.slotCooldowns[i] <= 0) {
                        const skillInfo = CombatSystem.getSkillStats(slots[i].skill);
                        const rangePx = (skillInfo.range || 0.2) * this.canvas.width;
                        const inRange = this.monsters.some(m => m.currentX <= pX + rangePx + 5);
                        
                        if (inRange && state.mp >= skillInfo.manaCost) {
                            state.mp -= skillInfo.manaCost;
                            this.performAttack(slots[i].skill, slots[i].rune, i, pStats.spdBonus);
                            
                            // Double Cast Passive Check
                            const doubleCastBuff = state.activeBuffs?.find(b => b.type === BUFF_TYPES.DOUBLE_CAST);
                            if (doubleCastBuff && slots[i].skill !== SKILLS.BASIC_ATTACK) {
                                const dcLvl = state.skillLvls?.[SKILLS.DOUBLE_CAST] || 1;
                                const chance = Math.min(0.35, 0.15 + (dcLvl - 1) * 0.02);
                                if (Math.random() < chance && this.monsters.length > 0) {
                                    // Trigger the same skill again after a short delay for visual effect
                                    setTimeout(() => {
                                        if (this.monsters.length > 0) {
                                            this.performAttack(slots[i].skill, slots[i].rune, i, pStats.spdBonus);
                                            this.damageTextSystem.addDamage('⚡ DOUBLE CAST!', this.canvas.width * 0.15, this.canvas.height * 0.35, false, false, 'skill');
                                        }
                                    }, 200);
                                }
                            }
                        }
                    }
                }

                // Buff Slots
                for (let i = 0; i < buffSlots.length; i++) {
                    const cdIdx = 5 + i;
                    if (this.slotCooldowns[cdIdx] > 0) this.slotCooldowns[cdIdx] -= dt;
                    if (buffSlots[i] && this.slotCooldowns[cdIdx] <= 0) {
                        const skillInfo = CombatSystem.getSkillStats(buffSlots[i].skill);
                        // Buffs can be used anytime if MP is enough
                        if (state.mp >= skillInfo.manaCost) {
                            state.mp -= skillInfo.manaCost;
                            this.performAttack(buffSlots[i].skill, RUNES.NONE, cdIdx, pStats.spdBonus);
                        }
                    }
                }

                // --- Buff Timers ---
                if (state.activeBuffs && state.activeBuffs.length > 0) {
                    for (let j = state.activeBuffs.length - 1; j >= 0; j--) {
                        state.activeBuffs[j].duration -= dt;
                        if (state.activeBuffs[j].duration <= 0) {
                            state.activeBuffs.splice(j, 1);
                        }
                    }
                }
            } else {
                this.waveCleared = true;
                this.spawnTimer = GameConfig.TIMINGS.BASE_SPAWN_TIMER;
            }
        }
        
        this.skillManager.update(dt);
        this.damageTextSystem.update(dt);
        if (window.updateUI) window.updateUI();
    }

    spawnMonster() {
        const state = window.gameState;
        const isBoss = state.wave % GameConfig.TIMINGS.BOSS_SPAWN_WAVE === 0;
        
        const count = isBoss ? 1 : (Math.floor(Math.random() * 4) + 2); // 2-5 for normal waves
        
        for (let i = 0; i < count; i++) {
            const hp = CombatSystem.calculateMonsterHP(state.stage, state.level, isBoss);
            this.monsters.push({
                id: Date.now() + i,
                hp, maxHp: hp,
                targetX: this.canvas.width * (0.23 + (i * 0.04)),
                currentX: this.canvas.width + (i * 40), // Stagger arrival
                attackTimer: GameConfig.TIMINGS.MONSTER_ATTACK_INTERVAL + (i * 200), // Slightly offset attacks
                isBoss,
                yOffset: (i - (count - 1) / 2) * 25 // Spread vertically
            });
        }
        
        this.waveCleared = false;
    }

    performAttack(skillId, rune, slotIndex, spdBonus = 0) {
        const state = window.gameState;
        const skill = CombatSystem.getSkillStats(skillId);
        
        // Cooldown logic: basic attack uses speed, skills use their specific cooldown
        const cdValue = (skillId === SKILLS.BASIC_ATTACK) ? skill.speed : skill.cooldown;
        this.slotCooldowns[slotIndex] = cdValue / (1 + spdBonus); 
        
        this.attackAnimationTimer = skill.speed || 400;
        this.isSkillAnimation = skillId !== SKILLS.BASIC_ATTACK;
        this.lastUsedSkillId = skillId;
        const pX = this.canvas.width * 0.15;
        this.audio.playSound('attack');

        // Apply Buff Logic
        const skillDef = GameConfig.SKILLS[skillId];
        if (skillDef && skillDef.buff) {
            const existingIdx = state.activeBuffs.findIndex(b => b.type === skillDef.buff.type);
            const buffData = { 
                ...skillDef.buff, 
                icon: skillDef.icon, 
                name: skillDef.name,
                id: skillId
            };
            if (existingIdx > -1) state.activeBuffs[existingIdx] = buffData;
            else state.activeBuffs.push(buffData);
        }

        if (skillId !== SKILLS.BASIC_ATTACK) {
            this.damageTextSystem.addDamage(skill.name, pX, this.canvas.height * 0.5, false, false, 'skill');
        }

        if (this.monsters.length > 0) {
            // Target closest monsters first
            const sortedMonsters = [...this.monsters].sort((a, b) => a.currentX - b.currentX);
            
            let extraTargets = 0;
            if (rune === RUNES.WIND) {
                // Wind rune adds bonus targets based on rune level
                extraTargets = (window.gameState.runeLvls?.wind || 1) * 2;
            }
            
            const finalMaxTargets = skill.maxTargets + extraTargets;
            const targets = sortedMonsters.slice(0, finalMaxTargets);
            
            targets.forEach(m => {
                const { amount, isCrit } = CombatSystem.calculateDamage(state, targets.length, skill.dmgMult, rune);
                m.hp -= amount;
                this.damageTextSystem.addDamage(amount, m.currentX, this.canvas.height * 0.5, isCrit);
                if (m.hp <= 0) this.onMonsterDefeated(m);
            });
            this.monsters = this.monsters.filter(m => m.hp > 0);
        }

        const skillLvl = state.skillLvls?.[skillId] || 1;
        this.skillManager.spawnVFX(skillId, this, { skillLvl, pX });
    }

    onMonsterDefeated(m) {
        const state = window.gameState;
        const rewards = CombatSystem.calculateRewards(state.stage, m.isBoss);
        state.gold += rewards.gold;
        state.exp += (rewards.exp || 0);
        state.blessingPoints += (rewards.bp || 0);
        state.monstersKilled++;
        
        const drops = DropSystem.rollDrop(state.stage, m.isBoss, state);
        drops.forEach(item => {
            const isAutoSell = state.autoSalvage && state.autoSalvage[item.rarity.toLowerCase()];
            if (isAutoSell) {
                // Formula from InventoryUI.js sellItem
                let goldGain = (item.bonusAtk ? item.bonusAtk * 2 : 0) + (item.bonusCrit ? item.bonusCrit * 10 : 0) + (item.bonusHp ? item.bonusHp * 0.2 : 0);
                state.gold += Math.floor(goldGain) || 1;
            } else if (state.inventory.length < 50) {
                state.inventory.push(item);
            }
        });

        this.checkLevelUp();
        
        // Advance logic
        if (m.isBoss) {
            // Boss killed! Advance stage.
            state.wave++;
            state.monstersKilled = 0;
            if (state.wave > GameConfig.TIMINGS.BOSS_SPAWN_WAVE) {
                state.stage++;
                state.wave = 1;
                if (window.showInfo) window.showInfo('Stage Clear!', `คุณได้ก้าวข้ามไปยังด่านที่ ${state.stage} แล้ว!`, '⛩️');
            }
        } else if (state.monstersKilled >= state.monstersReqForBoss) {
            state.wave++;
            state.monstersKilled = 0;
            // Catch for cases where wave might exceed limit without boss (though unlikely)
            if (state.wave > GameConfig.TIMINGS.BOSS_SPAWN_WAVE) {
                state.stage++;
                state.wave = 1;
            }
        }
    }

    checkLevelUp() {
        const state = window.gameState;
        const reqExp = GameConfig.LEVELING.getRequiredExp(state.level);
        state.maxExp = reqExp; // Sync maxExp for UI

        if (state.exp >= reqExp) {
            state.exp -= reqExp;
            state.level++;
            state.maxExp = GameConfig.LEVELING.getRequiredExp(state.level);
            this.audio.playSound('levelup');
            if (window.showInfo) window.showInfo('Level Up!', `เลเวลเพิ่มเป็น ${state.level}!`, '🎉');
        }
    }

    handlePlayerDeath() {
        const state = window.gameState;
        state.hp = state.maxHp;
        state.mp = state.maxMp;
        state.wave = 1;
        this.monsters = [];
        this.waveCleared = true;
        this.spawnTimer = 2000;
        if (window.showInfo) {
            window.showInfo('คุณพ่ายแพ้!', 'HP หมดลงแล้ว... เลือกทางเลือกของคุณ', '💀', 
            () => {}, 'ลองใหม่ด่านเดิม', null, true,
            () => { state.stage = Math.max(1, state.stage - 1); }, 'ถอยไปด่านก่อนหน้า');
        }
    }

    draw() {
        const state = window.gameState;
        let currentSkillId = null;
        if (this.attackAnimationTimer > 0) {
           // We need to know which skill was last used. 
           // For simplicity, let's assume we store it or look it up.
           // Actually, let's just use a simple approach: if isSkillAnimation is true, we use the skill from the slot.
           // Better: Add this.lastUsedSkillId
           currentSkillId = this.lastUsedSkillId;
        }

        this.renderer.draw(
            state,
            this.monsters,
            this.bgOffset,
            this.walkTimer,
            this.screenShake,
            this.attackAnimationTimer,
            this.framesByJob,
            this.isSkillAnimation,
            this.effects,
            currentSkillId,
            this.skillManager
        );
        if (this.attackAnimationTimer > 0) this.attackAnimationTimer -= 16;
    }
}
