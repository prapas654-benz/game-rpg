# Comprehensive Project Context: Maple Idle RPG (HTML5)

## 1. Project Overview & Vision
- **Game Name:** Maple Idle RPG
- **Genre:** Browser-based Auto-Battler / Idle RPG
- **Theme/Vibe:** ได้แรงบันดาลใจจาก **MapleStory** (เน้นตัวเลข Damage ลอยเด้งเต็มจอ สีสันสดใส คริติคอลสะใจ สเกลพลังแบบ Exponential) และ **Lootbox Hero** (ระบบสายอาชีพเรียบง่าย และใช้ Rune ในการปรับแต่งพฤติกรรมสกิล)
- **Target Platform:** เล่นผ่าน Web Browser รองรับทั้ง Mobile (หน้าจอแนวตั้ง UI อยู่ด้านล่าง) และ PC (หน้าจอแนวนอน UI อยู่ด้านขวา)

## 2. Technical Stack & Architecture
- **Core Technology:** HTML5 แฟ้มเดียว (Single-file Component)
- **Programming Language:** Vanilla JavaScript (ES6+)
- **Rendering Engine:** HTML5 `<canvas>` (2D Context) ใช้สำหรับวาดฉาก ตัวละคร มอนสเตอร์ เอฟเฟกต์ และตัวเลข Damage
- **Styling & UI:** Tailwind CSS (ผ่าน CDN) ใช้สำหรับจัดการ Layout แบบ Responsive 
- **Assets/Graphics:** ใช้ **Emoji** ทั้งหมดในการแสดงผลตัวละคร เอฟเฟกต์ และมอนสเตอร์ เพื่อหลีกเลี่ยงปัญหาการโหลดไฟล์รูปภาพภายนอก (Zero External Assets)

---

## 3. Core Mechanics & Game Loop

