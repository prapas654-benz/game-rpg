import { BaseSkillVFX } from '../BaseSkillVFX.js';

export class Blizzard extends BaseSkillVFX {
    constructor(game, params) {
        super(game, { ...params, duration: 1500 });
        // Add logic for Blizzard visual effect
    }
}
