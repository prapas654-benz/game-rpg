import { BaseSkillVFX } from '../BaseSkillVFX.js';

export class BasicAttack extends BaseSkillVFX {
    constructor(game, params) {
        super(game, { ...params, duration: 400 });
        const { pX } = params;
        
        // Find nearest monster for hit effect location
        const targetX = pX + (this.game.canvas.width * 0.15); // Default hit point

        this.particles.push({
            type: 'slash',
            x: targetX,
            y: this.game.canvas.height * 0.75,
            angle: Math.random() * Math.PI * 2,
            length: 60,
            width: 8,
            alpha: 1
        });

        for (let i = 0; i < 5; i++) {
            this.particles.push({
                type: 'hit_spark',
                x: targetX + (Math.random() * 20 - 10),
                y: (this.game.canvas.height * 0.75) + (Math.random() * 20 - 10),
                vx: (Math.random() - 0.5) * 10,
                vy: (Math.random() - 0.5) * 10,
                life: 1.0
            });
        }
    }

    update(dt) {
        const speedMult = dt / 16;
        for (let i = this.particles.length - 1; i >= 0; i--) {
            let p = this.particles[i];
            if (p.type === 'slash') {
                p.alpha -= 0.1 * speedMult;
                if (p.alpha <= 0) this.particles.splice(i, 1);
            } else if (p.type === 'hit_spark') {
                p.x += p.vx * speedMult;
                p.y += p.vy * speedMult;
                p.life -= 0.05 * speedMult;
                if (p.life <= 0) this.particles.splice(i, 1);
            }
        }
    }

    draw(ctx) {
        this.particles.forEach(p => {
            ctx.save();
            if (p.type === 'slash') {
                ctx.globalAlpha = p.alpha;
                ctx.translate(p.x, p.y);
                ctx.rotate(p.angle);
                ctx.strokeStyle = '#fff';
                ctx.lineWidth = p.width;
                ctx.lineCap = 'round';
                ctx.beginPath();
                ctx.moveTo(-p.length / 2, 0);
                ctx.lineTo(p.length / 2, 0);
                ctx.stroke();
                
                ctx.strokeStyle = '#38bdf8';
                ctx.lineWidth = p.width / 2;
                ctx.stroke();
            } else if (p.type === 'hit_spark') {
                ctx.globalAlpha = p.life;
                ctx.fillStyle = '#ffef00';
                ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
            }
            ctx.restore();
        });
    }
}
