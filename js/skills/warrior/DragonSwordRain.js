import { BaseSkillVFX } from '../BaseSkillVFX.js';

export class DragonSwordRain extends BaseSkillVFX {
    constructor(game, params) {
        super(game, { ...params, duration: 4000 }); // active for 4s
        const { skillLvl, pX } = params;
        const swordCount = 10 + (skillLvl * 5);
        
        for (let i = 0; i < swordCount; i++) {
            setTimeout(() => {
                if (!this.active) return;
                const isGiant = Math.random() > 0.85;
                const isCalamityBolt = Math.random() > 0.75;
                const targetX = pX + 50 + Math.random() * (this.game.canvas.width * 0.6);
                this.particles.push({
                    type: 'dragon_sword',
                    x: targetX,
                    y: -100 - Math.random() * 200,
                    targetY: this.game.canvas.height * 0.7 + (Math.random() * 50 - 25),
                    speed: 15 + Math.random() * 10,
                    isGiant,
                    isCalamityBolt,
                    scale: isGiant ? (2.2 + Math.random()) : (0.7 + Math.random() * 0.6)
                });
            }, i * 40);
        }
        this.game.screenShake = 10;
    }

    createExplosion(x, y, isGiant, isLightning) {
        const cloudColors = isLightning ? ['#00f2ff', '#0044ff', '#ffffff'] : ['#ffd700', '#ff4500', '#8b0000'];
        const cloudCount = isGiant ? 15 : 8;
        
        for (let i = 0; i < cloudCount; i++) {
            this.particles.push({
                type: 'explosion_cloud', x, y,
                color: cloudColors[i % 3],
                angle: Math.random() * Math.PI * 2,
                distSpeed: (isGiant ? 5 : 2.5) + Math.random() * 2,
                scale: (isGiant ? 1.5 : 0.8) + Math.random(),
                alpha: 1
            });
        }
        
        for (let i = 0; i < (isGiant ? 20 : 10); i++) {
            this.particles.push({
                type: 'spark', x, y,
                color: isLightning ? '#00f2ff' : '#ffd700',
                angle: Math.random() * Math.PI * 2,
                speed: (isGiant ? 15 : 8) + Math.random() * 5,
                scale: 1 + Math.random(),
                alpha: 1
            });
        }

        if (isLightning) {
            let segments = [];
            let curX = x + (Math.random()*200 - 100);
            let curY = 0;
            let steps = 8;
            let stepY = y / steps;
            for (let i = 0; i < steps; i++) {
                let nextX = curX + (Math.random() * 80 - 40);
                let nextY = curY + stepY;
                segments.push({x1: curX, y1: curY, x2: nextX, y2: nextY});
                curX = nextX;
                curY = nextY;
            }
            segments[segments.length-1].x2 = x;
            segments[segments.length-1].y2 = y;

            this.particles.push({
                type: 'lightning', x, y, alpha: 1, segments
            });
        }
        this.game.screenShake = Math.max(this.game.screenShake, isGiant ? 5 : 2);
    }

    update(dt) {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            let p = this.particles[i];
            if (p.type === 'dragon_sword') {
                p.y += p.speed * (dt / 16);
                p.speed += 0.5 * (dt / 16);
                if (p.y >= p.targetY) {
                    this.createExplosion(p.x, p.targetY, p.isGiant, p.isCalamityBolt);
                    this.particles.splice(i, 1);
                }
            } else if (p.type === 'explosion_cloud') {
                p.x += Math.cos(p.angle) * p.distSpeed * (dt/16);
                p.y += Math.sin(p.angle) * p.distSpeed * (dt/16);
                p.scale += 0.05 * (dt/16);
                p.alpha -= 0.03 * (dt/16);
                if (p.alpha <= 0) this.particles.splice(i, 1);
            } else if (p.type === 'spark') {
                p.x += Math.cos(p.angle) * p.speed * (dt/16);
                p.y += Math.sin(p.angle) * p.speed * (dt/16);
                p.scale -= 0.05 * (dt/16);
                if (p.scale <= 0) this.particles.splice(i, 1);
            } else if (p.type === 'lightning') {
                p.alpha -= 0.1 * (dt/16);
                if (p.alpha <= 0) this.particles.splice(i, 1);
            }
        }
    }

    draw(ctx) {
        this.particles.forEach(p => {
            ctx.save();
            if (p.type === 'dragon_sword') {
                ctx.translate(p.x, p.y);
                ctx.scale(p.scale, p.scale);
                ctx.globalCompositeOperation = 'lighter';
                ctx.fillStyle = p.isCalamityBolt ? 'rgba(0, 242, 255, 0.5)' : 'rgba(255, 69, 0, 0.5)';
                ctx.beginPath(); ctx.arc(0, -20, 30, 0, Math.PI * 2); ctx.fill();
                ctx.globalCompositeOperation = 'source-over';
                
                ctx.fillStyle = '#dddddd'; ctx.beginPath(); ctx.moveTo(0, 60); ctx.lineTo(15, 45); ctx.lineTo(12, -20); ctx.lineTo(-12, -20); ctx.lineTo(-15, 45); ctx.closePath(); ctx.fill();
                ctx.fillStyle = '#ff4500'; ctx.beginPath(); ctx.moveTo(0, 50); ctx.lineTo(8, 40); ctx.lineTo(5, -15); ctx.lineTo(-5, -15); ctx.lineTo(-8, 40); ctx.closePath(); ctx.fill();
                ctx.fillStyle = '#ffd700'; ctx.fillRect(-1, 10, 2, -40);
                ctx.fillStyle = '#d4af37'; ctx.beginPath(); ctx.moveTo(-15, -20); ctx.lineTo(-20, 0); ctx.lineTo(-5, -25); ctx.fill();
                ctx.beginPath(); ctx.moveTo(15, -20); ctx.lineTo(20, 0); ctx.lineTo(5, -25); ctx.fill();
                ctx.fillRect(-10, -25, 20, 10);
                ctx.fillStyle = '#ff4500'; ctx.beginPath(); ctx.arc(0, -20, 4, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#222222'; ctx.fillRect(-3, -35, 6, 20);
                ctx.fillStyle = '#d4af37'; ctx.beginPath(); ctx.arc(0, -35, 5, 0, Math.PI * 2); ctx.fill();
            } else if (p.type === 'explosion_cloud') {
                ctx.globalAlpha = p.alpha; ctx.fillStyle = p.color; ctx.translate(p.x, p.y); ctx.scale(p.scale, p.scale);
                ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI*2); ctx.arc(8, 4, 10, 0, Math.PI*2); ctx.arc(-6, 6, 9, 0, Math.PI*2); ctx.arc(4, 12, 11, 0, Math.PI*2); ctx.fill();
            } else if (p.type === 'spark') {
                ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = p.color; ctx.translate(p.x, p.y); ctx.rotate(p.angle); ctx.scale(p.scale, p.scale);
                ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(16, -2); ctx.lineTo(16, 2); ctx.closePath(); ctx.fill();
            } else if (p.type === 'lightning') {
                ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = p.alpha; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.beginPath();
                p.segments.forEach(seg => { ctx.moveTo(seg.x1, seg.y1); ctx.lineTo(seg.x2, seg.y2); }); ctx.stroke();
                ctx.strokeStyle = '#00f2ff'; ctx.lineWidth = 12; ctx.globalAlpha = p.alpha * 0.3; ctx.stroke();
            }
            ctx.restore();
        });
    }
}
