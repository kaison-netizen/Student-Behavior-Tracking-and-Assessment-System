# ระบบติดตามและประเมินพฤติกรรมนักศึกษา V3

เวอร์ชันนี้จัดโค้ดทุกไฟล์ให้อ่านง่าย แยก HTML / CSS / JavaScript / Google Apps Script

## 1. โครงสร้าง

```text
student_behavior_system_v3/
├── index.html
├── login.html
├── student.html
├── admin.html
├── README.md
├── css/
│   └── style.css
├── js/
│   ├── config.js
│   ├── api.js
│   ├── auth.js
│   ├── student.js
│   └── admin.js
└── google-apps-script/
    └── Code.gs
```

## 2. Google Sheets

สร้าง Spreadsheet แล้วคัดลอก Spreadsheet ID มาใส่ใน `Code.gs`

```javascript
const SPREADSHEET_ID = "ใส่_SPREADSHEET_ID_ของคุณ";
```

จากนั้นรันฟังก์ชัน `setup()` หนึ่งครั้ง

ระบบจะสร้างชีต:

- Students
- Admins
- BehaviorRecords
- Evaluations
- Attendance
- Counseling
- Settings
- Logs

## 3. บัญชี Admin เริ่มต้น

หลังรัน `setup()` จะสร้าง:

```text
Username: admin
Password: 123456789
Role: Admin
Status: Active
```

ระบบนี้ใช้ Password แบบเปิดข้อมูลตามที่ร้องขอ ไม่ใช้ SHA-256 และไม่ใช้ Base64

## 4. Deploy Google Apps Script

ใน Google Apps Script:

1. กด Deploy
2. New deployment
3. เลือก Web app
4. Execute as: Me
5. Who has access: Anyone
6. Deploy
7. คัดลอก Web app URL

นำ URL ไปใส่ใน:

```text
js/config.js
```

ตัวอย่าง:

```javascript
const API_URL = "https://script.google.com/macros/s/XXXXXXXX/exec";
```

## 5. เปิดเว็บไซต์

แนะนำใช้ VS Code + Live Server แล้วเปิด:

```text
index.html
```

อย่าเปิดด้วย `file://` หากต้องการเรียก API ไปยัง Google Apps Script

## หมายเหตุด้านความปลอดภัย

ระบบนี้เก็บ Password เป็นข้อความธรรมดาตามคำขอ จึงเหมาะสำหรับการทดสอบหรือระบบภายในที่ยอมรับความเสี่ยงดังกล่าว ไม่ควรใช้รูปแบบนี้กับข้อมูลสำคัญในระบบจริง


## 6. การถ่ายรูปหลักฐาน

หน้า Admin เปลี่ยนจากช่องกรอกลิงก์รูปเป็นระบบกล้องโดยตรงแล้ว:

- กด “เปิดกล้อง”
- กด “ถ่ายรูป”
- ดูตัวอย่างและเลือก “ถ่ายใหม่” ได้
- เมื่อบันทึกพฤติกรรม รูปจะถูกส่งไป Google Apps Script
- Apps Script จะสร้าง/ใช้โฟลเดอร์ `StudentBehaviorEvidence` ใน Google Drive และบันทึกรูปอัตโนมัติ
- ผู้ใช้ไม่ต้องกรอก URL รูปเอง

> หมายเหตุ: การใช้กล้องจากเว็บต้องเปิดผ่าน `localhost` (เช่น VS Code Live Server) หรือ HTTPS และต้องอนุญาตสิทธิ์กล้องในเบราว์เซอร์
