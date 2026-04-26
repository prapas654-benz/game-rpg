import { BaseSkillVFX } from '../BaseSkillVFX.js';

export class AbsoluteZero extends BaseSkillVFX {
    constructor(game, params) {
        super(game, { ...params, duration: 4000 });
        const canvasW = this.game.canvas.width;
        const canvasH = this.game.canvas.height;
        
        // Initial blinding flash
        this.particles.push({
            type: 'flash',
            alpha: 1,
            duration: 500,
            color: '#ffffff'
        });

        // Dark blue overlay that stays for a while
        this.particles.push({
            type: 'overlay',
            alpha: 0,
            targetAlpha: 0.6,
            duration: 3500
        });

        // Giant ice crystals bursting from the ground
        const numCrystals = 12;
        for (let i = 0; i < numCrystals; i++) {
            // Delay spawn slightly for some crystals
            setTimeout(() => {
                if (!this.active) return;
                
                // Position across the screen, but starting from x: 30% to avoid overlapping the hero
                const startX = canvasW * 0.25;
                const spawnWidth = canvasW * 0.75;
                const x = startX + (spawnWidth / numCrystals) * i + (Math.random() * 30 - 15);
                const y = canvasH * 0.88 + (Math.random() * 30 - 15);
                
                this.particles.push({
                    type: 'giant_crystal',
                    x: x,
                    y: y,
                    height: 0,
                    maxHeight: 100 + Math.random() * 150, // Huge crystals
                    width: 30 + Math.random() * 40,
                    angle: (Math.random() * 0.2 - 0.1), // Slight lean
                    alpha: 1,
                    growing: true,
                    duration: 2500 + Math.random() * 500
                });
                
                // Ice dust at base
                for (let j = 0; j < 5; j++) {
                    this.particles.push({
                        type: 'dust',
                        x: x + (Math.random() * 40 - 20),
                        y: y,
                        vx: (Math.random() * 4 - 2),
                        vy: -Math.random() * 3,
                        size: 5 + Math.random() * 15,
                        alpha: 0.8
                    });
                }
                
                // Play sound or shake screen per large crystal
                if (Math.random() > 0.5) {
                    this.game.screenShake = Math.max(this.game.screenShake, 8);
                }
            }, i * 50 + (Math.random() * 100)); // Staggered spawn
        }
        
        // Immediate massive screen shake
        this.game.screenShake = 15;
    }

    update(dt) {
        const speedMult = dt / 16;
        
        for (let i = this.particles.length - 1; i >= 0; i--) {
            let p = this.particles[i];
            if (p.type === 'flash') {
                p.duration -= dt;
                if (p.duration <= 0) {
                    p.alpha -= 0.05 * speedMult;
                    if (p.alpha <= 0) this.particles.splice(i, 1);
                }
            } else if (p.type === 'overlay') {
                p.duration -= dt;
                if (p.duration > 0 && p.alpha < p.targetAlpha) {
                    p.alpha += 0.02 * speedMult;
                } else if (p.duration <= 0) {
                    p.alpha -= 0.01 * speedMult;
                    if (p.alpha <= 0) this.particles.splice(i, 1);
                }
            } else if (p.type === 'giant_crystal') {
                if (p.growing) {
                    // Fast growth
                    p.height += 15 * speedMult;
                    if (p.height >= p.maxHeight) {
                        p.growing = false;
                        p.height = p.maxHeight;
                    }
                } else {
                    p.duration -= dt;
                    if (p.duration <= 0) {
                        // Shatter
                        for (let j = 0; j < 10; j++) {
                            this.particles.push({
                                type: 'shard',
                                x: p.x + (Math.random() * p.width - p.width/2),
                                y: p.y - Math.random() * p.height,
                                vx: (Math.random() * 10 - 5),
                                vy: (Math.random() * 10 - 5),
                                size: 5 + Math.random() * 10,
                                alpha: 1,
                                rot: Math.random() * Math.PI * 2,
                                rotSpeed: (Math.random() * 0.2 - 0.1)
                            });
                        }
                        this.particles.splice(i, 1);
                        this.game.screenShake = Math.max(this.game.screenShake, 5);
                    }
                }
            } else if (p.type === 'dust') {
                p.x += p.vx * speedMult;
                p.y += p.vy * speedMult;
                p.size += 0.5 * speedMult;
                p.alpha -= 0.02 * speedMult;
                if (p.alpha <= 0) this.particles.splice(i, 1);
            } else if (p.type === 'shard') {
                p.x += p.vx * speedMult;
                p.y += p.vy * speedMult;
                p.vy += 0.5 * speedMult; // Gravity
                p.rot += p.rotSpeed * speedMult;
                p.alpha -= 0.02 * speedMult;
                if (p.alpha <= 0) this.particles.splice(i, 1);
            }
        }
    }