### 3.1 State Management (Data Structure)
ระบบจัดการด้วย Global Object ชื่อ `state` นี่คือโครงสร้างข้อมูลทั้งหมดในปัจจุบัน:
```javascript
const state = {
    level: 1, exp: 0, maxExp: 10,
    gold: 0, blessingPoints: 0,
    baseAtk: 10, critChance: 10,
    jobId: 'villager', rune: 'none',
    
    upgradeLvl: { atk: 1, crit: 1 },
    blessingLevel: 1,
    
    inventory: [], // Array of item objects
    equipped: { weapon: null, acc: null },
    
    stage: 1, monstersKilled: 0, monstersReqForBoss: 20, isBossStage: false,
    
    monsters: [], // มอนสเตอร์บนฉาก
    entities: [], // เอฟเฟกต์, ตัวเลขดาเมจ, Projectiles
    
    lastTime: 0, attackCooldown: 0,
    bgOffset: 0, walking: true // สถานะการเดินของฉาก
};

3.2 Combat & Damage Formula
การโจมตีเป็นแบบ Auto-attack คำนวณตาม Cooldown พื้นฐานของอาชีพ

Total Attack: BaseAtk + WeaponStat

Total Critical: BaseCrit + AccessoryStat (Max 100%)

Damage Formula: BaseDamage = TotalAttack * (PlayerLevel ^ 1.2) * JobMultiplier

Critical Hit: หากติดคริติคอล Damage *= 2.5 (แสดงตัวเลขฟอนต์ใหญ่ สีเหลืองขอบแดง)

Rune Modifier: นำ Damage ที่ได้ไปคูณกับ Modifier ของ Rune ที่สวมใส่

3.3 Stage Progression & Monster Spawning
Game Loop: ตัวละครเดิน (ฉากเลื่อน) -> เจอฝูงมอนสเตอร์ (3-5 ตัว) -> หยุดตีจนตายหมด -> เดินต่อ

Boss Condition: เมื่อฆ่ามอนสเตอร์ครบตามกำหนด (monstersReqForBoss = 20) ฝูงถัดไปจะเป็น Boss

Monster HP Scaling: 40 * (Stage ^ 1.5) * (Level ^ 1.1) (บอส HP x10)

Rewards Scaling: Base Exp/Gold คูณด้วย (Stage ^ 1.2) (บอสให้รางวัล x10 และรับประกันดรอปไอเทม)


4. Systems Breakdown
4.1 Class / Job System
การสลับอาชีพจะทำให้อนิเมชัน Emoji เปลี่ยนไป, เปลี่ยนสีเอฟเฟกต์การฟัน, อัตราความเร็วในการโจมตี (ASPD) และตัวคูณดาเมจ (Multiplier)

Tier 1 (Lv.1): ชาวบ้าน (🧑‍🌾) - Mult: 1x | ASPD: 800ms

Tier 2 (Lv.10):

นักรบ (🗡️) - Mult: 2.5x | ASPD: 600ms

นักเวทย์ (🧙‍♂️) - Mult: 2.2x | ASPD: 600ms

โจร (🥷) - Mult: 1.8x | ASPD: 400ms

Tier 3 (Lv.30):

วีรบุรุษดาบ (🤺) - Req: นักรบ | Mult: 6.0x

จอมเวทย์น้ำแข็ง (🧊) - Req: นักเวทย์ | Mult: 4.5x


4.2 Rune System (Skill Modifiers)
ผู้เล่นปรับสไตล์การโจมตีได้ด้วย รูน:

None (ไม่มีรูน): โจมตีเป้าหมายเดี่ยว 1 ครั้งต่อรอบ

Split Rune (รูนแยกร่าง): ลด Base Damage ลง 50% แต่สับสกิลโจมตีเป้าหมายแบบสุ่ม 5 ครั้งรัวๆ ต่อ 1 รอบการโจมตี (เน้น Hit count)

Wind Rune (รูนพายุ): ยิงพายุ (Projectile ทรง 🌪️) พัดทะลวงมอนสเตอร์ทุกตัวในแนวราบ ลด Base Damage ลง 60% แต่ทำดาเมจเป็น Tick (AoE)

4.3 Economy & Base Upgrades (Tab: อัปเกรด)
ใช้ Gold ในการอัปเกรด

ฝึกฝนร่างกาย: +5 Base Atk | Cost: 10 * (1.5 ^ (UpgradeLvl - 1))

สายตาเฉียบคม: +1% Crit | Cost: 50 * (1.8 ^ (UpgradeLvl - 1))


4.4 Blessing System & Drop Rates (Tab: พรศักดิ์สิทธิ์)
ใช้ Blessing Points (BP) ที่ได้จากการฆ่ามอนสเตอร์ (ตัวละ 1-3 แต้ม) ในการอัปเกรด "ระดับพร"

Drop Tiers: Common (ขาว), Uncommon (เขียว), Rare (ฟ้า), Epic (ม่วง), Legendary (ส้ม)

Mechanic: ทุกๆ เลเวลของพร จะไป ลด โอกาสดรอป Common (-2%) และนำเป้าเซ็นต์ไป กระจายเพิ่ม ให้ระดับอื่นๆ (โดยเฉพาะ Epic และ Legendary)

Cost: 10 * (1.6 ^ (BlessingLevel - 1))

4.5 Inventory & Equipment System (Tab: กระเป๋า)
Equipment Types: Weapon (บวก Atk), Accessory (บวก Crit)

Drop Logic: สุ่มดรอปอาวุธหรือเครื่องประดับ (50/50) มอนสเตอร์ทั่วไปมีโอกาสดรอป 30%, บอสดรอป 100% (2 ชิ้น)

Stat Generation: ข้อมูล Base Stat ของไอเทมขึ้นอยู่กับ Stage ปัจจุบัน และนำไปคูณกับ Rarity Multiplier (Legendary x20) และมีการแกว่งค่าสเตตัสแบบ RNG +/- 20%

Sell Feature: มีปุ่ม "ขายไอเทมที่ไม่ได้ใส่ทั้งหมด" เพื่อเปลี่ยนขยะในกระเป๋าเป็น Gold ตามระดับ Rarity และ Stage


นี่คือไฟล์ context.md ฉบับ "สมบูรณ์และละเอียดที่สุด" ครับ โดยรวบรวมตั้งแต่โครงสร้างทางเทคนิค, Game Loop, สมการคณิตศาสตร์ในเกม, โครงสร้างข้อมูล (State), ไปจนถึงแผนการพัฒนาในอนาคต

คุณสามารถ Copy โค้ดบล็อกด้านล่างนี้ไปให้ AI ตัวใดก็ได้ (เช่น Claude 3.5 Sonnet, ChatGPT-4o หรือ Gemini) AI จะเข้าใจระบบทั้งหมดที่เราสร้างมาแบบ 100% และสามารถเขียนโค้ดต่อได้โดยไม่ทำให้ระบบเดิมพังครับ

Markdown
# Comprehensive Project Context: Maple Idle RPG (HTML5)

## 1. Project Overview & Vision
- **Game Name:** Maple Idle RPG
- **Genre:** Browser-based Auto-Battler / Idle RPG
- **Theme/Vibe:** ได้แรงบันดาลใจจาก **MapleStory** (เน้นตัวเลข Damage ลอยเด้งเต็มจอ สีสันสดใส คริติคอลสะใจ สเกลพลังแบบ Exponential) และ **Lootbox Hero** (ระบบสายอาชีพเรียบง่าย และใช้ Rune ในการปรับแต่งพฤติกรรมสกิล)
- **Target Platform:** เล่นผ่าน Web Browser รองรับทั้ง Mobile (หน้าจอแนวตั้ง UI อยู่ด้านล่าง) และ PC (หน้าจอแนวนอน UI อยู่ด้านขวา)

## 2. Technical Stack & Architecture
- **Core Technology:** HTML5 แฟ้มเดียว (Single-file Component)
- **Programming Language:** Vanilla JavaScript (ES6+)
- **Rendering Engine:** HTML5 `<canvas>` (2D Context) ใช้สำหรับวาดฉาก ตัวละคร มอนสเตอร์ เอฟเฟกต์ และตัวเลข Damage
- **Styling & UI:** Tailwind CSS (ผ่าน CDN) ใช้สำหรับจัดการ Layout แบบ Responsive 
- **Assets/Graphics:** ใช้ **Emoji** ทั้งหมดในการแสดงผลตัวละคร เอฟเฟกต์ และมอนสเตอร์ เพื่อหลีกเลี่ยงปัญหาการโหลดไฟล์รูปภาพภายนอก (Zero External Assets)

---

## 3. Core Mechanics & Game Loop

### 3.1 State Management (Data Structure)
ระบบจัดการด้วย Global Object ชื่อ `state` นี่คือโครงสร้างข้อมูลทั้งหมดในปัจจุบัน:
```javascript
const state = {
    level: 1, exp: 0, maxExp: 10,
    gold: 0, blessingPoints: 0,
    baseAtk: 10, critChance: 10,
    jobId: 'villager', rune: 'none',
    
    upgradeLvl: { atk: 1, crit: 1 },
    blessingLevel: 1,
    
    inventory: [], // Array of item objects
    equipped: { weapon: null, acc: null },
    
    stage: 1, monstersKilled: 0, monstersReqForBoss: 20, isBossStage: false,
    
    monsters: [], // มอนสเตอร์บนฉาก
    entities: [], // เอฟเฟกต์, ตัวเลขดาเมจ, Projectiles
    
    lastTime: 0, attackCooldown: 0,
    bgOffset: 0, walking: true // สถานะการเดินของฉาก
};
3.2 Combat & Damage Formula
การโจมตีเป็นแบบ Auto-attack คำนวณตาม Cooldown พื้นฐานของอาชีพ

