# Oyatillo Sa'dullayev — Portfolio

Flutter Engineer portfolio sayti. GitHub Pages'da ishlaydi:
**https://oyatillosadullayev55-u.github.io/**

Sayt sof HTML, CSS va JavaScript'da yozilgan — build qadami yo'q. Fayllarni repoga push qilsangiz, GitHub Pages 1–2 daqiqada yangilaydi.

---

## Bo'limlar

| # | Bo'lim | Nima bor |
|---|--------|----------|
| — | **Bosh qism (hero)** | Rasm, almashib yoziladigan sarlavha, kod kartasi, "60 fps" belgisi, osilgan chiroq |
| — | **Manifest** | Skroll bilan so'zma-so'z yonadigan katta matn va hisoblagichlar |
| 01 | **Flagship loyiha** | AI National Certificate: muammo / yechim / rol va arxitektura sxemasi |
| 02 | **Tanlangan ishlar** | 6 ta loyiha kartasi (Mobil / Web / Backend filtri), jonli demo havolalari va "Yana loyihalar" ro'yxati |
| 03 | **Muhandislik yondashuvi** | 5 ta tamoyil va almashtiriladigan kod tablari |
| 04 | **Ish jarayoni** | Kompyuterda pinlanib gorizontal suriladigan 4 ta bosqich kartasi |
| 05 | **Texnologiyalar** | 6 ta stek kategoriyasi |
| 06 | **GitHub faolligi** | GitHub API'dan jonli olinadigan so'nggi repolar va tillar ulushi |
| 07 | **Xizmatlar** | 4 ta xizmat, boshlang'ich narxlar, muddatlar va to'lov sharti |
| 08 | **Aloqa** | Telegram, email nusxalash, Instagram / Telegram kanal / GitHub havolalari |
| — | **Footer** | Katta "OYATILLO" yozuvi, jonli O'zbekiston vaqti |

Alohida sahifa: `privacy.html` — mobil ilovalar uchun maxfiylik siyosati.

---

## Fayllar tuzilishi

```
.
├── index.html        # Bosh sahifa (barcha bo'limlar)
├── privacy.html      # Maxfiylik siyosati
├── styles.css        # Asosiy dizayn: ranglar, layout, komponentlar, responsiv
├── script.js         # Asosiy logika: mavzu, menyu, filtr, tablar, GitHub API, Ctrl+K
├── fx.css / fx.js    # 1-qatlam animatsiyalar
├── fx2.css / fx2.js  # 2-qatlam: maxsus kursor, uchqunlar, kirish ekrani
├── fx3.css / fx3.js  # 3-qatlam: GSAP + Lenis skroll animatsiyalari
├── lamp.css / lamp.js# Osilgan chiroq (ipni tortib mavzu almashtirish)
├── assets/
│   └── oyatillo.webp # Portret rasmi
└── .nojekyll         # GitHub Pages Jekyll'ni o'chiradi
```

Har bir effekt qatlami mustaqil: biror fayl yuklanmasa ham sayt ishlayveradi.

---

## Imkoniyatlar

### Interfeys
- **Yorug' / qorong'i mavzu** — tanlov `localStorage`'da saqlanadi, birinchi kirishda tizim sozlamasiga qaraydi.
- **Osilgan chiroq** — ipni pastga torting: chiroq yonadi va sayt kunduzgi rejimga o'tadi; yana torting — tungi rejim. Yangi rang lampochkadan doira bo'lib yoyiladi.
- **Ctrl + K buyruqlar paneli** — bo'limlar, loyihalar va amallar bo'yicha tez qidiruv.
- **Jonli GitHub ma'lumotlari** — repolar soni, so'nggi repolar va tillar ulushi (30 daqiqa keshlanadi).
- **Email nusxalash** — bir bosishda, konfetti bilan.
- **SEO** — meta teglar, Open Graph, JSON-LD (Person schema).

### Animatsiyalar
- **Bosh qism:** almashib yoziladigan sarlavha, sichqonchaga tortiladigan zarrachalar tarmog'i, o'zi yoziladigan kod kartasi, aylanuvchi rang chegarali portret, sichqoncha tegsa sakraydigan harflar.
- **Kirish ekrani:** "OS" logotipi va 0→100% hisoblagich (har sessiyada bir marta).
- **Skroll (GSAP + Lenis):** silliq inersiyali skroll, hero'ning chiqib ketishi, manifest so'zlarining yonishi, pinlangan gorizontal "Ish jarayoni", arxitektura bloklarining yig'ilishi, aloqa panelining kattalashishi.
- **Sarlavhalar:** so'zma-so'z ko'tarilib chiqadi; kichik yozuvlar "harflarni aralashtirib" ochiladi; rangli so'zlarda gradient yaltiraydi.
- **Kartalar:** 3D egilish, kursor ortidan yuradigan yorug'lik, loyiha rasmlarining "parda" bilan ochilishi.
- **Mavzu almashtirish:** View Transitions API bilan doira shaklida.

