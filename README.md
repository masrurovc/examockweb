# ExaMock — examock.uz

Maktablarda DTM va milliy sertifikat formatidagi mock imtihonlarni tashkil etuvchi ExaMock xizmatining rasmiy sayti va boshqaruv paneli.

- Ommaviy sayt: bosh sahifa, DTM mock test, Milliy sertifikat mock imtihoni, Turnir, Yangiliklar, Aloqa, Maxfiylik siyosati, 404.
- Boshqaruv paneli: `/boshqaruv` (login va parol bilan, faqat egasi uchun, qidiruv tizimlaridan yopiq).
- Sayt tili: o'zbek (lotin). Matnlar bazada saqlanadi va panel orqali tahrirlanadi.

## Texnologiyalar

- Next.js 16 (App Router), React 19
- SQLite (`better-sqlite3`) — `data/examock.db`
- Fayl yuklash: `sharp` (rasmlarni WebP ga aylantiradi), video fayllar `data/uploads` da
- Excel eksport: `exceljs`
- Email: Resend API yoki SMTP (`nodemailer`)
- Telegram: Bot API (token va chat ID panelda)

## Ishga tushirish

Talab: Node.js 20.9+ (22 LTS tavsiya etiladi).

```bash
npm install
npm run build
npm start
```

Server `http://0.0.0.0:3001` da ishga tushadi. Ishlab chiqish uchun: `npm run dev`.

Birinchi ishga tushirishda `data/examock.db` va `data/uploads` avtomatik yaratiladi. `data/` papkasini zaxiralash tavsiya etiladi — barcha arizalar, sozlamalar, yangiliklar va yuklangan fayllar shu yerda.

## Panel va birinchi kirish

- Panel: `https://examock.uz/boshqaruv`
- Saytda panelga olib boruvchi havola yoki matn yo'q. `robots.txt` panelni yopadi, panel sahifalarida `noindex` va `X-Robots-Tag` sarlavhalari bor.

**Birinchi kirish:** bazada administrator bo'lmasa, `/boshqaruv` avtomatik `/boshqaruv/kirish` ga yo'naltiradi va "Birinchi kirish" sahifasini ko'rsatadi. U yerda login (standart `admin`) va kamida 10 belgidan iborat parolni o'rnatasiz. Parol kodda saqlanmaydi — bazada faqat uning xeshi saqlanadi. Bu sahifa administrator yaratilgach boshqa ishlamaydi.

**Muhit orqali bootstrap (ixtiyoriy):** birinchi ishga tushirishdan oldin `.env` fayliga `ADMIN_USERNAME` va `ADMIN_PASSWORD` yozsangiz, administrator avtomatik yaratiladi. Keyin bu qatorlarni `.env` dan olib tashlang.

Xavfsizlik: 5 marta noto'g'ri urinishdan keyin kirish 15 daqiqaga bloklanadi; parolni `Xavfsizlik` bo'limida almashtirish mumkin (boshqa sessiyalar yopiladi); ariza formasi honeypot maydoni va IP bo'yicha cheklov bilan himoyalangan; yuklangan fayl turi va hajmi tekshiriladi (video — 500 MB gacha, MP4/WebM/MOV).

## Muhit o'zgaruvchilari

Barcha nomlar `.env.example` faylida keltirilgan.

