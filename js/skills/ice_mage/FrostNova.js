import { BaseSkillVFX } from '../BaseSkillVFX.js';

export class FrostNova extends BaseSkillVFX {
    constructor(game, params) {
        super(game, { ...params, duration: 1500 });
        const { pX } = params;
        const pY = this.game.canvas.height * 0.85; // Ground level around hero
        
        // Expanding frost rings
        for (let i = 0; i < 3; i++) {
            setTimeout(() => {
                if (!this.active) return;
                this.particles.push({
                    type: 'nova_ring',
                    x: pX,
                    y: pY,
                    radius: 10,
                    maxRadius: 150 + (i * 50),
                    alpha: 1,
                    lineWidth: 8 - (i * 2)
                });
            }, i * 150);
        }

        // Frost burst particles
        for (let i = 0; i < 40; i++) {
            this.particles.push({
                type: 'frost_shard',
                x: pX,
                y: pY,
                angle: Math.random() * Math.PI * 2,
                speed: 8 + Math.random() * 12,
                size: 2 + Math.random() * 6,
                alpha: 1,
                rot: Math.random() * Math.PI * 2,
                rotSpeed: (Math.random() * 0.4 - 0.2)
            });
        }
        
        // Cold aura that lingers on the character
        this.particles.push({
            type: 'aura',
            x: pX,
            y: pY,
            radius: 40,
            alpha: 0.8,
            duration: 1000 // Lasts until VFX ends
        });

        this.game.screenShake = 6;
    }

    update(dt) {
        const speedMult = dt / 16;
        for (let i = this.particles.length - 1; i >= 0; i--) {
            let p = this.particles[i];
            if (p.type === 'nova_ring') {
                p.radius += 12 * speedMult;
                p.alpha -= 0.03 * speedMult;
                if (p.alpha <= 0 || p.radius >= p.maxRadius) this.particles.splice(i, 1);
            } else if (p.type === 'frost_shard') {
                p.x += Math.cos(p.angle) * p.speed * speedMult;
                p.y += Math.sin(p.angle) * p.speed * speedMult;
                p.speed *= 0.92; // Friction
                p.rot += p.rotSpeed * speedMult;
                p.alpha -= 0.02 * speedMult;
                if (p.alpha <= 0) this.particles.splice(i, 1);
            } else if (p.type === 'aura') {
                p.duration -= dt;
                // Wobble radius slightly
                p.radius = 40 + Math.sin(Date.now() / 100) * 5;
                if (p.duration <= 0) {
                    p.alpha -= 0.05 * speedMult;
                    if (p.alpha <= 0) this.particles.splice(i, 1);
                }
                
                // Spawn small ambient ice particles
                if (Math.random() > 0.6) {
                    this.particles.push({
                        type: 'ambient_ice',
                        x: p.x + (Math.random() * 60 - 30),
                        y: p.y + (Math.random() * 60 - 30),
                        vy: -1 - Math.random() * 2,
                        size: 2 + Math.random() * 3,
                        alpha: 1
                    });
                }
            } else if (p.type === 'ambient_ice') {
                p.y += p.vy * speedMult;
                p.alpha -= 0.03 * speedMult;
                if (p.alpha <= 0) this.particles.splice(i, 1);
            }
        }
    }

    draw(ctx) {
        this.particles.forEach(p => {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            
            if (p.type === 'nova_ring') {
                ctx.globalAlpha = p.alpha;
                ctx.strokeStyle = '#67e8f9';
                ctx.lineWidth = p.lineWidth;
                ctx.shadowBlur = 20;
                ctx.shadowColor = '#67e8f9';
                
                // Draw as an ellipse to match perspective
                ctx.beginPath();
                ctx.ellipse(p.x, p.y, p.radius, p.radius * 0.4, 0, 0, Math.PI * 2);
                ctx.stroke();
                
                // Inner white ring
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = p.lineWidth * 0.5;
                ctx.globalAlpha = p.alpha * 0.7;
                ctx.stroke();

            } else if (p.type === 'frost_shard') {
                ctx.globalAlpha = p.alpha;
                ctx.fillStyle = '#a5f3fc';
                ctx.translate(p.x, p.y);
                ctx.rotate(p.rot);
                ctx.beginPath();
                ctx.moveTo(0, -p.size);
                ctx.lineTo(p.size*0.5, 0);
                ctx.lineTo(0, p.size);
                ctx.lineTo(-p.size*0.5, 0);
                ctx.closePath();
                ctx.fill();
            } else if (p.type === 'aura') {
                ctx.globalAlpha = p.alpha * 0.4;
                const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius);
                grad.addColorStop(0, '#ffffff');
                grad.addColorStop(0.4, '#67e8f9');
                grad.addColorStop(1, 'rgba(103, 232, 249, 0)');
                ctx.fillStyle = grad;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
                ctx.fill();
            } else if (p.type === 'ambient_ice') {
                ctx.globalAlpha = p.alpha;
                ctx.fillStyle = '#ffffff';
                ctx.shadowBlur = 5;
                ctx.shadowColor = '#67e8f9';
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();
        });
    }
}
