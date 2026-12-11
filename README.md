# ASSURICH NEW: Landing Page (Rev3)
<sub>AVISION · Rev3</sub>

## ไฟล์ในโฟลเดอร์
| ไฟล์ | ใช้ทำอะไร |
|---|---|
| index.html | ตัวเว็บทั้งหน้า (HTML + CSS + JS อยู่ในไฟล์เดียว); แชต AI ใช้ได้เมื่ออัปโหลดไปยังโฮสต์พร้อม API |
| api/chat.php | API ฝั่งเซิร์ฟเวอร์สำหรับค้นแคตตาล็อกและส่งข้อความไป Claude โดยไม่เปิดเผย API key |
| api/sync-drive.php | งานซิงก์ไฟล์แคตตาล็อกจาก Google Drive (เรียกผ่าน PHP CLI/cron เท่านั้น) |
| marketplace.html | หน้ารวมสินค้า พร้อมค้นหา กรอง เปรียบเทียบ และส่งคำขอราคา |
| assets/css/marketplace.css, js/marketplace.js | สไตล์และฟังก์ชันของหน้า Marketplace |
| data/products.json | ข้อมูลสินค้าและคุณสมบัติของ Marketplace |
| brands.csv | รายชื่อแบรนด์และลิงก์ทั้งหมด (TODO = ยังไม่มีลิงก์); `sole_agent`: `yes` (sole agent) = ปุ่ม Official brand site, `oem` (แบรนด์ OEM ของเรา) = ปุ่ม Official OEM site, `no` = ไม่ลิงก์ออก |
| data/models-template.csv, scripts/import-models.js | ตารางรุ่นสินค้า และสคริปต์นำเข้า `data/products.json` |
| README.md | ไฟล์นี้ |

## โครงสร้างหน้า
- ส่วนบนสุด: การ์ด 3D หมุน 6 ใบ (About · Robot A1 · ERW · On-Site · Valves · Robocare)
  - สีประจำหมวด, แสงเรือง, ประกายไฟ, เงาสะท้อน, การ์ดเอียงตามเมาส์, หมุนเองทุก 5 วินาที, แถบตัววิ่ง
- ปุ่มลอยด้านซ้าย: WhatsApp +65 9818 3419
- แถบลอยด้านขวา: แชต AI ที่เชื่อม Claude พร้อมช่องทางติดต่อทีมงาน
- คลิกการ์ดแล้วแสดงรายละเอียดด้านล่าง
  1. About: ซ้ายข้อมูลบริษัท ขวารูป
  2. Robot A1: รูปใหญ่ + รายละเอียด + 2 กล่อง (Cobot 5 แบรนด์ / Lifting 4 แบรนด์)
  3. ERW: โปสเตอร์ Engine Rebuilding Center + รายชื่อ 5 แบรนด์
  4. On-Site: รูป + รายละเอียด + 2 กล่อง (Insitools / Uromac)
  5. Valves: โปสเตอร์วาล์วอุตสาหกรรม + ปุ่มติดต่อสั่งซื้อ
  6. Robocare: Healthcare robotics poster

## จุดแก้ไขใน index.html
| ต้องการแก้ | ค้นหาคำนี้ในไฟล์ |
|---|---|
| รูปบนการ์ด / รูปประกอบ | `const ART` (รวมภาพจริงและภาพวาด SVG) |
| ชื่อการ์ด / สี / คำบรรยาย | `const SLIDES` |
| ลิงก์แบรนด์ | `ROBOT_COBOT`, `ROBOT_LIFT`, `ERW` และ `insitools.com` |
| เนื้อหาแต่ละหน้า | `const PANES` |
| ข้อความแถบตัววิ่ง | `const words` |
| เบอร์โทร / อีเมล Support | `support-panel` |
| ขนาดการ์ด | `.slide{` → `width:clamp(...)` |

## ตั้งค่า AI Support และแคตตาล็อกจาก Google Drive

หน้าแชตค้นข้อความที่เกี่ยวข้องจากไฟล์แคตตาล็อกที่ซิงก์ไว้ แล้วส่งเฉพาะส่วนที่ตรงกับคำถามให้ Claude:

- Google Docs, Google Sheets, Google Slides, TXT/CSV/Markdown และไฟล์ Office แบบ DOCX/XLSX/PPTX จะดึงข้อความมาทำดัชนี
- PDF และภาพ JPEG/PNG/GIF/WebP จะค้นด้วย Google Drive full-text search แล้วส่งเฉพาะไฟล์ที่ตรงกับคำถามให้ Claude
- ไฟล์แต่ละไฟล์มีขนาดสูงสุด 12 MB ตอนซิงก์ และไฟล์แนบ PDF/ภาพสูงสุด 5 MB ต่อไฟล์ตอนตอบ
- ไฟล์ Office ต้องมี PHP extensions `ZipArchive` และ `DOM`; Google Sheets ต้องเปิด Drive API และ Sheets API ใน Google Cloud

### ติดตั้งบนโฮสต์

1. ใช้เว็บโฮสต์ที่รองรับ PHP 8+, cURL, OpenSSL และออก HTTPS ขาออกได้ อัปโหลด `index.html` และโฟลเดอร์ `api` ไปยัง web root
2. ใน Google Cloud สร้าง service account, เปิด Google Drive API และ Google Sheets API แล้วสร้างไฟล์ JSON key เก็บนอก web root
3. แชร์เฉพาะสองโฟลเดอร์แคตตาล็อกให้ service account email ด้วยสิทธิ์ Viewer; ไม่ต้องเปิดสิทธิ์ทั้ง Drive และไม่ต้องแชร์ credentials ในแชต
4. สร้างโฟลเดอร์ private ที่อยู่นอก web root เช่น `/home/USER/private` แล้วตั้ง permission ให้เฉพาะบัญชีโฮสต์อ่านได้ ใส่ไฟล์ service-account JSON ในโฟลเดอร์นี้
5. สร้าง `/home/USER/private/assurich-ai-config.php` (ตำแหน่งเริ่มต้นที่ `api/config.php` ใช้เมื่อเว็บอยู่ใน `public_html`) โดยแทน placeholder ด้วย Claude API key จริง:

