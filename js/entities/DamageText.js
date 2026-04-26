import { COLORS, FONTS } from '../constants/UIConstants.js';

export class DamageText {
    constructor() {
        this.activeTexts = [];
    }
    
    addDamage(amount, x, y, isCrit, isPlayer = false, type = 'damage') {
        const spreadX = x + (Math.random() * 40 - 20);
        this.activeTexts.push({
            amount, 
            x: spreadX, 
            y, 
            isCrit,
            isPlayer,
            type, // 'damage', 'heal', 'mana'
            life: 1.0,
            offsetY: 0
        });
    }

    update(dt) {
        for (let i = this.activeTexts.length - 1; i >= 0; i--) {
            let t = this.activeTexts[i];
            let decay = 0.0015;
            if (t.type === 'skill') decay = 0.0006; // ~2.5x slower decay
            t.life -= dt * decay;
            
            if (t.type === 'skill') {
                t.offsetY -= 0.04 * dt; // Float up slower
            } else if (t.isCrit || t.isPlayer) {
                t.offsetY -= 0.15 * dt;
            } else {
                t.offsetY -= 0.1 * dt;
            }
            
            if (t.life <= 0) {
                this.activeTexts.splice(i, 1);
            }
        }
    }

    draw(ctx) {
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        for (let t of this.activeTexts) {
            ctx.save();
            ctx.globalAlpha = Math.max(0, t.life);
            ctx.translate(t.x, t.y + t.offsetY - 20);
            
            let prefix = '';
            if (t.type === 'heal' || t.type === 'mana') prefix = '+';

            if (t.type === 'heal') {
                ctx.font = `bold 22px ${FONTS.MAIN}`;
                ctx.fillStyle = COLORS.DAMAGE_HEAL;
                ctx.strokeStyle = COLORS.DAMAGE_STROKE.HEAL;
                ctx.lineWidth = 3;
            } else if (t.type === 'mana') {
                ctx.font = `bold 22px ${FONTS.MAIN}`;
                ctx.fillStyle = COLORS.DAMAGE_MP;
                ctx.strokeStyle = COLORS.DAMAGE_STROKE.MP;
                ctx.lineWidth = 3;
            } else if (t.type === 'skill') {
                ctx.font = `italic 900 26px ${FONTS.MAIN}`;
                ctx.fillStyle = COLORS.SKY;
                ctx.strokeStyle = COLORS.DAMAGE_STROKE.NORMAL;
                ctx.lineWidth = 5;
                ctx.shadowBlur = 10;
                ctx.shadowColor = COLORS.SKY;
            } else if (t.isPlayer) {
                ctx.font = `bold 30px ${FONTS.MAIN}`;
                ctx.fillStyle = COLORS.RED;
                ctx.strokeStyle = COLORS.DAMAGE_STROKE.NORMAL;
                ctx.lineWidth = 4;
            } else if (t.isCrit) {
                ctx.font = `900 38px ${FONTS.MAIN}`;
                ctx.fillStyle = COLORS.GOLD;
                ctx.strokeStyle = COLORS.DAMAGE_STROKE.CRIT;
                ctx.lineWidth = 6;
            } else {
                ctx.font = `bold 24px ${FONTS.MAIN}`;
                ctx.fillStyle = COLORS.WHITE;
                ctx.strokeStyle = COLORS.DAMAGE_STROKE.NORMAL;
                ctx.lineWidth = 4;
            }
            
            ctx.lineJoin = 'round';
            const display = (typeof t.amount === 'number') ? (prefix + t.amount) : t.amount;
            
            // Calculate text width to prevent cutting off at edges
            const textWidth = ctx.measureText(display).width;
            const canvasW = ctx.canvas.width;
            let drawX = 0; // Relative to the translated position
            
            if (t.x - (textWidth / 2) < 10) {
                drawX = 10 - (t.x - (textWidth / 2));
            } else if (t.x + (textWidth / 2) > canvasW - 10) {
                drawX = (canvasW - 10) - (t.x + (textWidth / 2));
            }
            
            ctx.strokeText(display, drawX, 0);
            ctx.fillText(display, drawX, 0);
            ctx.restore();
        }
    }
}
