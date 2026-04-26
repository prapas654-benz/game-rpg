import { BaseSkillVFX } from '../BaseSkillVFX.js';

export class MagicBlast extends BaseSkillVFX {
    constructor(game, params) {
        super(game, { ...params, duration: 1200 });
        const { pX } = params;
        const canvasW = this.game.canvas.width;

        // Main orb projectile
        this.particles.push({
            type: 'orb',
            x: pX + 30,
            y: this.game.canvas.height * 0.7,
            targetX: canvasW * 0.65,
            speed: 12,
            radius: 18,
            alpha: 1,
            hue: 0
        });

        // Initial cast sparks
        for (let i = 0; i < 10; i++) {
            this.particles.push({
                type: 'cast_spark',
                x: pX + 30,
                y: (this.game.canvas.height * 0.7) + (Math.random() * 40 - 20),
                angle: Math.random() * Math.PI * 2,
                speed: 3 + Math.random() * 4,
                scale: 1 + Math.random(),
                alpha: 1,
                color: Math.random() > 0.5 ? '#a855f7' : '#ec4899'
            });
        }
    }

    createExplosion(x, y) {
        // Explosion ring
        this.particles.push({
            type: 'explosion_ring',
            x, y,
            radius: 5,
            maxRadius: 80,
            alpha: 1
        });

        // Explosion particles
        for (let i = 0; i < 15; i++) {
            this.particles.push({
                type: 'explosion_spark',
                x, y,
                angle: Math.random() * Math.PI * 2,
                speed: 5 + Math.random() * 10,
                scale: 1 + Math.random() * 2,
                alpha: 1,
                color: ['#a855f7', '#ec4899', '#fff', '#d946ef'][Math.floor(Math.random() * 4)]
            });
        }

        this.game.screenShake = 5;
    }

    update(dt) {
        const speedMult = dt / 16;
        for (let i = this.particles.length - 1; i >= 0; i--) {
            let p = this.particles[i];
            if (p.type === 'orb') {
                p.x += p.speed * speedMult;
                p.hue += 3 * speedMult;
                
                // Trail particles
                if (Math.random() > 0.3) {
                    this.particles.push({
                        type: 'trail',
                        x: p.x - 5 + Math.random() * 10,
                        y: p.y + Math.random() * 16 - 8,
                        alpha: 0.8,
                        size: 3 + Math.random() * 5
                    });
                }

                if (p.x >= p.targetX) {
                    this.createExplosion(p.x, p.y);
                    this.particles.splice(i, 1);
                }
            } else if (p.type === 'cast_spark' || p.type === 'explosion_spark') {
                p.x += Math.cos(p.angle) * p.speed * speedMult;
                p.y += Math.sin(p.angle) * p.speed * speedMult;
                p.scale -= 0.05 * speedMult;
                p.alpha -= 0.03 * speedMult;
                if (p.scale <= 0 || p.alpha <= 0) this.particles.splice(i, 1);
            } else if (p.type === 'trail') {
                p.alpha -= 0.06 * speedMult;
                p.size -= 0.1 * speedMult;
                if (p.alpha <= 0 || p.size <= 0) this.particles.splice(i, 1);
            } else if (p.type === 'explosion_ring') {
                p.radius += 5 * speedMult;
                p.alpha -= 0.04 * speedMult;
                if (p.alpha <= 0 || p.radius >= p.maxRadius) this.particles.splice(i, 1);
            }
        }
    }

    draw(ctx) {
        this.particles.forEach(p => {
            ctx.save();
            if (p.type === 'orb') {
                ctx.globalCompositeOperation = 'lighter';
                ctx.globalAlpha = p.alpha;
                
                // Outer glow
                ctx.fillStyle = '#a855f7';
                ctx.shadowBlur = 30;
                ctx.shadowColor = '#a855f7';
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.radius * 1.5, 0, Math.PI * 2);
                ctx.globalAlpha = 0.3;
                ctx.fill();
                
                // Core
                ctx.globalAlpha = p.alpha;
                ctx.fillStyle = '#ec4899';
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
                ctx.fill();
                
                // Bright center
                ctx.fillStyle = '#fff';
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.radius * 0.4, 0, Math.PI * 2);
                ctx.fill();
            } else if (p.type === 'cast_spark' || p.type === 'explosion_spark') {
                ctx.globalCompositeOperation = 'lighter';
                ctx.globalAlpha = p.alpha;
                ctx.fillStyle = p.color;
                ctx.translate(p.x, p.y);
                ctx.rotate(p.angle);
                ctx.scale(p.scale, p.scale);
                ctx.fillRect(-3, -1.5, 6, 3);
            } else if (p.type === 'trail') {
                ctx.globalCompositeOperation = 'lighter';
                ctx.globalAlpha = p.alpha;
                ctx.fillStyle = '#a855f7';
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
            } else if (p.type === 'explosion_ring') {
                ctx.globalCompositeOperation = 'lighter';
                ctx.globalAlpha = p.alpha;
                ctx.strokeStyle = '#ec4899';
                ctx.lineWidth = 4;
                ctx.shadowBlur = 15;
                ctx.shadowColor = '#ec4899';
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
                ctx.stroke();
            }
            ctx.restore();
        });
    }
}
