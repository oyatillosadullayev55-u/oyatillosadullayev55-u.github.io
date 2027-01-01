"""Build the three static portfolio pages. Python 3.10+, standard library only."""
from pathlib import Path
from html import escape
import re

ROOT = Path(__file__).resolve().parents[1]
PAGES = {'uz': 'index.html', 'en': 'en.html', 'ru': 'ru.html'}
BASE = 'https://oyatillosadullayev55-u.github.io/'
GIT = 'https://github.com/oyatillosadullayev55-u/'
# repo, title, filter, tools, description (Uzbek | English | Russian)
PROJECTS = [
    ('FoodGO', 'OsonGo', 'mobile', 'Flutter · Riverpod · Supabase',
     'Mijoz taom tanlaydi, restoran buyurtmani oladi, kuryer yetkazadi. Uchala bosqich bitta tizimda.|Customers order food, restaurants accept orders and couriers deliver them in one connected system.|Клиент выбирает еду, ресторан принимает заказ, курьер доставляет. Всё в одной системе.'),
    ('ai-sales-agent', 'AI Sales Agent', 'backend', 'Python · FastAPI · RAG',
     'Telegram va sayt chatida katalogdan mahsulot topadi, buyurtmani oladi va zarur bo‘lsa operatorga uzatadi.|Finds products in a catalogue, takes orders and hands conversations to a human in Telegram or web chat.|Ищет товары в каталоге, принимает заказы и передаёт диалог оператору в Telegram и на сайте.'),
    ('valyuta-kursi-app', 'Valyuta Kursi', 'mobile', 'Flutter · Riverpod · REST',
     'Markaziy bank kurslari bo‘yicha konvertor. Internet uzilganda oxirgi saqlangan kurslarni ko‘rsatadi.|Converts currencies using Central Bank rates and shows the last saved rates offline.|Конвертер по курсам ЦБ Узбекистана. Без интернета показывает последние сохранённые курсы.'),
    ('EduCenter', 'EduCenter', 'mobile', 'Flutter · Provider',
     'O‘quv markazi uchun mahalliy CRM prototipi. Guruhlar, davomat va oylik to‘lovlarni kuzatadi.|A local CRM prototype for a learning centre with groups, attendance and monthly payments.|Локальный прототип CRM для учебного центра с группами, посещаемостью и ежемесячными платежами.'),
    ('Meva-market', 'Meva Market', 'mobile', 'Flutter · Dart',
     'Uch tildagi meva do‘koni. Xaridor mahsulotni saqlashi, savatga solishi va oldingi buyurtmalarini ko‘rishi mumkin.|A fruit shop in three languages with favourites, a cart and order history.|Магазин фруктов на трёх языках с избранным, корзиной и историей заказов.'),
    ('ai-national-certificate', 'AI National Certificate', 'web', 'Flutter · NestJS · React',
     'Milliy sertifikatga tayyorgarlik. Talaba ilovada test ishlaydi, o‘qituvchi veb-panelda materiallarni boshqaradi.|Exam practice in a mobile app with AI feedback and a web dashboard for managing study material.|Подготовка к экзамену с анализом ответов и веб-панелью для управления материалами.'),
    ('Flutter-quiz', 'Flutter Quiz', 'mobile', 'Flutter · Dart',
     '38 mavzu bo‘yicha 535 savol. Mavzuni to‘xtagan joydan davom ettirish mumkin.|535 questions across 38 topics. Resume a topic from the last saved answer.|535 вопросов по 38 темам. Можно продолжить с последнего сохранённого ответа.'),
    ('ob-havo', 'Ob-havo', 'mobile', 'Flutter · Open-Meteo',
     'Shaharni tanlab, ob-havo prognozini ko‘rish uchun ilova.|A city-based weather forecast app.|Приложение с прогнозом погоды по городам.'),
    ('Musiqa-pleyer-ilovasi', 'Musiqa', 'mobile', 'Flutter · Android',
     'Telefon xotirasidagi audio fayllarni internetsiz ijro etadi.|Plays local audio files offline on Android.|Воспроизводит локальные аудиофайлы на Android без интернета.'),
]
MORE = {'fodball-apk':'Football Legends', 'ilon-o-yini':'Snake Neon Ultimate', 'chat':'Chat',
        'jarvis-ai':'J.A.R.V.I.S.', 'ecommerce_app':'E-commerce', 'Steps':'Steps',
        'Qahramon-Sarguzashti':'Qahramon Sarguzashti', 'ustoz_ai_bot':'UstozAI','Kamkulator':'Kamkulator'}
