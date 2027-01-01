# Oyatillo Sa’dullayev · portfolio

[O‘zbekcha](https://oyatillosadullayev55-u.github.io/) · [English](https://oyatillosadullayev55-u.github.io/en.html) · [Русский](https://oyatillosadullayev55-u.github.io/ru.html) · [CV (EN)](assets/Oyatillo-CV.pdf)

Flutter, backend va Telegram loyihalari. Sayt GitHub Pages uchun tayyor statik HTML, CSS va JavaScript fayllaridan iborat. Asosiy tarkib, aloqa va CV JavaScript ishlamasa ham ochiladi.

## Tanlangan loyihalar

| Loyiha | Vazifasi |
| --- | --- |
| [OsonGo](https://github.com/oyatillosadullayev55-u/FoodGO) | Yetkazib berish va buyurtmalar |
| [AI Sales Agent](https://github.com/oyatillosadullayev55-u/ai-sales-agent) | Telegram va veb-chat orqali savdo |
| [Valyuta Kursi](https://github.com/oyatillosadullayev55-u/valyuta-kursi-app) | Konvertor va oflayn kurslar |
| [EduCenter](https://github.com/oyatillosadullayev55-u/EduCenter) | Guruhlar, davomat va oylik to‘lovlar |
| [Meva Market](https://github.com/oyatillosadullayev55-u/Meva-market) | Uch tilli do‘kon va savat |
| [AI National Certificate](https://github.com/oyatillosadullayev55-u/ai-national-certificate) | Imtihonga tayyorgarlik |
| [Flutter Quiz](https://github.com/oyatillosadullayev55-u/Flutter-quiz) | 38 mavzu va 535 savol |
| [Ob-havo](https://github.com/oyatillosadullayev55-u/ob-havo) | Shaharlar bo‘yicha ob-havo prognozi |
| [Musiqa](https://github.com/oyatillosadullayev55-u/Musiqa-pleyer-ilovasi) | Android uchun oflayn audio pleyer |

## Saytdan foydalanish

- **Qidiruv** uchun `Ctrl+K` yoki `⌘K` bosing. `Enter` birinchi natijani ochadi, `Esc` oynani yopadi.
- **Loyiha filtrlari** orqali mobil, backend yoki veb ishlarni ajrating. Barcha kartalarni qaytarish uchun “Barchasi”ni tanlang.
- **Tilni almashtirganda** joriy bo‘lim havolasi saqlanadi. Yorug‘ yoki tungi rejim tanlovi brauzer xotirasida qoladi.
- **OsonGo galereyasi** uchta haqiqiy ilova ekranini ko‘rsatadi. Chapga yoki o‘ngga suring, strelka tugmalarini bosing yoki galereya tugmasiga fokus berib, klaviaturadan ← va → ishlating.
- **Interaktiv kartalar** ustiga kursorni olib boring yoki Tab bilan tanlang. Valyuta grafigi chiziladi, AI Sales Agent xabarlari ketma-ket chiqadi va musiqa pleyeri plastinkasi aylanadi.
- **Pastga aylantirganda** kartalar 0,9 soniyada 96 piksel yuqoriga ko‘tarilib, asl o‘lchamiga qaytadi. Birga ko‘ringan kartalar 135 millisoniya oraliq bilan chiqadi. Yuqoriga qaytib, yana pastga tushganda effekt takrorlanadi.
- **Animatsiya** uchun yuqoridagi pauza yoki ijro tugmasidan foydalaning. Qurilmada harakatni kamaytirish yoqilgan bo‘lsa, ▶ tugmasi faqat joriy sahifada aylantirish effektini yoqadi.

## Tahrirlash

Bosh sahifa va aloqa bo‘limidagi to‘lqin assets/current.svg faylida. Galereya bir vaqtda bitta haqiqiy ilova ekranini ko‘rsatadi. Uning yonidagi kichik xarita bezak uchun chizilgan.

- [Sahifa shabloni](tools/page.html) ichida tarjimalar UZ, EN va RU tartibida vertikal chiziq bilan ajratilgan.
- [Generator](tools/render.py) ichida loyihalar, teglar, xizmat narxlari va kartalar bor. Yangi loyiha uchun PROJECTS va VISUALS ni birga yangilang.
- Dizayn [portfolio.css](portfolio.css) va interaktiv funksiyalar [portfolio.js](portfolio.js) ichida. Maxfiylik sahifasi eski styles.css va script.js dan foydalanadi.
- Portret mavjud assets/oyatillo.webp faylidan olingan. [OsonGo surati](https://github.com/oyatillosadullayev55-u/FoodGO/blob/109f3d56173210f40e166bf9c58d24c87e500a32/docs/screenshots/customer_home.png) va [restoranlar hamda do‘konlar ekranlari](https://github.com/oyatillosadullayev55-u/FoodGO/tree/109f3d56173210f40e166bf9c58d24c87e500a32/docs/screenshots) haqiqiy ilovadan. Boshqa kartalar illyustratsiya. CV matnining manbasi tools/cv.html, tarqatiladigan fayl assets/Oyatillo-CV.pdf.

## Mahalliy ishga tushirish

Python 3.10 yoki yangiroq versiya kerak. Sahifalarni yaratish uchun Python standart kutubxonasi yetarli.

```sh
git clone https://github.com/oyatillosadullayev55-u/oyatillosadullayev55-u.github.io.git
cd oyatillosadullayev55-u.github.io
python3 tools/render.py
python3 -m http.server 8000
```

[Mahalliy sahifa](http://localhost:8000) orqali tekshiring. Generatsiyadan so‘ng index.html, en.html, ru.html va sitemap.xml fayllarini ham commitga kiriting.

## Yangilanishni chiqarish

1. Matnni shablonda yoki generatorda tahrirlang. Tayyor HTML fayllariga bevosita kiritilgan o‘zgarishlar keyingi generatsiyada yo‘qoladi.
2. `python3 tools/render.py` buyrug‘ini bajaring. CV o‘zgargan bo‘lsa, [CV manbasi](tools/cv.html) va [PDF](assets/Oyatillo-CV.pdf) faylini alohida yangilang. Generator PDF yaratmaydi.
3. O‘zgarishlarni GitHub’ga yuboring va [Portfolio checks](https://github.com/oyatillosadullayev55-u/oyatillosadullayev55-u.github.io/actions/workflows/portfolio.yml) natijasini ko‘ring.
4. `main` yangilangach, uch tilning havolalarini, CV yuklanishini va [maxfiylik sahifasini](https://oyatillosadullayev55-u.github.io/privacy.html) tekshiring.

## Sinovlar

GitHub Actions HTML mosligini, JavaScript sintaksisini va Chrome brauzerida 3 tilni 6 ekran kengligida (320, 390, 768, 820, 1024 va 1440 piksel) tekshiradi. Skrinshotlar 7 kun davomida portfolio-previews arxivida turadi. Mahalliy Chrome o‘rnatilgan bo‘lsa, virtual muhit ichida quyidagilarni bajaring.

```sh
python -m pip install playwright==1.55.0
python tools/check.py
```

## GitHub va APK havolalari

GitHub API javob bermasa, asosiy kartalar va statik havolalar qoladi. Mobil loyiha uchun yuklash havolasi so‘nggi ochiq GitHub Release ichida debug bo‘lmagan, bo‘sh bo‘lmagan APK topilsa chiqadi. Testdagi APK javobi sun’iy. Haqiqiy APK yoki GitHub tokeni bu repozitoriyda saqlanmaydi.
