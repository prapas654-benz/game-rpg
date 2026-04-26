import { BaseSkillVFX } from '../BaseSkillVFX.js';

export class DivineLightningStorm extends BaseSkillVFX {
    constructor(game, params) {
        super(game, { ...params, duration: 3500 });
        const { skillLvl } = params;
        
        this.strikesPerSec = 4 + Math.floor(skillLvl / 2);
        this.strikeTimer = 0;
        this.strikeInterval = 1000 / this.strikesPerSec;
        this.totalDuration = 3000;
        this.elapsed = 0;

        // Start with a darkening overlay
        this.particles.push({
            type: 'darkness',
            alpha: 0,
            targetAlpha: 0.6,
            fadeIn: true
        });

        // Initial thunder flash
        this.particles.push({
            type: 'flash',
            alpha: 0.8,
            duration: 200
        });

        this.game.screenShake = 12;
    }

    spawnLightning() {
        const canvasW = this.game.canvas.width;
        const canvasH = this.game.canvas.height;
        const targetX = 50 + Math.random() * (canvasW - 100);
        const groundY = canvasH * 0.75 + (Math.random() * 40 - 20);

        // Generate jagged lightning segments
        let segments = [];
        let curX = targetX + (Math.random() * 120 - 60);
        let curY = 0;
        const steps = 10 + Math.floor(Math.random() * 6);
        const stepY = groundY / steps;

        for (let i = 0; i < steps; i++) {
            let nextX = curX + (Math.random() * 100 - 50);
            let nextY = curY + stepY;
            segments.push({ x1: curX, y1: curY, x2: nextX, y2: nextY });
            curX = nextX;
            curY = nextY;
        }
        // Make last segment hit the target
        segments[segments.length - 1].x2 = targetX;
        segments[segments.length - 1].y2 = groundY;

        // Main lightning bolt
        this.particles.push({
            type: 'bolt',
            x: targetX,
            y: groundY,
            segments,
            alpha: 1,
            thickness: 3 + Math.random() * 3,
            color: Math.random() > 0.5 ? '#ffd700' : '#38bdf8'
        });

        // Branch lightning (smaller forks)
        if (Math.random() > 0.4) {
            const branchIdx = Math.floor(segments.length * 0.4 + Math.random() * segments.length * 0.3);
            const branchStart = segments[branchIdx];
            let bSegs = [];
            let bx = branchStart.x2;
            let by = branchStart.y2;
            const bSteps = 3 + Math.floor(Math.random() * 3);
            const bStepY = (groundY - by) / bSteps;
            for (let j = 0; j < bSteps; j++) {
                let nx = bx + (Math.random() * 80 - 40);
                let ny = by + bStepY;
                bSegs.push({ x1: bx, y1: by, x2: nx, y2: ny });
                bx = nx;
                by = ny;
            }
            this.particles.push({
                type: 'bolt',
                x: bx, y: by,
                segments: bSegs,
                alpha: 0.7,
                thickness: 1.5,
                color: Math.random() > 0.5 ? '#ffe066' : '#7dd3fc'
            });
        }

        // Ground impact
        this.particles.push({
            type: 'impact',
            x: targetX,
            y: groundY,
            radius: 5,
            maxRadius: 60 + Math.random() * 30,
            alpha: 1
        });

        // Sparks from impact point
        for (let i = 0; i < 8; i++) {
            this.particles.push({
                type: 'spark',
                x: targetX,
                y: groundY,
                angle: Math.random() * Math.PI * 2,
                speed: 4 + Math.random() * 8,
                scale: 1 + Math.random() * 2,
                alpha: 1,
                color: Math.random() > 0.5 ? '#ffd700' : '#38bdf8'
            });
        }

        // Mini flash on each strike
        this.particles.push({
            type: 'flash',
            alpha: 0.3 + Math.random() * 0.2,
            duration: 80
        });

        this.game.screenShake = Math.max(this.game.screenShake, 4 + Math.random() * 4);
    }

