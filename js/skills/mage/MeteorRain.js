import { BaseSkillVFX } from '../BaseSkillVFX.js';

export class MeteorRain extends BaseSkillVFX {
    constructor(game, params) {
        super(game, { ...params, duration: 2500 });
        const { skillLvl } = params;
        
        // Number of meteors scales with level (8 to 15+)
        const meteorCount = 8 + Math.floor(skillLvl * 1.5);
        this.meteorsToSpawn = meteorCount;
        this.spawnTimer = 0;
        // Spawn interval decreases slightly as count goes up
        this.spawnInterval = 1500 / meteorCount; 
        
        // Initial screen darkening
        this.particles.push({
            type: 'overlay',
            alpha: 0,
            targetAlpha: 0.3
        });
        
        this.game.screenShake = 3;
    }

    spawnMeteor() {
        const canvasW = this.game.canvas.width;
        const canvasH = this.game.canvas.height;
        
        // Meteors come from top-left/top-right depending on where monsters are
        // Let's make them rain down from a wide area above the screen
        const startX = Math.random() * canvasW * 1.5 - (canvasW * 0.25);
        const startY = -100 - Math.random() * 200;
        
        // Target area is mostly where monsters are
        const targetX = 50 + Math.random() * (canvasW - 100);
        const targetY = canvasH * 0.7 + (Math.random() * 60 - 30);
        
        const dx = targetX - startX;
        const dy = targetY - startY;
        const dist = Math.sqrt(dx*dx + dy*dy);
        const speed = 15 + Math.random() * 5; // Fast!
        
        this.particles.push({
            type: 'meteor',
            x: startX,
            y: startY,
            vx: (dx / dist) * speed,
            vy: (dy / dist) * speed,
            targetY: targetY,
            size: 15 + Math.random() * 15, // Some are big, some are small
            alpha: 1,
            rotation: Math.atan2(dy, dx)
        });
    }

    createExplosion(x, y, size) {
        // Impact flash
        this.particles.push({
            type: 'impact_flash',
            x, y,
            radius: size * 3,
            maxRadius: size * 6 + Math.random() * 40,
            alpha: 0.8
        });

        // Fire particles
        const sparkCount = 8 + Math.floor(size / 3);
        for (let i = 0; i < sparkCount; i++) {
            this.particles.push({
                type: 'fire_spark',
                x, y,
                angle: -Math.PI/2 + (Math.random() * Math.PI - Math.PI/2), // Mostly upwards
                speed: 4 + Math.random() * 8,
                scale: 1 + Math.random() * 2.5,
                alpha: 1,
                color: Math.random() > 0.5 ? '#f97316' : (Math.random() > 0.5 ? '#dc2626' : '#fbbf24')
            });
        }
        
        // Smoke particles
        for (let i = 0; i < 4; i++) {
            this.particles.push({
                type: 'smoke',
                x: x + (Math.random() * 20 - 10),
                y: y + (Math.random() * 10 - 5),
                vy: -1 - Math.random() * 2,
                vx: -1 + Math.random() * 2,
                size: 10 + Math.random() * 15,
                alpha: 0.5 + Math.random() * 0.3
            });
        }

        this.game.screenShake = Math.max(this.game.screenShake, size > 25 ? 8 : 4);
    }

    update(dt) {
        const speedMult = dt / 16;
        
        if (this.meteorsToSpawn > 0) {
            this.spawnTimer += dt;
            if (this.spawnTimer >= this.spawnInterval) {
                this.spawnTimer -= this.spawnInterval;
                this.spawnMeteor();
                this.meteorsToSpawn--;
            }
        }

        for (let i = this.particles.length - 1; i >= 0; i--) {
            let p = this.particles[i];
            if (p.type === 'overlay') {
                if (this.meteorsToSpawn > 0 && p.alpha < p.targetAlpha) {
                    p.alpha += 0.02 * speedMult;
                } else if (this.meteorsToSpawn <= 0) {
                    p.alpha -= 0.01 * speedMult;
                    if (p.alpha <= 0) this.particles.splice(i, 1);
                }
            } else if (p.type === 'meteor') {
                p.x += p.vx * speedMult;
                p.y += p.vy * speedMult;
                
                // Fire trail
                if (Math.random() > 0.2) {
                    this.particles.push({
                        type: 'fire_trail',
                        x: p.x - p.vx*0.5 + (Math.random() * p.size - p.size/2),
                        y: p.y - p.vy*0.5 + (Math.random() * p.size - p.size/2),
                        size: p.size * 0.6 * (0.5 + Math.random() * 0.5),
                        alpha: 0.8
                    });
                }

                if (p.y >= p.targetY) {
                    this.createExplosion(p.x, p.y, p.size);
                    this.particles.splice(i, 1);
                }
            } else if (p.type === 'impact_flash') {
                p.radius += 8 * speedMult;
                p.alpha -= 0.06 * speedMult;
                if (p.alpha <= 0 || p.radius >= p.maxRadius) this.particles.splice(i, 1);
            } else if (p.type === 'fire_spark') {
                p.x += Math.cos(p.angle) * p.speed * speedMult;
                p.y += Math.sin(p.angle) * p.speed * speedMult;
                p.scale -= 0.06 * speedMult;
                p.alpha -= 0.04 * speedMult;
                if (p.scale <= 0 || p.alpha <= 0) this.particles.splice(i, 1);
            } else if (p.type === 'fire_trail') {
                p.size -= 0.5 * speedMult;
                p.alpha -= 0.05 * speedMult;
                if (p.size <= 0 || p.alpha <= 0) this.particles.splice(i, 1);
            } else if (p.type === 'smoke') {
                p.x += p.vx * speedMult;
                p.y += p.vy * speedMult;
                p.size += 0.5 * speedMult;
                p.alpha -= 0.02 * speedMult;
                if (p.alpha <= 0) this.particles.splice(i, 1);
            }
        }
    }