### Sichqoncha
- **Maxsus kursor** — nuqta va ergashuvchi halqa; joyiga qarab yozuv chiqaradi: "Ko'rish ↗", "Salom 👋", "GitHub ↗", "</>", "API", "Torting ↓".
- **Uchqunlar izi** va bosganda **yulduzchalar portlashi**.
- **Magnit tugmalar**, bosilganda to'lqin effekti.
- **Footer harflari** sichqoncha yaqinlashganda ko'tariladi.

### Mijoz jalb qilish
- Pulslovchi suzuvchi **Telegram tugmasi**, 6 soniyadan keyin "Loyihangiz bormi? Yozing 👋" yozuvi chiqadi.
- **Yuqoriga qaytish** tugmasi — atrofidagi halqa o'qilgan qismni ko'rsatadi.

### Qulaylik va tezlik
- **Telefonda** maxsus kursor, uchqunlar, 3D egilish va silliq skroll o'chadi; "Ish jarayoni" barmoq bilan suriladi.
- **`prefers-reduced-motion`** yoqilgan foydalanuvchilarda animatsiyalar o'chadi.
- Zarrachalar animatsiyasi hero ko'rinmay turganda to'xtaydi.
- GSAP yoki Lenis CDN'dan yuklanmasa, sayt oddiy skroll bilan ishlayveradi.
- Klaviatura bilan boshqarish, `aria` yorliqlar, "Asosiy qismga o'tish" havolasi.

---

## Ishlatilgan kutubxonalar

| Kutubxona | Versiya | Manba | Nima uchun |
|-----------|---------|-------|------------|
| GSAP | 3.12.5 | cdnjs | Skroll animatsiyalari |
| ScrollTrigger | 3.12.5 | cdnjs | Skrollga bog'langan animatsiyalar, pinlash |
| Lenis | 1.1.13 | unpkg | Silliq skroll |
| Geist, Geist Mono, Instrument Serif | — | Google Fonts | Shriftlar |

Qolgan hamma narsa — o'zimizning vanilla JavaScript.

---

## Kompyuterda ishga tushirish

Python o'rnatilgan bo'lsa, repo papkasida:

```powershell
python -m http.server 5173
```

Keyin brauzerda oching: http://localhost:5173

> `index.html`'ni to'g'ridan-to'g'ri ikki marta bosib ochish ham ishlaydi, lekin GitHub API va ba'zi brauzer imkoniyatlari server orqali yaxshiroq ishlaydi.

## Saytga yuklash (deploy)

```powershell
git add .
git commit -m "O'zgarish tavsifi"
git push origin main
```

GitHub Pages `main` branch'dan avtomatik yangilanadi (1–2 daqiqa). Eski versiya ko'rinsa, brauzerda **Ctrl + F5** bosing.

---

## Tez-tez o'zgartiriladigan joylar

| Nimani | Qayerda |
|--------|---------|
| Rasm | `assets/oyatillo.webp` faylini almashtiring |
| Sarlavhadagi almashinadigan so'zlar | `index.html` → `id="rotator"` → `data-words="...|...|..."` |
| Loyihalar | `index.html` → `id="workGrid"` ichidagi `<article class="work-card">` bloklari |
| Manifest matni | `index.html` → `id="manifestoText"` |
| Telegram / email | `index.html` ichida `t.me/Oyatillo_4349` va `data-email` |
| GitHub foydalanuvchi nomi | `script.js` → `GH_USER` |
| Asosiy rang | `styles.css` → `:root` ichidagi `--brand` |
| Telegram yozuvi | `index.html` → `id="tgBubble"` |
| Ctrl+K buyruqlari | `script.js` → `commands` ro'yxati |

---

## O'zgarishlar tarixi

| Commit | Nima qilindi |
|--------|--------------|
| `bbc3e1d` | To'liq qayta dizayn: rasm, flagship loyiha, jonli GitHub, mavzular, Ctrl+K |
| `6e165bf` | Animatsiyalar: zarrachalar, almashib yoziladigan sarlavha, kartalar effekti, Telegram tugmasi |
| `cf632a0` | Maxsus kursor, uchqunlar izi, kirish ekrani, harflar sakrashi |
| `a67ba6f` | GSAP + Lenis: silliq skroll, manifest, gorizontal jarayon, katta footer, doira mavzu almashishi |
| `b648263` | Osilgan chiroq: ipni tortib kunduzgi/tungi rejimni almashtirish |

---

## Aloqa

- Telegram: [@Oyatillo_4349](https://t.me/Oyatillo_4349)
- GitHub: [oyatillosadullayev55-u](https://github.com/oyatillosadullayev55-u)
