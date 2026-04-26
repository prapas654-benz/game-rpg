/**
 * UIConstants.js
 * Design tokens: Colors, Fonts, and UI configuration
 */

export const COLORS = {
    // Brand & UI Colors
    AMBER: '#f59e0b',
    GOLD: '#facc15',
    SKY: '#38bdf8',
    PURPLE: '#a855f7',
    RED: '#ef4444',
    GREEN: '#22c55e',
    WHITE: '#ffffff',
    ZINC_400: '#a1a1aa',
    ZINC_800: '#27272a',

    // Theme Surface Colors (Extracted from HTML)
    BG_BODY: '#121212',
    BG_DARK: '#050505',
    BG_PANEL: '#1a1714',
    BG_ORB: '#12100e',
    BG_SLOT: '#161413',
    
    // Border Colors
    BORDER_MAIN: '#3b3028',
    BORDER_HUD: '#5c4a3d',
    BORDER_GLOW: '#8a6b4e',
    BORDER_ACCENT: '#4a3625',

    // Damage Text Colors
    DAMAGE_NORMAL: '#ffffff',
    DAMAGE_CRIT: '#fbbf24',
    DAMAGE_HEAL: '#22c55e',
    DAMAGE_MP: '#3b82f6',

    DAMAGE_STROKE: {
        NORMAL: '#000000',
        CRIT: '#ef4444',
        HEAL: '#052e16',
        MP: '#1e3a8a',
        SKILL: '#0c4a6e'
    },

    // Rarity Colors
    RARITY: {
        COMMON: '#94a3b8',
        UNCOMMON: '#22c55e',
        RARE: '#3b82f6',
        EPIC: '#a855f7',
        LEGENDARY: '#ef4444'
    }
};

export const FONTS = {
    MAIN: "'Outfit', sans-serif",
    NUMBERS: "'Outfit', sans-serif"
};

export const UI_CONFIG = {
    ANIMATION_SPEED: 400,
    SCREEN_SHAKE_INTENSITY: 5,
    TOOLTIP_DELAY: 200
};