    draw(ctx) {
        this.particles.forEach(p => {
            ctx.save();
            if (p.type === 'flash') {
                ctx.globalAlpha = p.alpha;
                ctx.fillStyle = p.color;
                ctx.fillRect(0, 0, this.game.canvas.width, this.game.canvas.height);
            } else if (p.type === 'overlay') {
                ctx.globalAlpha = p.alpha;
                ctx.fillStyle = '#0c4a6e'; // Deep blue
                ctx.fillRect(0, 0, this.game.canvas.width, this.game.canvas.height);
            } else if (p.type === 'giant_crystal') {
                ctx.globalAlpha = p.alpha;
                ctx.translate(p.x, p.y);
                ctx.rotate(p.angle);
                
                // Giant crystal shape
                const grad = ctx.createLinearGradient(0, 0, 0, -p.height);
                grad.addColorStop(0, '#0c4a6e'); // Dark base
                grad.addColorStop(0.3, '#0ea5e9');
                grad.addColorStop(0.8, '#38bdf8');
                grad.addColorStop(1, '#ffffff'); // Bright tip
                
                ctx.fillStyle = grad;
                ctx.beginPath();
                ctx.moveTo(0, -p.height); // Tip
                ctx.lineTo(-p.width/2, -p.height*0.7); // Left shoulder
                ctx.lineTo(-p.width*0.3, 0); // Left base
                ctx.lineTo(p.width*0.3, 0); // Right base
                ctx.lineTo(p.width/2, -p.height*0.7); // Right shoulder
                ctx.closePath();
                ctx.fill();
                
                // Crystal facets (inner lines/highlights)
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 2;
                ctx.globalAlpha = p.alpha * 0.5;
                ctx.beginPath();
                ctx.moveTo(0, -p.height);
                ctx.lineTo(-p.width*0.1, 0);
                ctx.moveTo(0, -p.height);
                ctx.lineTo(p.width*0.1, 0);
                ctx.stroke();

                // Glow
                ctx.strokeStyle = '#38bdf8';
                ctx.lineWidth = 4;
                ctx.shadowBlur = 20;
                ctx.shadowColor = '#38bdf8';
                ctx.globalAlpha = p.alpha * 0.8;
                ctx.beginPath();
                ctx.moveTo(0, -p.height);
                ctx.lineTo(-p.width/2, -p.height*0.7);
                ctx.lineTo(-p.width*0.3, 0);
                ctx.stroke();

            } else if (p.type === 'dust') {
                ctx.globalAlpha = p.alpha;
                ctx.fillStyle = '#e0f2fe';
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
            } else if (p.type === 'shard') {
                ctx.globalAlpha = p.alpha;
                ctx.fillStyle = '#7dd3fc';
                ctx.translate(p.x, p.y);
                ctx.rotate(p.rot);
                ctx.beginPath();
                ctx.moveTo(0, -p.size);
                ctx.lineTo(p.size*0.5, 0);
                ctx.lineTo(0, p.size);
                ctx.lineTo(-p.size*0.5, 0);
                ctx.closePath();
                ctx.fill();
                
                // Highlight
                ctx.strokeStyle = '#fff';
                ctx.lineWidth = 1;
                ctx.stroke();
            }
            ctx.restore();
        });
    }
}
