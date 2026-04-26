// Renderer.js
// Handles all canvas drawing logic to keep Game.js cleaner
import { CombatSystem } from '../systems/CombatSystem.js';

export class Renderer {
    constructor(canvas, assets, damageTextSystem) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.assets = assets;
        this.damageTextSystem = damageTextSystem;
        this.walkTimer = 0;
    }

    draw(gameState, monsters, bgOffset, walkTimer, screenShake, attackAnimationTimer, framesByJob, isSkillAnimation, effectFrames = {}, currentSkillId = null) {
        this.walkTimer = walkTimer;
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.ctx.save();
        if (screenShake > 0) {
            const sx = (Math.random() - 0.5) * screenShake;
            const sy = (Math.random() - 0.5) * screenShake;
            this.ctx.translate(sx, sy);
        }

        // Draw Parallax Background
        let bgKey = 'stage1';
        if (gameState && gameState.stage) {
            const currentMap = [
                { id: 1, image: 'stage1' },
                { id: 2, image: 'stage1' }, 
                { id: 3, image: 'stage1' }
            ].find(m => m.id === gameState.stage) || { image: 'stage1' };
            bgKey = currentMap.image;
        }

        const bgImg = this.assets.getAsset(bgKey);
        if (bgImg && bgImg.complete && bgImg.naturalHeight !== 0) {
            const scale = this.canvas.height / bgImg.height;
            const scaledWidth = bgImg.width * scale;
            let currentX = bgOffset;
            while (currentX < this.canvas.width) {
                this.ctx.drawImage(bgImg, currentX, 0, scaledWidth, this.canvas.height);
                currentX += scaledWidth;
            }
        }

        if (gameState) {
            // Draw Hero & Skills
            const job = gameState.jobId;
            this.drawHero(job, attackAnimationTimer, monsters, framesByJob, isSkillAnimation, effectFrames, currentSkillId);
            
            // Draw Monsters (Existing sorting logic)
            const slimeImg = this.assets.getAsset('slime');
            if (slimeImg && slimeImg.complete && slimeImg.naturalHeight !== 0) {
                const sortedMonsters = [...monsters].sort((a,b) => a.yOffset - b.yOffset);
                for (let m of sortedMonsters) {
                    const mHeight = this.canvas.height * (m.isBoss ? 0.35 : 0.18);
                    const aspect = slimeImg.width / slimeImg.height;
                    const mWidth = mHeight * aspect;
                    const bob = Math.sin((this.walkTimer * 0.5) + m.currentX) * 3;
                    
                    const mX = m.currentX; 
                    const mY = this.canvas.height - mHeight - (this.canvas.height * 0.15) + m.yOffset + bob;
                    
                    if (attackAnimationTimer > 0 && Math.random() > 0.6) {
                        this.ctx.globalAlpha = 0.4;
                    }
                    if (m.isBoss) {
                        this.ctx.filter = `hue-rotate(180deg) drop-shadow(0 0 15px red) saturate(2)`;
                    }
                    
                    this.ctx.drawImage(slimeImg, mX, mY, mWidth, mHeight);
                    this.ctx.globalAlpha = 1.0;
                    this.ctx.filter = 'none';
                    
                    // HP Bar
                    const fillPct = Math.max(0, m.hp / m.maxHp);
                    this.ctx.fillStyle = 'rgba(0,0,0,0.5)';
                    this.ctx.fillRect(mX, mY - 12, mWidth, 5);
                    this.ctx.fillStyle = fillPct > 0.5 ? '#10b981' : (fillPct > 0.2 ? '#f59e0b' : '#ef4444');
                    this.ctx.fillRect(mX, mY - 12, mWidth * fillPct, 5);
                }
            }
        }
        
        this.ctx.restore(); 
        this.damageTextSystem.draw(this.ctx);
    }

    drawHero(job, attackAnimationTimer, monsters, framesByJob, isSkillAnimation, effectFrames, currentSkillId) {
        const pX = this.canvas.width * 0.15;
        const pY = this.canvas.height - (this.canvas.height * 0.12);
        
        const myFrames = framesByJob[job] || framesByJob['villager'];
        if (!myFrames) return;

        let currentState = 'walk';
        let frameList = myFrames.walk;
        let progress = 0;
        let atkDuration = 400; 

        if (attackAnimationTimer > 0) {
            const skillInfo = currentSkillId ? CombatSystem.getSkillStats(currentSkillId) : null;
            const vfxKey = skillInfo?.vfx;
            atkDuration = skillInfo?.speed || 400;
            
            if (isSkillAnimation && vfxKey && effectFrames[vfxKey]) {
                frameList = effectFrames[vfxKey];
                currentState = 'skill_vfx';
            } else if (!isSkillAnimation && effectFrames['normal_atk'] && (job === 'warrior' || job === 'hero')) {
                frameList = effectFrames['normal_atk'];
                currentState = 'attack';
            } else {
                currentState = isSkillAnimation ? 'skill' : 'attack';
                frameList = isSkillAnimation ? myFrames.skill : myFrames.attack;
            }
            progress = Math.max(0, 1.0 - (attackAnimationTimer / atkDuration)); 
        } else if (monsters.length === 0) {
            currentState = 'walk';
            frameList = myFrames.walk;
            progress = (Date.now() % 1200) / 1200; 
        } else {
            const nearest = [...monsters].sort((a,b) => a.currentX - b.currentX)[0];
            let maxRange = 0.15;
            const slots = window.gameState?.skillSlots || [];
            slots.forEach(slot => {
                if (slot) {
                    const info = CombatSystem.getSkillStats(slot.skill);
                    if (info.range > maxRange) maxRange = info.range;
                }
            });
            const rangePx = maxRange * this.canvas.width;
            if (nearest && nearest.currentX < (this.canvas.width * 0.15) + rangePx + 20) {
                currentState = 'idle';
                frameList = myFrames.idle;
                progress = (Date.now() % 1000) / 1000;
            } else {
                currentState = 'walk';
                frameList = myFrames.walk;
                progress = (Date.now() % 1200) / 1200;
            }
        }

        if (frameList && frameList.length > 0) {
            const frameIndex = Math.floor(progress * frameList.length) % frameList.length;
            const frame = frameList[frameIndex];
            if (!frame || !frame.complete) return;

            this.ctx.save();
            
            const slideX = (attackAnimationTimer > 0 && frameIndex >= 3) ? this.getSkillSlideX(pX, frameIndex, frameList.length, monsters, currentSkillId) : 0;
            
            this.ctx.save();
            this.ctx.translate(pX, pY);
            
            const drawH = this.canvas.height * 0.25; 
            const skillInfo = currentSkillId ? CombatSystem.getSkillStats(currentSkillId) : null;

            // Stay-in-place character pose for Projectile/Ranged skills
            if (attackAnimationTimer > 0 && frameIndex >= 3 && skillInfo && skillInfo.range > 0.3) {
                const baseFrame = frameList[0]; 
                if (baseFrame && baseFrame.complete) {
                    const bAspect = baseFrame.width / baseFrame.height;
                    const bW = drawH * bAspect;
                    this.ctx.drawImage(baseFrame, -bW/2, -drawH, bW, drawH);
                }
            }

            // Draw the traveling frame (the wave or the dashing character)
            const fAspect = frame.width / frame.height;
            const fW = drawH * fAspect;
            
            this.ctx.translate(slideX, 0);
            this.ctx.drawImage(frame, -fW/2, -drawH, fW, drawH);
            this.ctx.restore();
        }
    }

    getSkillSlideX(pX, frameIndex, totalFrames, monsters, currentSkillId) {
        const skillInfo = currentSkillId ? CombatSystem.getSkillStats(currentSkillId) : null;
        const skillRangePx = (skillInfo?.range || 0.15) * this.canvas.width;
        const nearest = monsters.length > 0 ? [...monsters].sort((a,b) => a.currentX - b.currentX)[0] : null;
        
        let finalTargetX = pX + skillRangePx;
        if (skillInfo && skillInfo.range <= 0.3 && nearest) {
            finalTargetX = nearest.currentX;
        }
        
        const progress = (frameIndex - 2) / (totalFrames - 2);
        return (finalTargetX - pX) * progress;
    }

    drawPixelVFX(x, y) {
        this.ctx.save();
        this.ctx.translate(x, y);
        this.ctx.fillStyle = '#fff';
        this.ctx.shadowBlur = 10;
        this.ctx.shadowColor = '#fff';
        for(let i=0; i<8; i++) {
            const ang = (i/8) * Math.PI * 2 + (Date.now()/200);
            const r = 20 + Math.sin(Date.now()/100)*10;
            this.ctx.fillRect(Math.cos(ang)*r - 4, Math.sin(ang)*r - 4, 8, 8);
        }
        this.ctx.restore();
    }
}
