export class BaseSkillVFX {
    constructor(game, params) {
        this.game = game;
        this.params = params;
        this.active = true;
        this.particles = [];
        this.duration = params.duration || 1000;
        
        // Auto-destroy after duration
        if (this.duration > 0) {
            setTimeout(() => this.destroy(), this.duration);
        }
    }

    update(dt) {
        // Override in child classes for particle physics
    }

    draw(ctx) {
        // Override in child classes for rendering
    }
    
    destroy() {
        this.active = false;
    }
}