| O'zgaruvchi | Maqsad |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Saytning rasmiy manzili, odatda `https://examock.uz` |
| `ADMIN_USERNAME`, `ADMIN_PASSWORD` | Ixtiyoriy: birinchi administratorni yaratish uchun |
| `RESEND_API_KEY`, `MAIL_FROM` | Email bildirishnomalari uchun Resend |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | Email uchun SMTP (Resend bo'lmasa) |

Email manzili qabul qiluvchi sifatida `Aloqa` bo'limidagi email ishlatiladi (`masrurovc@gmail.com`). Email yoki Telegram sozlanmagan bo'lsa, ariza baribir panelga tushadi, panelda bildirishnoma holati "Sozlanmagan" bo'lib ko'rinadi.

**Telegram:** `Sozlamalar → Telegram bot` bo'limida BotFather bergan token va chat ID ni kiriting, "Sinov xabari" bilan tekshiring. Token va chat ID bazada saqlanadi.

## Domenni ulash (examock.uz)

`app.examock.uz` boshqa tizimga tegishli — unga DNS yozuvlarini o'zgartirmang va saytda unga havola qo'ymang.

1. **DNS (domen provayderi panelida):**
   - `A` yozuv: `@` → serveringizning IPv4 manzili
   - `A` yozuv: `www` → xuddi shu IPv4 (yoki `CNAME` `www` → `examock.uz`)
   - TTL 300. `A`/`AAAA` yozuvlarni `app` subdomeniga tegmasdan qoldiring.
   - DNS tarqalishini tekshiring: `dig +short examock.uz` server IP sini qaytarishi kerak.
2. **Serverga joylashish:** Node.js 20.9+ o'rnatilgan bo'lsin. Loyihani serverga ko'chirib:
   ```bash
   npm ci
   npm run build
   ```
   `.env` faylini `.env.example` asosida to'ldiring (`NEXT_PUBLIC_SITE_URL=https://examock.uz`). `data/` papkasi yozish uchun ochiq bo'lsin. Serverni doimiy ishlatish uchun `pm2` yoki `systemd` dan foydalaning, masalan:
   ```bash
   pm2 start npm --name examock -- start
   pm2 save
   pm2 startup
   ```
3. **Nginx reverse proxy (80 → 3001):**
   ```nginx
   server {
     listen 80;
     server_name examock.uz www.examock.uz;
     client_max_body_size 520m;

     location / {
       proxy_pass http://127.0.0.1:3001;
       proxy_http_version 1.1;
       proxy_set_header Host $host;
       proxy_set_header X-Real-IP $remote_addr;
       proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
       proxy_set_header X-Forwarded-Proto $scheme;
       proxy_set_header X-Forwarded-Host $host;
       proxy_request_buffering off;
       proxy_read_timeout 600s;
     }
   }
   ```
   `client_max_body_size` va `proxy_request_buffering off` 500 MB gacha video yuklash uchun kerak.
4. **HTTPS (Let's Encrypt):**
   ```bash
   certbot --nginx -d examock.uz -d www.examock.uz
   ```
   Sertifikat avtomatik yangilanadi. HTTPS ishlagach, panel cookie'lari `Secure` bo'ladi.
5. **Tekshirish:** `https://examock.uz`, `https://examock.uz/boshqaruv`, `https://examock.uz/sitemap.xml`, `https://examock.uz/robots.txt` ochilishini tekshiring; panelda test video yuklab, saytda almashganini ko'ring; ariza yuborib, panelda paydo bo'lganini tekshiring. `data/examock.db` va `data/uploads` ni muntazam zaxiralang.

## Sayt tuzilishi

- `app/(site)/` — ommaviy sahifalar va ularning layouti (header, footer, mobil "Qo'ng'iroq / Ariza" paneli)
- `app/boshqaruv/` — panel sahifalari; `(panel)` guruhida himoyalangan layout
- `app/api/` — arizalar, media, admin API'lari
- `components/` — ommaviy komponentlar, `components/admin/` — panel komponentlari
- `lib/` — baza (`db.js`), standart matnlar (`defaults.js`), autentifikatsiya (`auth.js`), SEO (`seo.js`), sxemalar (`schema.js`), bildirishnomalar (`notify.js`)
- `app/site.css`, `app/pages.css`, `app/admin.css` — uslublar
- `public/brand/` — logotip va ikonkalar; `public/demo/` — demo video va muqova; `public/og-image.jpg` — ulashish rasmi

## Kontent qoidalari

- Maktablar soni, o'quvchilar soni, foizlar, narxlar, sanalar, mukofotlar, mijozlar fikri va homiylar **o'ylab topilmaydi**: ular faqat panelga haqiqiy ma'lumot kiritilganda saytda chiqadi. Bo'sh bo'lsa, tegishli bo'limlar (fikrlar, natijalar, yangiliklar menyusi, homiylar) yashirin qoladi.
- Narx kiritilmasa: "Narx o'quvchilar soni, fanlar va formatga qarab hisoblanadi".
- Turnir sanasi kiritilmasa: "Sana tez orada e'lon qilinadi".
- Footer va savol-javobda ExaMock mustaqil xizmat ekani va sinov natijasi davlat sertifikati o'rnini bosmasligi ko'rsatilgan.
- Namunaviy ma'lumotlar ("Namuna") bosh sahifadagi javob varag'i va hisobotda aniq belgilangan.

---

## Liquid Glass dizayni, 3 til va maxsus sahifalar

Sayt yangilandi: Liquid Glass uslubi (shisha yuzalar, orol navbar), kunduzgi/tungi rejim, 3 til va konstruktor.

### Til va rejim
- Sayt 3 tilda ishlaydi: **O'zbekcha (UZ)**, **Русский (RU)**, **English (EN)**. Til navbar orqali almashtiriladi va brauzer cookie'sida (`examock_lang`) saqlanadi.
- Har bir sahifada `?` yo'q — til server tomonda cookie asosida tanlanadi; `html lang` ham o'zgaradi.
- Kunduzgi/tungi rejim navbar orqali almashtiriladi va `localStorage` (`examock_theme`) da saqlanadi. Birinchi kirishda tizim sozlamasiga qaraydi.
- Shriftlar: sarlavhalar — **Fredoka** (yumaloq "bubble" uslub), matn — **Nunito**.

### Admin panelda til bo'yicha tahrirlash
- **Sayt matnlari** (`/boshqaruv/matnlar`): yuqoridagi UZ / RU / EN tablari orqali bosh sahifa matnlari, bosqichlar va savol-javoblar har bir tilda alohida tahrirlanadi.
- **Tillar** (`/boshqaruv/tillar`): DTM, Milliy sertifikat, Turnir, Aloqa, Ariza, Yangiliklar, Maxfiylik siyosati, 404, forma va tugma yozuvlarining barchasi. Har bir til alohida saqlanadi; bo'sh maydon standart tarjimani ishlatadi.
- **Sahifalar** (`/boshqaruv/sahifalar`): yangi sahifa yarating, slug tanlang (masalan `maktablar-uchun`), 3 tilda nom bering va konstruktorda bloklarni qo'shing: katta sarlavha (hero), sarlavha, matn, rasm, kartochkalar, bosqichlar, galereya, iqtibos, savol-javob, chaqiruv, tugma, video, ariza formasi, bo'sh joy. Har bir blok uchun kenglik, shisha foni, tekislash va atrof bo'sh joy tanlanadi; bloklarni yuqoriga/pastga surish, nusxalash, yashirish va o'chirish mumkin.
- "Menyuda ko'rinsin" yoqilsa, sahifa navbar va footerda alohida tugma bo'lib chiqadi. Slug band yoki taqiqlangan bo'lsa (masalan `turnir`, `boshqaruv`), panel xato beradi.
- Har bir maxsus sahifa uchun 3 tilda SEO sarlavha va tavsif kiritiladi; sahifa `sitemap.xml` ga ham qo'shiladi.

### Marshrutlar
- `/ariza` — alohida ariza sahifasi (navbar va mobil paneldagi "Ariza qoldirish" tugmasi shu yerga boradi).
- `/<slug>` — konstruktorda yaratilgan maxsus sahifalar. Qoralama holatida saytda ko'rinmaydi (404).

### Muhim eslatmalar
- Turnir sarlavhasi/tavsifi va yangiliklar matni admin panelda bitta tilda kiritiladi; RU/EN uchun turnirning standart tarjimasi ishlatiladi.
- Sayt ichidagi `Reveal` animatsiyalari `prefers-reduced-motion` ni hisobga oladi.

---

## Yangiliklar, turnir va SEO — 3 tilda

### Yangiliklar 3 tilda
- Admin → «Yangiliklar» → maqolani tahrirlashda yuqorida **UZ / RU / EN** tablari bor. Har bir tilda sarlavha, qisqa tavsif, maqola matni va SEO sarlavha/tavsif kiritiladi.
- Sahifa manzili (slug), muqova rasmi va chop etish holati barcha tillar uchun bitta.
- Biror til to'liq bo'sh qoldirilsa, saytda o'zbekcha matn ko'rinadi. Agar bir tilda biror maydon to'ldirilsa, o'sha til uchun sarlavha va maqola matni to'liq bo'lishi kerak (server ham tekshiradi).

### Turnir 3 tilda
- Admin → «Turnir» bo'limida **UZ / RU / EN** tablari bor: turnir nomi, shior, joy, tavsif va homiylik matni har bir tilda kiritiladi.
- Sana, ariza muddati, holat va homiylar barcha tillar uchun umumiydir.
- Bo'sh maydon uchun standart ruscha yoki inglizcha tarjima ishlatiladi.

### Sahifalar SEOsi 3 tilda
- Admin → «Sozlamalar» → «SEO va ulashish rasmi» bo'limida **UZ / RU / EN** tablari bor. Har bir sahifa (Bosh sahifa, DTM, Milliy sertifikat, Turnir, Yangiliklar, Aloqa, Ariza, Maxfiylik siyosati) uchun sarlavha va tavsif 3 tilda alohida tahrirlanadi.
- Ulashish rasmi (Open Graph) barcha tillar uchun bitta. `og:locale` sahifa tiliga mos o'zgaradi (`uz_UZ`, `ru_RU`, `en_US`).
- RU/EN uchun standart tarjimalar `lib/seo-i18n.js` faylida; ularni admin panelda o'zgartirish mumkin.

### Bosh sahifa hero qismi
- Hero vizuali yangilandi: «ExaMock» shisha kartochkasi xizmat yo'lini ko'rsatadi (Ariza → Tayyorlov → Imtihon → Natija), yonida «Savollar kitobi» va «Natija tayyor» suzuvchi kartochkalari bor.
- Bu yozuvlar Admin → «Tillar» → «Bosh sahifa hero vizuali» guruhida 3 tilda tahrirlanadi.
- Mobil ko'rinish: navbar tugmalari sig'adigan qilib kichraytirildi, hero matni va kartochkalar bir ustunda toza joylashadi.

---

## Aloqa/ariza sahifalari, o'tishlar va Liquid Glass tezligi

- **Aloqa va ariza sahifalarida** telefon raqami ostida mas'ul shaxs ismi chiqadi: standart `Jahonbek Murodullayev`. Uni Admin → «Sozlamalar» → «Aloqa» → «Raqam ostida chiqadigan ism» maydonida o'zgartirish mumkin.
- **Aloqa sahifasi** kengaytirildi: «Murojaat mavzulari» (4 ta karta) va «Qo'ng'iroqdan oldin» tayyorlash ro'yxati qo'shildi.
- **Ariza sahifasi** kengaytirildi: «Ariza yuborilgandan keyin nima bo'ladi?» (4 qadam) va savol bo'lsa qo'ng'iroq/email/aloqa tugmalari.
- Bu yozuvlarning barchasi Admin → «Tillar» bo'limida (`aloqa.*`, `ariza.*`) 3 tilda tahrirlanadi.
- **Sahifalar orasida o'tish**: `app/(site)/template.js` har bir navigatsiyada kontentni yumshoq siljish bilan chiqaradi (0.42s, `prefers-reduced-motion` hisobga olinadi).
- **Liquid Glass va tezlik**:
  - Katta seksiyalar va kartochkalardan `backdrop-filter` olib tashlandi; ular shisha ko'rinishni yorqin qirra (`--g-highlight`), sirt yorug'ligi (`--g-gloss`) va yarim shaffof fon orqali oladi. Haqiqiy `backdrop-filter` faqat kichik muhim elementlarda qoldi: orol navbar, mobil panel, suzuvchi hero kartochkalari, menyu.
  - Fon nurlari (`ambient-orb`) endi `blur()` filtri bilan hisoblanmaydi; telefonda ularning harakati o'chadi.
  - Telefonda (≤768px) `backdrop-filter` deyarli hamma joyda o'chiriladi, orol navbar va mobil panel uchun 10px qoladi.
  - Natija: telefonda butun sahifada faqat 2 ta blur element qoladi.