VISUALS = [
    '<a class="screen" href="assets/osongo.png" aria-label="OsonGo · PNG"><img loading="lazy" width="585" height="1266" src="assets/osongo.png" alt="OsonGo"></a><img class="side-preview" src="assets/restaurants.png" alt=""><img class="side-preview" src="assets/shops.png" alt="">',
    '<div class="bubble">Salom! Olma bormi?</div><div class="bubble reply">Ha, qancha kerak?</div><div class="bubble">2 kg, iltimos.</div>',
    '<div class="chart">USD / UZS <svg viewBox="0 0 220 65" aria-hidden="true"><path d="M0 55 18 48 32 52 53 25 67 31 90 20 110 41 137 29 158 32 169 14 193 18 220 3" fill="none" stroke="currentColor" stroke-width="4"/></svg></div>',
    '<div class="panel attendance"><b>EduCenter</b><hr>IELTS · A1 <span>✓　✓　–　✓</span><br>Python <span>✓　–　✓　✓</span></div>',
    '<div class="panel fruit"><div class="orange"></div><b>Meva Market</b><br>1 kg　·　+ </div>',
    '<div class="panel cert"><b>AI National Certificate</b><hr>Mathematics <span>86%</span><progress value="86" max="100"></progress>English <span>72%</span><progress value="72" max="100"></progress></div>',
    '<div class="panel quiz"><b>Flutter Quiz</b><span>03 / 10</span><hr>State management<div>✓　Riverpod</div></div>',
    '<div class="panel weather"><b>Farg‘ona</b><span>☀</span><strong>24°</strong>12:00　 14:00　 16:00</div>',
    '<div class="panel player"><i></i><b>Musiqa</b><hr>◀　　 ❚❚　　 ▶</div>']
SERVICES = [
    ('Mobil ilova|Mobile app|Мобильное приложение','3 000 000','2–4 hafta|2–4 weeks|2–4 недели'),
    ('Veb-sayt|Website|Сайт','800 000','4–7 kun|4–7 days|4–7 дней'),
    ('Telegram bot|Telegram bot|Telegram-бот','500 000','3–5 kun|3–5 days|3–5 дней'),
    ('Tuzatish va yangilash|Fixes and updates|Доработки','200 000','1–2 kun|1–2 days|1–2 дня')]

def render(lang):
    def tr(text):
        values = text.split('|')
        assert len(values) == 3, text
        return escape(values[list(PAGES).index(lang)], quote=False)

    def url(code):
        return BASE + ('' if code == 'uz' else PAGES[code])

    assert len(PROJECTS) == len(VISUALS)
    cards = []
    for n, (repo, title, category, stack, desc) in enumerate(PROJECTS):
        apk = f' data-release="{repo}"' if category == 'mobile' else ''
        visual = VISUALS[n]
        if n == 1:
            visual = visual.replace('Salom! Olma bormi?', tr('Salom! Olma bormi?|Do you have apples?|Яблоки есть?'))
            visual = visual.replace('Ha, qancha kerak?', tr('Ha, qancha kerak?|Yes, how many?|Да, сколько нужно?'))
            visual = visual.replace('2 kg, iltimos.', tr('2 kg, iltimos.|2 kg, please.|2 кг, пожалуйста.'))
        tags = ''.join(f'<span>{escape(tag.strip())}</span>' for tag in stack.split('·'))
        cards.append(f'''<article data-category="{category}"{apk}>
          <div class="art art{n}"><div class="design" {'' if n == 0 else 'aria-hidden="true"'}>{visual}</div></div>
          <div class="body"><small>{tags}</small>
          <h3><a href="{GIT}{repo}">{title} <span>↗</span></a></h3>
          <p>{tr(desc)}</p></div></article>''')
    prices = ''.join(f'<li><b>{tr(name)}</b><span>{tr(days)}</span><strong>{price} UZS</strong></li>'
                     for name, price, days in SERVICES)
    links = ''.join(f'<a href="{GIT}{repo}">{name} ↗</a>' for repo, name in MORE.items())
    alt = ''.join(f'<link rel="alternate" hreflang="{code}" href="{url(code)}">' for code in PAGES)
    languages = ''.join(f'<option value="{file}" lang="{code}"{" selected" if code==lang else ""}>{code.upper()}</option>'
                        for code, file in PAGES.items())
    values = dict(count=f"{len(PROJECTS):02d}", lang=lang, canonical=url(lang), alt=alt, languages=languages,
                  cards='\n'.join(cards), more=links, prices=prices, github=GIT.rstrip('/'))
    template = (ROOT/'tools/page.html').read_text()
    template = re.sub(r'\[\[(.*?)\]\]', lambda m: tr(m[1]), template)
    return re.sub(r'@@(\w+)', lambda m: values[m[1]], template)

if __name__ == '__main__':
    for code, filename in PAGES.items():
        (ROOT/filename).write_text(render(code))
    urls = [BASE + filename for filename in ('','en.html','ru.html','privacy.html')]
    (ROOT/'sitemap.xml').write_text('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
        ''.join(f'  <url><loc>{url}</loc></url>\n' for url in urls) + '</urlset>\n')
