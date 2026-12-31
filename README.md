# Oyatillo Sa’dullayev · portfolio

[O‘zbekcha](https://oyatillosadullayev55-u.github.io/) · [English](https://oyatillosadullayev55-u.github.io/en.html) · [Русский](https://oyatillosadullayev55-u.github.io/ru.html) · [CV (EN)](assets/Oyatillo-CV.pdf)

Flutter, backend va Telegram loyihalari. Sayt GitHub Pages uchun tayyor statik HTML, CSS va JavaScript fayllaridan iborat. Asosiy tarkib, aloqa va CV JavaScript ishlamasa ham ochiladi. Qidiruv uchun Ctrl+K yoki ⌘K bosing.

## Tahrirlash

- [Sahifa shabloni](tools/page.html) ichida tarjimalar UZ, EN va RU tartibida vertikal chiziq bilan ajratilgan.
- [Generator](tools/render.py) ichida loyihalar, teglar, xizmat narxlari va kartalar bor. Yangi loyiha uchun PROJECTS va VISUALS ni birga yangilang.
- Dizayn [portfolio.css](portfolio.css) va interaktiv funksiyalar [portfolio.js](portfolio.js) ichida. Maxfiylik sahifasi eski styles.css va script.js dan foydalanadi.
- Portret mavjud assets/oyatillo.webp faylidan olingan. [OsonGo surati](https://github.com/oyatillosadullayev55-u/FoodGO/blob/109f3d56173210f40e166bf9c58d24c87e500a32/docs/screenshots/customer_home.png) haqiqiy ilovadan. Boshqa kartalar illyustratsiya. CV matnining manbasi tools/cv.html, tarqatiladigan fayl assets/Oyatillo-CV.pdf.

Python 3.10+ bilan loyiha ildizida ishga tushiring.

```sh
python3 tools/render.py
python3 -m http.server 8000
```

[Mahalliy sahifa](http://localhost:8000) orqali tekshiring. Generatsiyadan so‘ng index.html, en.html, ru.html va sitemap.xml fayllarini ham commitga kiriting.

## Sinovlar

GitHub Actions HTML mosligini, JavaScript sintaksisini va Chrome brauzerida 3 tilni 6 ekran kengligida tekshiradi. Skrinshotlar 7 kun davomida portfolio-previews arxivida turadi. Mahalliy Chrome o‘rnatilgan bo‘lsa, virtual muhit ichida quyidagilarni bajaring.

```sh
python -m pip install playwright==1.55.0
python tools/check.py
```

GitHub API javob bermasa, asosiy kartalar va statik havolalar qoladi. Mobil loyiha uchun yuklash havolasi so‘nggi ochiq GitHub Release ichida debug bo‘lmagan, bo‘sh bo‘lmagan APK topilsa chiqadi. Testdagi APK javobi sun’iy. Haqiqiy APK yoki GitHub tokeni bu repozitoriyda saqlanmaydi.