Total Attack: BaseAtk + WeaponStat

Total Critical: BaseCrit + AccessoryStat (Max 100%)

Damage Formula: BaseDamage = TotalAttack * (PlayerLevel ^ 1.2) * JobMultiplier

Critical Hit: หากติดคริติคอล Damage *= 2.5 (แสดงตัวเลขฟอนต์ใหญ่ สีเหลืองขอบแดง)

Rune Modifier: นำ Damage ที่ได้ไปคูณกับ Modifier ของ Rune ที่สวมใส่

3.3 Stage Progression & Monster Spawning
Game Loop: ตัวละครเดิน (ฉากเลื่อน) -> เจอฝูงมอนสเตอร์ (3-5 ตัว) -> หยุดตีจนตายหมด -> เดินต่อ

Boss Condition: เมื่อฆ่ามอนสเตอร์ครบตามกำหนด (monstersReqForBoss = 20) ฝูงถัดไปจะเป็น Boss

Monster HP Scaling: 40 * (Stage ^ 1.5) * (Level ^ 1.1) (บอส HP x10)

Rewards Scaling: Base Exp/Gold คูณด้วย (Stage ^ 1.2) (บอสให้รางวัล x10 และรับประกันดรอปไอเทม)

4. Systems Breakdown
4.1 Class / Job System
การสลับอาชีพจะทำให้อนิเมชัน Emoji เปลี่ยนไป, เปลี่ยนสีเอฟเฟกต์การฟัน, อัตราความเร็วในการโจมตี (ASPD) และตัวคูณดาเมจ (Multiplier)

Tier 1 (Lv.1): ชาวบ้าน (🧑‍🌾) - Mult: 1x | ASPD: 800ms

Tier 2 (Lv.10):

นักรบ (🗡️) - Mult: 2.5x | ASPD: 600ms

นักเวทย์ (🧙‍♂️) - Mult: 2.2x | ASPD: 600ms

โจร (🥷) - Mult: 1.8x | ASPD: 400ms

Tier 3 (Lv.30):

วีรบุรุษดาบ (🤺) - Req: นักรบ | Mult: 6.0x

จอมเวทย์น้ำแข็ง (🧊) - Req: นักเวทย์ | Mult: 4.5x

4.2 Rune System (Skill Modifiers)
ผู้เล่นปรับสไตล์การโจมตีได้ด้วย รูน:

None (ไม่มีรูน): โจมตีเป้าหมายเดี่ยว 1 ครั้งต่อรอบ

Split Rune (รูนแยกร่าง): ลด Base Damage ลง 50% แต่สับสกิลโจมตีเป้าหมายแบบสุ่ม 5 ครั้งรัวๆ ต่อ 1 รอบการโจมตี (เน้น Hit count)

