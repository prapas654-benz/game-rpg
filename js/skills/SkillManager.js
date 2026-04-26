import { SKILLS } from '../constants/SkillConstants.js';
import { DragonSwordRain } from './warrior/DragonSwordRain.js';
import { SwordWave } from './warrior/SwordWave.js';
import { WarCry } from './warrior/WarCry.js';
import { BasicAttack } from './common/BasicAttack.js';
import { MagicBlast } from './mage/MagicBlast.js';
import { ManaFocus } from './mage/ManaFocus.js';
import { MeteorRain } from './mage/MeteorRain.js';
import { Blizzard } from './ice_mage/Blizzard.js';
import { AbsoluteZero } from './ice_mage/AbsoluteZero.js';
import { FrostNova } from './ice_mage/FrostNova.js';
import { DivineLightningStorm } from './hero/DivineLightningStorm.js';
import { DoubleCast } from './hero/DoubleCast.js';

const SKILL_MAP = {
    [SKILLS.BASIC_ATTACK]: BasicAttack,
    [SKILLS.SWORD_WAVE]: SwordWave,
    [SKILLS.WAR_CRY]: WarCry,
    [SKILLS.DRAGON_SWORD_RAIN]: DragonSwordRain,
    [SKILLS.MAGIC_BLAST]: MagicBlast,
    [SKILLS.MANA_FOCUS]: ManaFocus,
    [SKILLS.BLIZZARD]: Blizzard,
    [SKILLS.DIVINE_LIGHTNING_STORM]: DivineLightningStorm,
    [SKILLS.METEOR_RAIN]: MeteorRain,
    [SKILLS.ABSOLUTE_ZERO]: AbsoluteZero,
    [SKILLS.FROST_NOVA]: FrostNova,
    [SKILLS.DOUBLE_CAST]: DoubleCast
};

export class SkillManager {
    constructor() {
        this.activeVFX = [];
    }

    spawnVFX(skillId, game, params) {
        let SkillClass = SKILL_MAP[skillId];
        
        // Fallback to SwordWave if no specific class is found, 
        // especially since the user wants to move away from images.
        if (!SkillClass) {
            SkillClass = SwordWave;
        }

        const vfx = new SkillClass(game, params);
        this.activeVFX.push(vfx);
    }

    update(dt) {
        for (let i = this.activeVFX.length - 1; i >= 0; i--) {
            const vfx = this.activeVFX[i];
            vfx.update(dt);
            if (!vfx.active && vfx.particles.length === 0) {
                this.activeVFX.splice(i, 1);
            }
        }
    }

    draw(ctx) {
        this.activeVFX.forEach(vfx => vfx.draw(ctx));
    }
}