```php
<?php
return array(
    'anthropic_api_key' => 'ใส่ Claude API key ที่นี่',
    'google_service_account' => json_decode(
        file_get_contents(__DIR__ . '/google-drive-service-account.json'),
        true
    ),
    'data_dir' => __DIR__ . '/assurich-ai-data',
    'drive_folder_ids' => array(
        '1Gs47EZgc3LRr6kfwJsldJdI4WgWtV0O2',
        '10ehmw57yzizzS7UfyH_N079vYrzKf4Kw'
    )
);
```

รักษาไฟล์ config และ service-account JSON ไว้นอก web root ห้ามอัปโหลดเข้าโฟลเดอร์เว็บหรือ commit ลง Git ค่าโมเดลตั้งได้ด้วย `ANTHROPIC_MODEL`; ค่าเริ่มต้นคือ `claude-haiku-5-5`

### ซิงก์ตามรอบ

ซิงก์ครั้งแรกจาก SSH/Terminal ด้วย `php /home/USER/public_html/api/sync-drive.php` งานนี้รับเฉพาะ PHP CLI ไม่เปิดเป็น URL จากนั้นเพิ่ม Cron Job ใน cPanel ให้เรียกคำสั่งเดียวกันทุก 6 ชั่วโมง ตรวจผล `file_count`, `warning_count` และ `warnings` จาก output/log; ถ้าโฮสต์ไม่มี Cron Job ต้องซิงก์ด้วยตนเองหรือเลือกแพ็กเกจที่มี cron

Google Drive API ใช้ service account แบบอ่านอย่างเดียว ส่วน Claude API คิดค่าใช้จ่ายตามการใช้งาน แยกจากแพ็กเกจ Claude สำหรับแชต การใช้ AI จะเริ่มได้หลังตั้ง private config, แชร์โฟลเดอร์ให้ service account และซิงก์สำเร็จแล้วเท่านั้น

## Marketplace

เปิด `marketplace.html` ผ่าน Live Server หรือเว็บเซิร์ฟเวอร์เพื่อให้หน้าโหลด `data/products.json` ได้ (การเปิดผ่าน `file://` อาจถูกเบราว์เซอร์บล็อก) หน้า Marketplace มีช่องค้นหา ตัวกรองหมวด/แบรนด์/ผู้ขาย รายละเอียดสินค้า ตารางเปรียบเทียบ และปุ่มขอราคาผ่าน WhatsApp

### เพิ่มสินค้า

เพิ่มออบเจ็กต์ใหม่ใน array ของ `data/products.json` โดยกำหนด `id` ที่ไม่ซ้ำ, `name`, `brand`, `group`, `category`, `seller` (`official` หรือ `partner`) และ `rank` ส่วน `description`, `image`, `logo`, `tags`, `specs`, `promo` และ `url` เป็นข้อมูลเสริมได้ รูปสินค้าใช้ path ภายในเว็บ เช่น `images/products/example.webp`; ถ้ายังไม่มีรูป ให้เว้น `image` ว่างและกำหนด `logo` เป็นชื่อไฟล์ใน `images/brands/` โดยไม่ใส่นามสกุล หรือเว้นทั้งสองค่าเพื่อแสดง placeholder หมวดหมู่และโปรโมชันแก้ได้ที่ `CATEGORIES` และ `PROMOS` ตอนต้นไฟล์ `js/marketplace.js`

### นำเข้าหลายรุ่นจาก CSV

เพิ่มแถวใน `data/models-template.csv` แล้วรัน `node scripts/import-models.js` รุ่นที่มีอยู่แล้ว (brand + model ซ้ำ) จะถูกข้าม ดังนั้นแก้รุ่นที่นำเข้าแล้วให้แก้ใน `data/products.json` โดยตรง

- `regions`: รหัสประเทศคั่นด้วย `|` (SG, MY, TH, ID, VN, PH) เว้นว่าง = ขายทุกประเทศ; ใน JSON ใช้ `"regions": ["MY"]` จะขึ้นป้าย Malaysia only
- `ars`: เปอร์เซ็นต์ค่าแนะนำ เว้นว่าง = ค่าเริ่มต้น

คำพ้องในการค้นหาแก้ที่ `SYNONYMS` ใน `js/marketplace.js` เมื่อย้ายโดเมน ให้แก้ canonical และ og:url / og:image ใน `marketplace.html`

## งานที่ยังค้าง
- [ ] รูปสินค้าจริงแทนภาพวาด (6 หมวด)
- [ ] ลิงก์แบรนด์ที่ยังเป็น TODO ใน `brands.csv`
- [ ] ยืนยันแบรนด์ LANXIX (ไม่มีบน assurich.com)
- [ ] เนื้อหาหน้า Valves (ร้านค้า) และ Robocare

## ประวัติเวอร์ชัน
- Rev0: โครงหน้าแรก
- Rev1: เพิ่มเอฟเฟกต์ส่วนการ์ด (แสง ประกายไฟ ตัวอักษรยักษ์ หมุนอัตโนมัติ)
- Rev2: ขยายการ์ด
- Rev3: ลดขนาดการ์ดให้พอดีจอเต็ม (ปัจจุบัน)