Wind Rune (รูนพายุ): ยิงพายุ (Projectile ทรง 🌪️) พัดทะลวงมอนสเตอร์ทุกตัวในแนวราบ ลด Base Damage ลง 60% แต่ทำดาเมจเป็น Tick (AoE)

4.3 Economy & Base Upgrades (Tab: อัปเกรด)
ใช้ Gold ในการอัปเกรด

ฝึกฝนร่างกาย: +5 Base Atk | Cost: 10 * (1.5 ^ (UpgradeLvl - 1))

สายตาเฉียบคม: +1% Crit | Cost: 50 * (1.8 ^ (UpgradeLvl - 1))

4.4 Blessing System & Drop Rates (Tab: พรศักดิ์สิทธิ์)
ใช้ Blessing Points (BP) ที่ได้จากการฆ่ามอนสเตอร์ (ตัวละ 1-3 แต้ม) ในการอัปเกรด "ระดับพร"

Drop Tiers: Common (ขาว), Uncommon (เขียว), Rare (ฟ้า), Epic (ม่วง), Legendary (ส้ม)

Mechanic: ทุกๆ เลเวลของพร จะไป ลด โอกาสดรอป Common (-2%) และนำเป้าเซ็นต์ไป กระจายเพิ่ม ให้ระดับอื่นๆ (โดยเฉพาะ Epic และ Legendary)

Cost: 10 * (1.6 ^ (BlessingLevel - 1))

4.5 Inventory & Equipment System (Tab: กระเป๋า)
Equipment Types: Weapon (บวก Atk), Accessory (บวก Crit)

Drop Logic: สุ่มดรอปอาวุธหรือเครื่องประดับ (50/50) มอนสเตอร์ทั่วไปมีโอกาสดรอป 30%, บอสดรอป 100% (2 ชิ้น)

Stat Generation: ข้อมูล Base Stat ของไอเทมขึ้นอยู่กับ Stage ปัจจุบัน และนำไปคูณกับ Rarity Multiplier (Legendary x20) และมีการแกว่งค่าสเตตัสแบบ RNG +/- 20%

Sell Feature: มีปุ่ม "ขายไอเทมที่ไม่ได้ใส่ทั้งหมด" เพื่อเปลี่ยนขยะในกระเป๋าเป็น Gold ตามระดับ Rarity และ Stage

5. UI Layout Structure
แบ่งจอเป็น 2 ส่วนหลัก:

Game Area (Canvas): ด้านบนสุดมี UI ลอยตัวแสดงบอกว่าอยู่ "ด่านที่เท่าไหร่" และหลอดบอกความคืบหน้าการกำจัดมอนสเตอร์/หลอดเลือดมอนสเตอร์ มี Notification Log โชว์เวลาของ Drop มุมซ้ายล่าง

UI Control Panel:

Header: แสดงข้อมูลตัวละคร Level, Class, Gold, BP, Exp Bar, Atk, Crit

Tabs Navigation: ปุ่มสลับหน้าต่าง (อัปเกรด, พรศักดิ์สิทธิ์, กระเป๋า, อาชีพ, รูน)

Content Area: พื้นที่แสดงเนื้อหาตาม Tab ที่เลือก

6. Future Expansion Roadmap
หากต้องการเขียนโค้ดเพิ่ม ให้พิจารณาฟีเจอร์เหล่านี้เป็นลำดับถัดไป:

1. System Refactoring (Code Restructure): ถอดชิ้นส่วนหน้า UI มหาศาลใน `app.js` ออกเป็น Manager Classes เพื่อการทำงานที่สะอาดขึ้น
2. Dynamic BGM by Map (เสียง BGM ผูกกับฉาก): ผูกเสียง BGM ลูปตามรหัส Biomes (ฉาก)
3. Skill-Specific SFX (เสียง SFX แยกตามสกิล/รูน): อัปเกรด `AudioManager` ให้เล่นเสียงเฉพาะรูปแบบการปะทะ
4. Paper-doll Rendering (ระบบกางเลเยอร์ไอเทม): ไอเทมสวมใส่ (ชุด, หมวก, อาวุธ) จะปรากฏซ้อนบนภาพตัวละครทันที
5. VFX Particle Systems (แสงสีเอฟเฟกต์อลังการ): ใช้ Sprite Sheet กับ Particle Engine สำหรับการใช้สกิลแบบเกมแนคลาสสิค
6. Rebirth (จุติ): เมื่อถึง Lv.100 ทอนความก้าวหน้าแลกเศษวิญญาณ
7. Pet System (ระบบสัตว์เลี้ยง): บัฟช่วยต่อสู้
8. Offline Progress: ฝากระบบฟาร์มทิ้งไว้ขณะปิดเว็บ