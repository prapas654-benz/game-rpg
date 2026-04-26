import { JOBS } from '../constants/JobConstants.js';
import { SKILLS, BUFF_TYPES } from '../constants/SkillConstants.js';
import { ITEM_TYPES, RARITIES } from '../constants/ItemConstants.js';
import { COLORS } from '../constants/UIConstants.js';

import { logicGuard } from '../systems/LogicGuard.js';

const config = {

    // --- Maps & Environment ---
    MAPS: [
        { id: 1, name: 'ป่าเริ่มต้น', image: 'stage1', minLevel: 1 },
        { id: 2, name: 'หุบเขาอัสนี', image: 'stage1', minLevel: 20 },
        { id: 3, name: 'นครสาบสูญ', image: 'stage1', minLevel: 40 }
    ],

    // --- Monster Scaling Formulas ---
    MONSTERS: {
        getBaseHP: (stage, level, isBoss) => {
            let hp = 40 * Math.pow(stage, 1.5) * Math.pow(level, 1.1);
            return Math.floor(isBoss ? hp * 10 : hp);
        },
        getBaseATK: (stage) => Math.floor(5 * Math.pow(stage, 1.25)),
        getRewards: (stage, isBoss) => {
            const mult = Math.pow(stage, 1.3);
            return {
                exp: Math.floor(10 * mult) * (isBoss ? 15 : 1),
                gold: Math.floor(5 * mult) * (isBoss ? 20 : 1),
                bp: isBoss ? 5 : 1
            };
        }
    },

    // --- Job & Skill Data ---
    SKILLS: {
        [SKILLS.BASIC_ATTACK]: { icon: '🗡️', name: 'โจมตีพื้นฐาน', speed: 800, hits: 1, maxTargets: 1, dmgMult: 1.0, manaCost: 0, cooldown: 0, range: 0.15, vfx: 'normal_atk', vfxFrames: 3, desc: 'โจมตีเป้าหมายระยะประชิด 1 ตำแหน่ง' },
        [SKILLS.SWORD_WAVE]: { icon: '🌊', name: 'คลื่นดาบ', speed: 400, hits: 3, maxTargets: 3, dmgMult: 2.5, manaCost: 10, cooldown: 3000, range: 0.9, vfx: 'ranged_wave', vfxFrames: 10, desc: 'ปล่อยพลังคลื่นดาบโจมตีมอนสเตอร์ 3 ตัวพร้อมกัน' },
        [SKILLS.MAGIC_BLAST]: { icon: '☄️', name: 'ศิลาเวทย์', speed: 600, hits: 1, maxTargets: 5, dmgMult: 4.0, manaCost: 15, cooldown: 5000, range: 0.7, vfxFrames: 3, desc: 'ร่ายเวทย์พุ่งชนกระจายวงกว้าง โดนมอนสเตอร์ 5 ตัว' },
        [SKILLS.RAPID_FIRE]: { icon: '🏹', name: 'ศรรัว', speed: 300, hits: 3, maxTargets: 1, dmgMult: 1.2, manaCost: 12, cooldown: 4000, range: 0.6, vfxFrames: 3, desc: 'ยิงธนูด้วยความเร็วสูงมาก สร้างความเสียหาย 3 ครั้งติด' },
        [SKILLS.BLIZZARD]: { icon: '❄️', name: 'พายุหิมะ', speed: 1000, hits: 1, maxTargets: 10, dmgMult: 4.5, manaCost: 40, cooldown: 15000, range: 0.9, vfxFrames: 3, desc: 'แช่แข็งศัตรู กวาดล้างและทำแต้มคริติคอลโอกาสสูง (10 เป้าหมาย)' },
        // --- BUFF SKILLS ---
        [SKILLS.WAR_CRY]: { icon: '🦁', name: 'คำรามศึก', manaCost: 20, cooldown: 20000, buff: { type: BUFF_TYPES.ATK_MULT, value: 1.5, duration: 10000 }, desc: 'คำรามก้องฟ้า เพิ่มพลังโจมตี 50% เป็นเวลา 10 วินาที' },
        [SKILLS.MANA_FOCUS]: { icon: '🧘', name: 'สมาธิวิญญาณ', manaCost: 15, cooldown: 25000, buff: { type: BUFF_TYPES.MP_REGEN, value: 2.0, duration: 15000 }, desc: 'รวบรวมสมาธิ เพิ่มการฟื้นฟูมานา 2 เท่า เป็นเวลา 15 วินาที' },
        [SKILLS.DRAGON_SWORD_RAIN]: { icon: '🐉', name: 'ฝนดาบมังกรอัคคี', speed: 800, hits: 1, maxTargets: 5, dmgMult: 3.0, manaCost: 25, cooldown: 8000, range: 0.8, vfx: 'dragon_sword_rain', desc: 'อัญเชิญฝนดาบมังกรและสายฟ้าทำลายล้างเป้าหมายวงกว้าง (อัปเกรดความแรงและจำนวนดาบได้ตามเลเวล)' },
        [SKILLS.DIVINE_LIGHTNING_STORM]: { icon: '⛈️', name: 'พายุสายฟ้าศักดิ์สิทธิ์', speed: 1000, hits: 5, maxTargets: 10, dmgMult: 5.5, manaCost: 50, cooldown: 18000, range: 0.95, vfx: 'divine_lightning', desc: 'เรียกสายฟ้าศักดิ์สิทธิ์จากฟากฟ้า ผ่ามอนสเตอร์ทั้งจอ ท้องฟ้ามืดครึ้ม สายฟ้าผ่าต่อเนื่อง 3 วินาที' },
        [SKILLS.DOUBLE_CAST]: { icon: '⚡', name: 'พลังทวิภาค', manaCost: 0, cooldown: 30000, buff: { type: BUFF_TYPES.DOUBLE_CAST, value: 0.15, duration: 15000 }, desc: 'พลังลึกลับของวีรบุรุษ เมื่อเปิดใช้มีโอกาสปล่อยสกิลซ้ำอัตโนมัติ 2 ครั้งติดกัน (15-35% ตามเลเวลสกิล)' },
        [SKILLS.METEOR_RAIN]: { icon: '🔥', name: 'ฝนอุกกาบาต', speed: 900, hits: 1, maxTargets: 5, dmgMult: 3.5, manaCost: 30, cooldown: 10000, range: 0.8, desc: 'เรียกอุกกาบาตถล่มจากท้องฟ้า ระเบิดเปลวเพลิงกวาดล้างเป้าหมายวงกว้าง' },
        [SKILLS.ABSOLUTE_ZERO]: { icon: '🧊', name: 'ศูนย์สัมบูรณ์', speed: 1200, hits: 1, maxTargets: 15, dmgMult: 8.0, manaCost: 60, cooldown: 25000, range: 0.95, desc: 'แช่แข็งทุกสิ่งด้วยอุณหภูมิศูนย์สัมบูรณ์ ดาเมจมหาศาลทีเดียวทำลายทุกเป้าหมายบนจอ' },
        [SKILLS.FROST_NOVA]: { icon: '💠', name: 'โฟรสต์โนวา', manaCost: 25, cooldown: 20000, buff: { type: BUFF_TYPES.DEF_MULT, value: 0.7, duration: 12000 }, desc: 'ปล่อยคลื่นน้ำแข็งออกรอบตัว สร้างเกราะน้ำแข็งลดดาเมจที่รับ 30% เป็นเวลา 12 วินาที' }
    },

    JOBS: {
        [JOBS.VILLAGER]: { 
            name: 'ชาวบ้าน', icon: '🧑‍🌾', unlockedSkills: [SKILLS.BASIC_ATTACK], reqLevel: 1,
            passives: [{icon: '🌾', name: 'โชคชาวไร่', color: 'bg-green-900'}]
        },
        [JOBS.WARRIOR]: { 
            name: 'นักรบ', icon: '⚔️', unlockedSkills: [SKILLS.BASIC_ATTACK, SKILLS.SWORD_WAVE, SKILLS.WAR_CRY, SKILLS.DRAGON_SWORD_RAIN], reqLevel: 10, parent: JOBS.VILLAGER,
            passives: [
                {icon: '⚔️', name: 'ชำนาญดาบ', color: 'bg-red-900'},
                {icon: '🛡️', name: 'กายาเหล็ก', color: 'bg-amber-900'}
            ]
        },
        [JOBS.MAGE]: { 
            name: 'นักเวทย์', icon: '🧙', unlockedSkills: [SKILLS.BASIC_ATTACK, SKILLS.MAGIC_BLAST, SKILLS.MANA_FOCUS, SKILLS.METEOR_RAIN], reqLevel: 10, parent: JOBS.VILLAGER,
            passives: [
                {icon: '💧', name: 'จิตวิญญาณมานา', color: 'bg-blue-900'},
                {icon: '⚡', name: 'ร่ายฉับพลัน', color: 'bg-purple-900'}
            ]
        },
        [JOBS.HERO]: { 
            name: 'วีรบุรุษดาบ', icon: '🔱', unlockedSkills: [SKILLS.BASIC_ATTACK, SKILLS.SWORD_WAVE, SKILLS.WAR_CRY, SKILLS.DRAGON_SWORD_RAIN, SKILLS.DIVINE_LIGHTNING_STORM, SKILLS.DOUBLE_CAST], reqLevel: 30, parent: JOBS.WARRIOR,
            passives: [
                {icon: '🔱', name: 'พลังวีรบุรุษ', color: 'bg-red-900'},
                {icon: '✨', name: 'ออร่าศักดิ์สิทธิ์', color: 'bg-amber-900'},
                {icon: '🛡️', name: 'วิชาป้องกันขั้นสูง', color: 'bg-blue-900'}
            ]
        },
        [JOBS.ICE_MAGE]: { 
            name: 'จอมเวทย์น้ำแข็ง', icon: '❄️', unlockedSkills: [SKILLS.BASIC_ATTACK, SKILLS.MAGIC_BLAST, SKILLS.BLIZZARD, SKILLS.MANA_FOCUS, SKILLS.METEOR_RAIN, SKILLS.ABSOLUTE_ZERO, SKILLS.FROST_NOVA], reqLevel: 30, parent: JOBS.MAGE,
            passives: [
                {icon: '❄️', name: 'เวทย์น้ำแข็ง', color: 'bg-blue-900'},
                {icon: '🧊', name: 'เกราะน้ำแข็ง', color: 'bg-cyan-900'},
                {icon: '🌌', name: 'สมาธิขั้นสูง', color: 'bg-purple-900'}
            ]
        },
        [JOBS.ARCHER]: { 
            name: 'นักธนู', icon: '🏹', unlockedSkills: [SKILLS.BASIC_ATTACK, SKILLS.RAPID_FIRE], reqLevel: 10, parent: JOBS.VILLAGER, isComingSoon: true,
            passives: [{icon: '🏹', name: 'สายตาเหยี่ยว', color: 'bg-green-900'}]
        }
    },

    // --- Drop & Item Logic ---
    DROPS: {
        RARITY_CHANCES: [
            { type: RARITIES.LEGENDARY, chance: 0.001, color: COLORS.RARITY.LEGENDARY },
            { type: RARITIES.EPIC, chance: 0.01, color: COLORS.RARITY.EPIC },
            { type: RARITIES.RARE, chance: 0.05, color: COLORS.RARITY.RARE },
            { type: RARITIES.UNCOMMON, chance: 0.15, color: COLORS.RARITY.UNCOMMON },
            { type: RARITIES.COMMON, chance: 1.0, color: COLORS.RARITY.COMMON }
        ],
        getBlessingMultiplier: (level) => 1 + (level - 1) * 0.2
    },

    // --- Mastery & Stats ---
    MASTERY: {
        SPD_COOLDOWN_REDUC: 0.02,
        HP_BONUS: 50,
        MP_BONUS: 20,
        DEF_BONUS: 5,
        ATK_BONUS: 10,
        CRIT_BONUS: 1,
        DMG_MULT_BONUS: 0.05,
        HP_REGEN_BASE: 0.01,
        HP_REGEN_MASTERY: 0.005,
        MP_REGEN_BASE: 0.02,
        MP_REGEN_MASTERY: 0.01
    },

    TIMINGS: {
        MONSTER_ATTACK_INTERVAL: 1000,
        BOSS_SPAWN_WAVE: 10,
        BASE_SPAWN_TIMER: 2000
    },

    LEVELING: {
        getRequiredExp: (level) => Math.floor(20 * Math.pow(level, 1.8))
    }
};

export const GameConfig = config;