    update(dt) {
        const speedMult = dt / 16;
        this.elapsed += dt;

        // Spawn lightning strikes over time
        if (this.elapsed < this.totalDuration) {
            this.strikeTimer += dt;
            if (this.strikeTimer >= this.strikeInterval) {
                this.strikeTimer -= this.strikeInterval;
                this.spawnLightning();
            }
        }

        for (let i = this.particles.length - 1; i >= 0; i--) {
            let p = this.particles[i];
            if (p.type === 'darkness') {
                if (p.fadeIn && p.alpha < p.targetAlpha) {
                    p.alpha += 0.03 * speedMult;
                    if (p.alpha >= p.targetAlpha) {
                        p.alpha = p.targetAlpha;
                        p.fadeIn = false;
                    }
                }
                // Fade out near end
                if (this.elapsed > this.totalDuration) {
                    p.alpha -= 0.02 * speedMult;
                    if (p.alpha <= 0) this.particles.splice(i, 1);
                }
            } else if (p.type === 'flash') {
                p.duration -= dt;
                p.alpha -= 0.05 * speedMult;
                if (p.duration <= 0 || p.alpha <= 0) this.particles.splice(i, 1);
            } else if (p.type === 'bolt') {
                p.alpha -= 0.06 * speedMult;
                if (p.alpha <= 0) this.particles.splice(i, 1);
            } else if (p.type === 'impact') {
                p.radius += 4 * speedMult;
                p.alpha -= 0.04 * speedMult;
                if (p.alpha <= 0 || p.radius >= p.maxRadius) this.particles.splice(i, 1);
            } else if (p.type === 'spark') {
                p.x += Math.cos(p.angle) * p.speed * speedMult;
                p.y += Math.sin(p.angle) * p.speed * speedMult;
                p.scale -= 0.06 * speedMult;
                p.alpha -= 0.03 * speedMult;
                if (p.scale <= 0 || p.alpha <= 0) this.particles.splice(i, 1);
            }
        }
    }

    draw(ctx) {
        this.particles.forEach(p => {
            ctx.save();
            if (p.type === 'darkness') {
                ctx.globalAlpha = p.alpha;
                ctx.fillStyle = '#0a0015';
                ctx.fillRect(0, 0, this.game.canvas.width, this.game.canvas.height);
            } else if (p.type === 'flash') {
                ctx.globalAlpha = p.alpha;
                ctx.globalCompositeOperation = 'lighter';
                ctx.fillStyle = '#fffbe6';
                ctx.fillRect(0, 0, this.game.canvas.width, this.game.canvas.height);
            } else if (p.type === 'bolt') {
                ctx.globalAlpha = p.alpha;
                ctx.globalCompositeOperation = 'lighter';
                
                // Outer glow
                ctx.strokeStyle = p.color;
                ctx.lineWidth = p.thickness * 4;
                ctx.globalAlpha = p.alpha * 0.2;
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';
                ctx.beginPath();
                p.segments.forEach(seg => {
                    ctx.moveTo(seg.x1, seg.y1);
                    ctx.lineTo(seg.x2, seg.y2);
                });
                ctx.stroke();

                // Middle layer
                ctx.strokeStyle = Math.random() > 0.5 ? '#ffd700' : '#38bdf8';
                ctx.lineWidth = p.thickness * 2;
                ctx.globalAlpha = p.alpha * 0.5;
                ctx.stroke();

                // Core (white)
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = p.thickness;
                ctx.globalAlpha = p.alpha;
                ctx.stroke();
            } else if (p.type === 'impact') {
                ctx.globalAlpha = p.alpha;
                ctx.globalCompositeOperation = 'lighter';
                
                // Glow circle
                ctx.strokeStyle = '#ffd700';
                ctx.lineWidth = 3;
                ctx.shadowBlur = 20;
                ctx.shadowColor = '#ffd700';
                ctx.beginPath();
                ctx.ellipse(p.x, p.y, p.radius, p.radius * 0.35, 0, 0, Math.PI * 2);
                ctx.stroke();
                
                // Inner flash
                ctx.fillStyle = '#fff';
                ctx.globalAlpha = p.alpha * 0.6;
                ctx.beginPath();
                ctx.ellipse(p.x, p.y, p.radius * 0.3, p.radius * 0.12, 0, 0, Math.PI * 2);
                ctx.fill();
            } else if (p.type === 'spark') {
                ctx.globalCompositeOperation = 'lighter';
                ctx.fillStyle = p.color;
                ctx.globalAlpha = p.alpha;
                ctx.translate(p.x, p.y);
                ctx.rotate(p.angle);
                ctx.scale(p.scale, p.scale);
                ctx.fillRect(-3, -1, 6, 2);
            }
            ctx.restore();
        });
    }
}
