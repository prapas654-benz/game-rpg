# Maple Idle RPG

เกมแนว Idle RPG ที่พัฒนาด้วย HTML5 Canvas และ JavaScript (ES6+) โดยเน้นความเรียบง่ายแต่แฝงไปด้วยระบบการเล่นที่ลึกซึ้ง เช่น ระบบอาชีพ, ระบบสกิล, และระบบไอเทมสวมใส่

## 🚀 วิธีการ Setup และ Run Project

เนื่องจากโปรเจกต์นี้เป็น **Static Web Application** ที่ใช้ **JavaScript Modules (`import/export`)** จึงจำเป็นต้องรันผ่าน Web Server เพื่อให้เบราว์เซอร์ทำงานได้อย่างถูกต้อง (ไม่สามารถเปิดไฟล์ `index.html` ตรงๆ ได้)

### 1. การติดตั้ง (Setup)
โปรเจกต์นี้ไม่จำเป็นต้องติดตั้ง dependencies ใดๆ (Zero Dependencies) เพียงแค่ทำการ Clone หรือดาวน์โหลดไฟล์ทั้งหมดมาไว้ในเครื่อง

```bash
git clone <repository-url>
cd "Game Idle RPG"
```

### 2. วิธีการรันโปรเจกต์ (Run)
คุณสามารถรันโปรเจกต์ได้หลายวิธี โดยใช้ Web Server ขนาดเล็ก ดังนี้:

#### วิธีที่ 1: ใช้ VS Code Live Server (แนะนำ)
1. เปิดโปรเจกต์ด้วย **Visual Studio Code**
2. ติดตั้ง Extension ชื่อ **"Live Server"**
3. คลิกขวาที่ไฟล์ `index.html` แล้วเลือก **"Open with Live Server"**

#### วิธีที่ 2: ใช้ Python (ถ้ามีติดตั้งในเครื่อง)
เปิด Terminal ในโฟลเดอร์โปรเจกต์แล้วรันคำสั่ง:
```bash
python3 -m http.server 8000
```
จากนั้นเข้าเว็บที่: `http://localhost:8000`

#### วิธีที่ 3: ใช้ Node.js (npx)
ถ้าคุณมี Node.js ติดตั้งอยู่ สามารถรันคำสั่ง:
```bash
npx serve .
```
จากนั้นเข้าเว็บที่: `http://localhost:3000` (หรือตามที่ terminal แจ้ง)

---

## 📂 โครงสร้างโปรเจกต์ (Project Structure)

- `index.html`: ไฟล์หลักที่เป็นจุดเริ่มต้นของเกม และโครงสร้าง UI ทั้งหมด
- `js/`: โฟลเดอร์เก็บ Logic เกมทั้งหมด
  - `app.js`: จุดเริ่มต้นการทำงาน (Entry Point)
  - `core/`: แกนกลางของเกม (Game Loop, Asset Loader)
  - `systems/`: ระบบต่างๆ (Combat, Logic Guard)
  - `ui/`: จัดการหน้าจอและเหตุการณ์ต่างๆ ของ UI
  - `config/`: ตั้งค่าสเตตัสและข้อมูลพื้นฐานของเกม
- `css/`: สไตล์การตกแต่ง UI (ใช้ร่วมกับ Tailwind CSS)
- `assets/`: รูปภาพ, เอฟเฟกต์ และเสียงประกอบ

## 🛠 เทคโนโลยีที่ใช้
- **HTML5 Canvas**: สำหรับเรนเดอร์ภาพกราฟิกและอนิเมชั่นในเกม
- **Vanilla JavaScript (ES6+)**: ใช้ Modules สำหรับจัดการโค้ดให้เป็นระเบียบ
- **Tailwind CSS**: ใช้สำหรับจัดการ Layout และสไตล์ของ UI (ผ่าน CDN)
- **LocalStorage**: สำหรับบันทึกข้อมูลการเล่น (Save Game) อัตโนมัติ

---
*ขอให้สนุกกับการผจญภัยในโลกของ Maple Idle RPG!*
