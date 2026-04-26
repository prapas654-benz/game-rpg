import { BaseSkillVFX } from '../BaseSkillVFX.js';

export class WarCry extends BaseSkillVFX {
    constructor(game, params) {
        super(game, { ...params, duration: 1200 });
        const { pX } = params;
        const centerX = pX;
        const centerY = this.game.canvas.height * 0.75;

        // Shockwave rings
        for (let i = 0; i < 3; i++) {
            setTimeout(() => {
                if (!this.active) return;
                this.particles.push({
                    type: 'ring',
                    x: centerX,
                    y: centerY,
                    radius: 10,
                    maxRadius: 150 + (i * 50),
                    alpha: 1,
                    lineWidth: 8 - (i * 2),
                    color: '#ff4500' // Orange Red
                });
            }, i * 200);
        }

        // Rising aura particles
        for (let i = 0; i < 20; i++) {
            this.particles.push({
                type: 'aura',
                x: centerX + (Math.random() * 60 - 30),
                y: centerY + (Math.random() * 40 - 20),
                vy: -2 - Math.random() * 3,
                size: 5 + Math.random() * 10,
                alpha: 1,
                color: i % 2 === 0 ? '#ff4500' : '#ffd700'
            });
        }

        this.game.screenShake = 8;
    }

    update(dt) {
        const speedMult = dt / 16;
        for (let i = this.particles.length - 1; i >= 0; i--) {
            let p = this.particles[i];
            if (p.type === 'ring') {
                p.radius += 5 * speedMult;
                p.alpha -= 0.02 * speedMult;
                if (p.alpha <= 0 || p.radius >= p.maxRadius) {
                    this.particles.splice(i, 1);
                }
            } else if (p.type === 'aura') {
                p.y += p.vy * speedMult;
                p.alpha -= 0.015 * speedMult;
                p.size *= 0.98;
                if (p.alpha <= 0 || p.size < 1) {
                    this.particles.splice(i, 1);
                }
            }
        }
    }

    draw(ctx) {
        this.particles.forEach(p => {
            ctx.save();
            if (p.type === 'ring') {
                ctx.globalAlpha = p.alpha;
                ctx.strokeStyle = p.color;
                ctx.lineWidth = p.lineWidth;
                ctx.shadowBlur = 15;
                ctx.shadowColor = p.color;
                
                ctx.beginPath();
                ctx.ellipse(p.x, p.y, p.radius, p.radius * 0.4, 0, 0, Math.PI * 2);
                ctx.stroke();
                
                // Secondary inner ring
                ctx.lineWidth = p.lineWidth / 2;
                ctx.strokeStyle = '#fff';
                ctx.beginPath();
                ctx.ellipse(p.x, p.y, p.radius * 0.8, p.radius * 0.3, 0, 0, Math.PI * 2);
                ctx.stroke();
            } else if (p.type === 'aura') {
                ctx.globalAlpha = p.alpha;
                ctx.fillStyle = p.color;
                ctx.shadowBlur = 10;
                ctx.shadowColor = p.color;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();
        });
    }
}
