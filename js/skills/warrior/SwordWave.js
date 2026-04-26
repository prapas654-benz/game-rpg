import { BaseSkillVFX } from '../BaseSkillVFX.js';

export class SwordWave extends BaseSkillVFX {
    constructor(game, params) {
        super(game, { ...params, duration: 800 });
        const { pX } = params;
        
        this.particles.push({
            type: 'wave',
            x: pX,
            y: this.game.canvas.height * 0.75,
            width: 60,
            height: 180,
            speed: 18,
            alpha: 1,
            color: '#ef4444' // Red
        });

        // Add some initial sparks
        for (let i = 0; i < 15; i++) {
            this.particles.push({
                type: 'spark',
                x: pX + (Math.random() * 30),
                y: (this.game.canvas.height * 0.75) + (Math.random() * 80 - 40),
                angle: (Math.random() * 0.4 - 0.2), // Mostly forward
                speed: 5 + Math.random() * 5,
                scale: 1 + Math.random() * 2,
                alpha: 1,
                color: Math.random() > 0.5 ? '#fff' : '#ef4444'
            });
        }
    }

    update(dt) {
        const speedMult = dt / 16;
        for (let i = this.particles.length - 1; i >= 0; i--) {
            let p = this.particles[i];
            if (p.type === 'wave') {
                p.x += p.speed * speedMult;
                p.alpha -= 0.02 * speedMult;
                
                // Add trailing particles
                if (Math.random() > 0.4) {
                    this.particles.push({
                        type: 'trail',
                        x: p.x - 10,
                        y: p.y + (Math.random() * p.height - p.height/2),
                        alpha: 0.8,
                        size: 2 + Math.random() * 4
                    });
                }

                if (p.alpha <= 0 || p.x > this.game.canvas.width) {
                    this.particles.splice(i, 1);
                }
            } else if (p.type === 'spark') {
                p.x += Math.cos(p.angle) * p.speed * speedMult;
                p.y += Math.sin(p.angle) * p.speed * speedMult;
                p.scale -= 0.05 * speedMult;
                p.alpha -= 0.02 * speedMult;
                if (p.scale <= 0 || p.alpha <= 0) this.particles.splice(i, 1);
            } else if (p.type === 'trail') {
                p.alpha -= 0.05 * speedMult;
                p.x -= 2 * speedMult;
                if (p.alpha <= 0) this.particles.splice(i, 1);
            }
        }
    }

    draw(ctx) {
        this.particles.forEach(p => {
            ctx.save();
            if (p.type === 'wave') {
                ctx.globalAlpha = p.alpha;
                ctx.fillStyle = p.color;
                ctx.shadowBlur = 20;
                ctx.shadowColor = p.color;
                
                // Draw a crescent wave
                ctx.beginPath();
                ctx.moveTo(p.x, p.y - p.height / 2);
                ctx.quadraticCurveTo(p.x + p.width, p.y, p.x, p.y + p.height / 2);
                ctx.quadraticCurveTo(p.x + p.width / 2, p.y, p.x, p.y - p.height / 2);
                ctx.fill();

                // Secondary outer "glow" arc
                ctx.beginPath();
                ctx.strokeStyle = p.color;
                ctx.globalAlpha = p.alpha * 0.3;
                ctx.lineWidth = 15;
                ctx.moveTo(p.x - 10, p.y - p.height / 1.8);
                ctx.quadraticCurveTo(p.x + p.width + 10, p.y, p.x - 10, p.y + p.height / 1.8);
                ctx.stroke();
                ctx.globalAlpha = p.alpha;
                
                // Core highlight
                ctx.strokeStyle = '#fff';
                ctx.lineWidth = 5;
                ctx.stroke();

                // Inner glow line
                ctx.beginPath();
                ctx.strokeStyle = 'rgba(255,255,255,0.5)';
                ctx.lineWidth = 1;
                ctx.moveTo(p.x + 5, p.y - p.height / 3);
                ctx.quadraticCurveTo(p.x + p.width - 5, p.y, p.x + 5, p.y + p.height / 3);
                ctx.stroke();

            } else if (p.type === 'spark') {
                ctx.fillStyle = p.color;
                ctx.globalAlpha = p.alpha;
                ctx.translate(p.x, p.y);
                ctx.rotate(p.angle);
                ctx.scale(p.scale, p.scale);
                ctx.fillRect(-2, -2, 4, 4);
            } else if (p.type === 'trail') {
                ctx.globalAlpha = p.alpha;
                ctx.fillStyle = '#ef4444';
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();
        });
    }
}
