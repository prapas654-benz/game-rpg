import { BaseSkillVFX } from '../BaseSkillVFX.js';

export class Blizzard extends BaseSkillVFX {
    constructor(game, params) {
        super(game, { ...params, duration: 3000 });
        const canvasW = this.game.canvas.width;
        const canvasH = this.game.canvas.height;

        // Icy overlay
        this.particles.push({
            type: 'overlay',
            alpha: 0,
            targetAlpha: 0.4
        });

        // Initial freeze flash
        this.particles.push({
            type: 'flash',
            alpha: 0.7,
            duration: 300
        });

        // Snowflakes — spawn continuously
        this.snowTimer = 0;
        this.snowInterval = 30;
        this.elapsed = 0;
        this.totalDuration = 2500;

        // Ice crystal pillars from ground
        for (let i = 0; i < 6; i++) {
            setTimeout(() => {
                if (!this.active) return;
                this.particles.push({
                    type: 'crystal',
                    x: 80 + Math.random() * (canvasW - 160),
                    y: canvasH * 0.78,
                    height: 0,
                    maxHeight: 40 + Math.random() * 60,
                    width: 8 + Math.random() * 12,
                    alpha: 1,
                    growing: true
                });
            }, i * 400);
        }

        this.game.screenShake = 6;
    }

    update(dt) {
        const speedMult = dt / 16;
        this.elapsed += dt;
        const canvasW = this.game.canvas.width;

        // Spawn snowflakes
        if (this.elapsed < this.totalDuration) {
            this.snowTimer += dt;
            while (this.snowTimer >= this.snowInterval) {
                this.snowTimer -= this.snowInterval;
                this.particles.push({
                    type: 'snow',
                    x: Math.random() * canvasW,
                    y: -10,
                    vy: 3 + Math.random() * 4,
                    vx: -1 + Math.random() * 2,
                    size: 2 + Math.random() * 5,
                    alpha: 0.6 + Math.random() * 0.4,
                    wobble: Math.random() * Math.PI * 2
                });
            }
        }

        for (let i = this.particles.length - 1; i >= 0; i--) {
            let p = this.particles[i];
            if (p.type === 'overlay') {
                if (p.alpha < p.targetAlpha && this.elapsed < this.totalDuration) {
                    p.alpha += 0.02 * speedMult;
                } else if (this.elapsed >= this.totalDuration) {
                    p.alpha -= 0.015 * speedMult;
                    if (p.alpha <= 0) this.particles.splice(i, 1);
                }
            } else if (p.type === 'flash') {
                p.duration -= dt;
                p.alpha -= 0.04 * speedMult;
                if (p.duration <= 0 || p.alpha <= 0) this.particles.splice(i, 1);
            } else if (p.type === 'snow') {
                p.y += p.vy * speedMult;
                p.x += p.vx * speedMult;
                p.wobble += 0.05 * speedMult;
                p.x += Math.sin(p.wobble) * 0.5;
                if (p.y > this.game.canvas.height * 0.8) {
                    p.alpha -= 0.08 * speedMult;
                }
                if (p.alpha <= 0 || p.y > this.game.canvas.height) this.particles.splice(i, 1);
            } else if (p.type === 'crystal') {
                if (p.growing) {
                    p.height += 3 * speedMult;
                    if (p.height >= p.maxHeight) {
                        p.growing = false;
                        // Shatter particles
                        for (let j = 0; j < 6; j++) {
                            this.particles.push({
                                type: 'shard',
                                x: p.x,
                                y: p.y - p.height + Math.random() * p.height * 0.5,
                                angle: -Math.PI / 2 + (Math.random() - 0.5) * Math.PI,
                                speed: 3 + Math.random() * 5,
                                size: 2 + Math.random() * 4,
                                alpha: 1
                            });
                        }
                        this.game.screenShake = Math.max(this.game.screenShake, 3);
                    }
                } else {
                    p.alpha -= 0.015 * speedMult;
                    if (p.alpha <= 0) this.particles.splice(i, 1);
                }
            } else if (p.type === 'shard') {
                p.x += Math.cos(p.angle) * p.speed * speedMult;
                p.y += Math.sin(p.angle) * p.speed * speedMult;
                p.speed *= 0.97;
                p.alpha -= 0.03 * speedMult;
                if (p.alpha <= 0) this.particles.splice(i, 1);
            }
        }
    }

    draw(ctx) {
        this.particles.forEach(p => {
            ctx.save();
            if (p.type === 'overlay') {
                ctx.globalAlpha = p.alpha;
                ctx.fillStyle = '#0c4a6e';
                ctx.fillRect(0, 0, this.game.canvas.width, this.game.canvas.height);
            } else if (p.type === 'flash') {
                ctx.globalAlpha = p.alpha;
                ctx.globalCompositeOperation = 'lighter';
                ctx.fillStyle = '#e0f2fe';
                ctx.fillRect(0, 0, this.game.canvas.width, this.game.canvas.height);
            } else if (p.type === 'snow') {
                ctx.globalAlpha = p.alpha;
                ctx.fillStyle = '#fff';
                ctx.shadowBlur = 5;
                ctx.shadowColor = '#22d3ee';
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
            } else if (p.type === 'crystal') {
                ctx.globalAlpha = p.alpha;
                ctx.translate(p.x, p.y);
                
                // Crystal shape (diamond pillar)
                const grad = ctx.createLinearGradient(0, 0, 0, -p.height);
                grad.addColorStop(0, '#0ea5e9');
                grad.addColorStop(0.5, '#22d3ee');
                grad.addColorStop(1, '#fff');
                ctx.fillStyle = grad;
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.lineTo(-p.width / 2, -p.height * 0.3);
                ctx.lineTo(-p.width / 4, -p.height);
                ctx.lineTo(p.width / 4, -p.height);
                ctx.lineTo(p.width / 2, -p.height * 0.3);
                ctx.closePath();
                ctx.fill();
                
                // Glow
                ctx.strokeStyle = '#22d3ee';
                ctx.lineWidth = 1;
                ctx.shadowBlur = 10;
                ctx.shadowColor = '#22d3ee';
                ctx.stroke();
            } else if (p.type === 'shard') {
                ctx.globalCompositeOperation = 'lighter';
                ctx.globalAlpha = p.alpha;
                ctx.fillStyle = '#22d3ee';
                ctx.translate(p.x, p.y);
                ctx.rotate(p.angle);
                // Diamond shard shape
                ctx.beginPath();
                ctx.moveTo(0, -p.size);
                ctx.lineTo(p.size * 0.5, 0);
                ctx.lineTo(0, p.size);
                ctx.lineTo(-p.size * 0.5, 0);
                ctx.closePath();
                ctx.fill();
            }
            ctx.restore();
        });
    }
}