    draw(ctx) {
        this.particles.forEach(p => {
            ctx.save();
            if (p.type === 'overlay') {
                ctx.globalAlpha = p.alpha;
                ctx.fillStyle = '#431407'; // Dark reddish-brown
                ctx.fillRect(0, 0, this.game.canvas.width, this.game.canvas.height);
            } else if (p.type === 'meteor') {
                ctx.translate(p.x, p.y);
                ctx.rotate(p.rotation);
                
                // Glow
                ctx.globalCompositeOperation = 'lighter';
                ctx.globalAlpha = 0.6;
                ctx.fillStyle = '#f97316';
                ctx.beginPath();
                ctx.arc(0, 0, p.size * 1.5, 0, Math.PI * 2);
                ctx.fill();
                
                // Core
                ctx.globalCompositeOperation = 'source-over';
                ctx.globalAlpha = 1;
                // Draw a jagged rock shape
                ctx.fillStyle = '#78350f'; // Dark amber/brown rock
                ctx.beginPath();
                ctx.moveTo(p.size*0.8, 0);
                ctx.lineTo(p.size*0.4, p.size*0.6);
                ctx.lineTo(-p.size*0.2, p.size*0.7);
                ctx.lineTo(-p.size*0.8, p.size*0.3);
                ctx.lineTo(-p.size, -p.size*0.2);
                ctx.lineTo(-p.size*0.5, -p.size*0.8);
                ctx.lineTo(p.size*0.3, -p.size*0.6);
                ctx.closePath();
                ctx.fill();
                
                // Leading edge fire
                ctx.globalCompositeOperation = 'lighter';
                ctx.fillStyle = '#fbbf24';
                ctx.beginPath();
                ctx.arc(p.size*0.4, 0, p.size*0.5, 0, Math.PI * 2);
                ctx.fill();

            } else if (p.type === 'fire_trail') {
                ctx.globalCompositeOperation = 'lighter';
                ctx.globalAlpha = p.alpha;
                const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
                grad.addColorStop(0, '#fbbf24'); // Yellow
                grad.addColorStop(0.4, '#f97316'); // Orange
                grad.addColorStop(1, 'rgba(220, 38, 38, 0)'); // Red fade
                ctx.fillStyle = grad;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
            } else if (p.type === 'impact_flash') {
                ctx.globalCompositeOperation = 'lighter';
                ctx.globalAlpha = p.alpha;
                const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius);
                grad.addColorStop(0, '#fff');
                grad.addColorStop(0.3, '#fbbf24');
                grad.addColorStop(1, 'rgba(249, 115, 22, 0)');
                ctx.fillStyle = grad;
                ctx.beginPath();
                ctx.ellipse(p.x, p.y, p.radius, p.radius * 0.4, 0, 0, Math.PI * 2);
                ctx.fill();
            } else if (p.type === 'fire_spark') {
                ctx.globalCompositeOperation = 'lighter';
                ctx.globalAlpha = p.alpha;
                ctx.fillStyle = p.color;
                ctx.translate(p.x, p.y);
                ctx.rotate(p.angle);
                ctx.scale(p.scale, p.scale);
                ctx.fillRect(-2, -1, 4, 2);
            } else if (p.type === 'smoke') {
                ctx.globalAlpha = p.alpha;
                ctx.fillStyle = '#4b5563'; // Gray smoke
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();
        });
    }
}
