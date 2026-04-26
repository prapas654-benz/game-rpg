import { BaseSkillVFX } from '../BaseSkillVFX.js';

export class DoubleCast extends BaseSkillVFX {
    constructor(game, params) {
        super(game, { ...params, duration: 1200 });
        const { pX } = params;
        const pY = this.game.canvas.height * 0.85; // Ground level

        // Initial golden flash
        this.particles.push({
            type: 'flash',
            alpha: 0.8,
            duration: 200
        });

        // Golden/Electric energy ascending
        for (let i = 0; i < 30; i++) {
            this.particles.push({
                type: 'energy_spark',
                x: pX + (Math.random() * 60 - 30),
                y: pY + (Math.random() * 50 - 10),
                vy: -3 - Math.random() * 5,
                vx: -1 + Math.random() * 2,
                size: 2 + Math.random() * 4,
                alpha: 1,
                color: Math.random() > 0.5 ? '#fcd34d' : '#f59e0b'
            });
        }
        
        // Aura rings expanding outward quickly
        for (let i = 0; i < 2; i++) {
            setTimeout(() => {
                if (!this.active) return;
                this.particles.push({
                    type: 'aura_ring',
                    x: pX,
                    y: pY,
                    radius: 20,
                    maxRadius: 100 + i * 40,
                    alpha: 1
                });
            }, i * 150);
        }

        this.game.screenShake = 4;
    }

    update(dt) {
        const speedMult = dt / 16;
        for (let i = this.particles.length - 1; i >= 0; i--) {
            let p = this.particles[i];
            
            if (p.type === 'flash') {
                p.duration -= dt;
                p.alpha -= 0.05 * speedMult;
                if (p.duration <= 0 || p.alpha <= 0) this.particles.splice(i, 1);
            } else if (p.type === 'energy_spark') {
                p.x += p.vx * speedMult;
                p.y += p.vy * speedMult;
                p.alpha -= 0.03 * speedMult;
                if (p.alpha <= 0) this.particles.splice(i, 1);
            } else if (p.type === 'aura_ring') {
                p.radius += 8 * speedMult;
                p.alpha -= 0.04 * speedMult;
                if (p.alpha <= 0 || p.radius >= p.maxRadius) this.particles.splice(i, 1);
            }
        }
    }

    draw(ctx) {
        this.particles.forEach(p => {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            
            if (p.type === 'flash') {
                ctx.globalAlpha = p.alpha;
                ctx.fillStyle = '#fef3c7'; // Light yellow
                ctx.fillRect(0, 0, this.game.canvas.width, this.game.canvas.height);
            } else if (p.type === 'energy_spark') {
                ctx.globalAlpha = p.alpha;
                ctx.fillStyle = p.color;
                ctx.shadowBlur = 10;
                ctx.shadowColor = p.color;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
            } else if (p.type === 'aura_ring') {
                ctx.globalAlpha = p.alpha;
                ctx.strokeStyle = '#f59e0b'; // Amber
                ctx.lineWidth = 4;
                ctx.shadowBlur = 15;
                ctx.shadowColor = '#fbbf24';
                
                ctx.beginPath();
                ctx.ellipse(p.x, p.y, p.radius, p.radius * 0.4, 0, 0, Math.PI * 2);
                ctx.stroke();
                
                // Inner bright ring
                ctx.strokeStyle = '#fef3c7';
                ctx.lineWidth = 2;
                ctx.stroke();
            }
            
            ctx.restore();
        });
    }
}
