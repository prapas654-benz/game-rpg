import { BaseSkillVFX } from '../BaseSkillVFX.js';

export class ManaFocus extends BaseSkillVFX {
    constructor(game, params) {
        super(game, { ...params, duration: 1500 });
        const { pX } = params;
        const centerX = pX;
        const centerY = this.game.canvas.height * 0.85;

        // Spinning mana rings
        for (let i = 0; i < 2; i++) {
            this.particles.push({
                type: 'ring',
                x: centerX,
                y: centerY,
                radius: 30 + i * 20,
                rotation: i * Math.PI,
                rotSpeed: (i % 2 === 0 ? 1 : -1) * 0.05,
                alpha: 1
            });
        }

        // Rising mana particles
        for (let i = 0; i < 25; i++) {
            setTimeout(() => {
                if (!this.active) return;
                this.particles.push({
                    type: 'mana_particle',
                    x: centerX + (Math.random() * 60 - 30),
                    y: centerY + 20 + Math.random() * 30,
                    vy: -1.5 - Math.random() * 2,
                    size: 3 + Math.random() * 6,
                    alpha: 1,
                    color: Math.random() > 0.5 ? '#3b82f6' : '#93c5fd'
                });
            }, i * 50);
        }
    }

    update(dt) {
        const speedMult = dt / 16;
        for (let i = this.particles.length - 1; i >= 0; i--) {
            let p = this.particles[i];
            if (p.type === 'ring') {
                p.rotation += p.rotSpeed * speedMult;
                p.alpha -= 0.012 * speedMult;
                if (p.alpha <= 0) this.particles.splice(i, 1);
            } else if (p.type === 'mana_particle') {
                p.y += p.vy * speedMult;
                p.alpha -= 0.015 * speedMult;
                p.size *= 0.995;
                if (p.alpha <= 0 || p.size < 1) this.particles.splice(i, 1);
            }
        }
    }

    draw(ctx) {
        this.particles.forEach(p => {
            ctx.save();
            if (p.type === 'ring') {
                ctx.globalAlpha = p.alpha;
                ctx.translate(p.x, p.y);
                ctx.rotate(p.rotation);
                
                ctx.strokeStyle = '#3b82f6';
                ctx.lineWidth = 2;
                ctx.shadowBlur = 15;
                ctx.shadowColor = '#3b82f6';
                
                // Draw dashed ellipse ring
                ctx.setLineDash([8, 6]);
                ctx.beginPath();
                ctx.ellipse(0, 0, p.radius, p.radius * 0.35, 0, 0, Math.PI * 2);
                ctx.stroke();
                
                // Inner glow
                ctx.setLineDash([]);
                ctx.strokeStyle = '#93c5fd';
                ctx.lineWidth = 1;
                ctx.globalAlpha = p.alpha * 0.5;
                ctx.beginPath();
                ctx.ellipse(0, 0, p.radius * 0.7, p.radius * 0.25, 0, 0, Math.PI * 2);
                ctx.stroke();
            } else if (p.type === 'mana_particle') {
                ctx.globalCompositeOperation = 'lighter';
                ctx.globalAlpha = p.alpha;
                ctx.fillStyle = p.color;
                ctx.shadowBlur = 8;
                ctx.shadowColor = p.color;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();
        });
    }
}
