"""Builds the plain pages: about.html, privacy.html, terms.html (English and Thai)."""
import os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UPDATED_EN, UPDATED_TH = '11 December 2026', '11 ธันวาคม 2569'
EMAIL = 'dilshangulati07@gmail.com'

def shell(slug, title, desc, body):
    return f'''<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{title} - Stay Thailand</title>
  <meta name="description" content="{desc}">
  <link rel="canonical" href="https://stay-thailand.pages.dev/{slug}">
  <meta name="theme-color" content="#16110D">
  <link rel="icon" href="favicon.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,400..700;1,6..96,400..700&family=Anuphan:wght@300..700&family=Chonburi&display=swap">
  <link rel="stylesheet" href="css/style.css?v=13">
</head>
<body class="page">
  <a class="skip" href="#main">Skip to content</a>
  <header class="top is-solid">
    <div class="wrap top__in">
      <a class="brand" href="./" aria-label="Stay Thailand home">
        <svg class="brand__mark" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3c3 6 8 9 8 16a8 8 0 0 1-16 0c0-7 5-10 8-16z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M20 12v24M12 36h16" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
        <span>Stay <i>Thailand</i></span>
      </a>
      <nav class="nav nav--pages" aria-label="Pages">
        <a href="./">Find a hotel</a>
        <a href="about.html"{' aria-current="page"' if slug=='about.html' else ''}>About</a>
        <a href="privacy.html"{' aria-current="page"' if slug=='privacy.html' else ''}>Privacy</a>
        <a href="terms.html"{' aria-current="page"' if slug=='terms.html' else ''}>Terms</a>
      </nav>
    </div>
  </header>
  <main id="main" class="doc wrap">
{body}
  </main>
  <footer class="foot">
    <div class="wrap foot__in">
      <p class="foot__mark">Stay <i>Thailand</i></p>
      <div class="foot__cols">
        <p>Made in Thailand by Dilshan Gulati. Contact: <a href="mailto:{EMAIL}">{EMAIL}</a></p>
        <ul>
          <li><a href="about.html">About and contact</a></li>
          <li><a href="privacy.html">Privacy policy</a></li>
          <li><a href="terms.html">Terms of use and affiliate disclosure</a></li>
        </ul>
        <p class="credits">Booking links may be affiliate links: Stay Thailand may earn a commission from the booking site, at no extra cost to you.</p>
      </div>
    </div>
  </footer>
</body>
</html>
'''

ABOUT = f'''    <p class="doc__kicker">About Stay Thailand</p>
    <h1>A hotel finder built around the room you want</h1>
    <p class="lede">Stay Thailand helps you choose a hotel in Bangkok and around Thailand by the things that make a stay: the view you wake up to, the pool, the floor, the area and the walk to the BTS or MRT.</p>

    <h2>How it works</h2>
    <p>You fill in a short check-in card: the kind of trip, the view you would like (river, sea, city, garden or mountain), must-haves such as a pool, rooftop or spa, your budget and star rating. The site ranks hotels by how much of that each one has and tells you why. When you find one, the booking buttons open that hotel's own page on the booking site with your dates, adults, children and rooms already filled in, so you see real prices straight away.</p>
    <p>Every hotel on the site has been looked up by hand: its views, facilities, price band, nearest station and booking pages are checked before it is listed. Prices shown on Stay Thailand are guides only; the booking site always has the final price.</p>
    <p>Hotels cannot promise a particular floor or view in advance, so Stay Thailand also writes a polite room-request note in English and Thai that you can send to the hotel.</p>

    <h2>Who makes it</h2>
    <p>Stay Thailand is made and run by Dilshan Gulati, an independent developer in Thailand. It is one of four free Thailand travel sites that link to each other: <a href="https://kafe-thailand.pages.dev/">Kafé Thailand</a> for cafés, <a href="https://metro-buddy.pages.dev/">Metro Buddy</a> for Bangkok BTS and MRT routes, and <a href="https://thai-trips.pages.dev/">Thai Trips</a> for trains, buses and vans.</p>

    <h2>How the site is paid for</h2>
    <p>The site is free to use and has no ads. Some booking links may be affiliate links: if you book through them, the booking site may pay Stay Thailand a small commission. You pay the same price either way, and commissions never decide which hotels are listed or how they are ranked. Details are in the <a href="terms.html#affiliate">affiliate disclosure</a>.</p>

    <h2>Contact</h2>
    <p>Questions, corrections or a hotel we should add: email <a href="mailto:{EMAIL}">{EMAIL}</a>. Bookings, payments and cancellations are handled by the booking site you booked with, so please contact them about an existing booking.</p>

    <section class="doc__th" lang="th">
      <h2>เกี่ยวกับ Stay Thailand</h2>
      <p>Stay Thailand ช่วยเลือกโรงแรมในกรุงเทพฯ และทั่วประเทศไทย จากสิ่งที่สำคัญกับการเข้าพัก เช่น วิวที่อยากเห็นตอนตื่นนอน สระว่ายน้ำ ชั้นสูง ย่าน และระยะเดินไป BTS หรือ MRT</p>
      <p>คุณเลือกประเภททริป วิว สิ่งที่ต้องมี งบประมาณ และระดับดาว เว็บไซต์จะจัดอันดับโรงแรมพร้อมบอกเหตุผล ปุ่มจองจะเปิดหน้าของโรงแรมนั้นบนเว็บไซต์จอง พร้อมวันที่และจำนวนผู้เข้าพักที่คุณเลือกไว้ ราคาบน Stay Thailand เป็นเพียงแนวทาง ราคาจริงอยู่ที่เว็บไซต์จอง</p>
      <p>จัดทำและดูแลโดย Dilshan Gulati นักพัฒนาอิสระในประเทศไทย ใช้งานฟรีและไม่มีโฆษณา ลิงก์จองบางลิงก์อาจเป็นลิงก์พันธมิตร (affiliate) ซึ่งเว็บไซต์จองอาจจ่ายค่าคอมมิชชันเล็กน้อยให้เรา โดยคุณจ่ายราคาเท่าเดิม และค่าคอมมิชชันไม่มีผลต่อการเลือกหรือจัดอันดับโรงแรม</p>
      <p>ติดต่อ: <a href="mailto:{EMAIL}">{EMAIL}</a> สำหรับการจองที่มีอยู่แล้ว กรุณาติดต่อเว็บไซต์ที่คุณจองโดยตรง</p>
    </section>
'''

PRIVACY = f'''    <p class="doc__kicker">Privacy policy · Last updated {UPDATED_EN}</p>
    <h1>Privacy</h1>
    <p class="lede">Stay Thailand has no accounts, no ads, no analytics and no tracking cookies of its own. This page explains exactly what happens to your information when you use it.</p>

    <h2>What the site keeps, and where</h2>
    <p>Stay Thailand does not collect or store personal data on a server. A few of your choices are saved only in your own browser (local storage) so they are still there next time:</p>
    <ul>
      <li>your language (English or Thai);</li>
      <li>the hotels you save;</li>
      <li>the check-in and check-out dates, adults, children's ages and rooms you choose for live prices;</li>
      <li>the room-wishes note you write, including any name or booking number you type into it.</li>
    </ul>
    <p>This information never leaves your device unless you choose to send it, for example by copying the room-wishes note or opening it in your own email app. You can delete it at any time by clearing this site's data in your browser settings.</p>

    <h2>Services the page loads</h2>
    <p>To show the page, your browser connects to these services, which can see your IP address and browser details as part of normal web traffic:</p>
    <ul>
      <li><b>Cloudflare Pages</b>, which hosts the site and may keep short-term technical logs for security;</li>
      <li><b>Google Fonts</b>, for the typefaces;</li>
      <li><b>Wikimedia Commons</b>, for hotel and landscape photos;</li>
      <li><b>cdnjs</b> (Cloudflare) and <b>OpenStreetMap</b>, only when you open the map.</li>
    </ul>

    <h2>Booking links and affiliate partners</h2>
    <p>When you click a booking button you leave Stay Thailand and go to that booking site, such as Agoda, Booking.com or Google Hotels. The dates and number of guests you chose are passed in the link so the hotel page opens ready to show prices. Some links may be affiliate links run by the booking site or its affiliate network (for example CJ Affiliate for Agoda): these can place cookies on the booking site so a booking can be credited to Stay Thailand. From that point the booking site's own privacy policy applies. Stay Thailand never sees your bookings, payment details or anything you enter on another site.</p>

    <h2>Children</h2>
    <p>The site is meant for adults planning travel and does not knowingly collect information about children. Children's ages you enter for room prices stay in your browser and are only passed to the booking site you open.</p>

    <h2>Your rights and contact</h2>
    <p>Because Stay Thailand keeps no personal data on a server, there is nothing for us to look up, correct or delete; your saved choices are under your control in your browser. If you have a question about privacy, including under Thailand's Personal Data Protection Act (PDPA), email <a href="mailto:{EMAIL}">{EMAIL}</a>.</p>
    <p>If this policy changes, the date at the top of this page will change too.</p>

    <section class="doc__th" lang="th">
      <h2>นโยบายความเป็นส่วนตัว (ภาษาไทย)</h2>
      <p>ปรับปรุงล่าสุด {UPDATED_TH}</p>
      <p>Stay Thailand ไม่มีระบบสมาชิก ไม่มีโฆษณา ไม่มีระบบวิเคราะห์ผู้ใช้ และไม่ใช้คุกกี้ติดตามของตัวเอง เราไม่เก็บข้อมูลส่วนบุคคลไว้บนเซิร์ฟเวอร์</p>
      <p>ตัวเลือกบางอย่างถูกบันทึกไว้ในเบราว์เซอร์ของคุณเท่านั้น ได้แก่ ภาษา โรงแรมที่บันทึกไว้ วันที่และจำนวนผู้เข้าพัก และข้อความคำขอห้องพักที่คุณเขียน ข้อมูลเหล่านี้ไม่ออกจากอุปกรณ์ของคุณ เว้นแต่คุณเลือกส่งเอง และลบได้ทุกเมื่อโดยล้างข้อมูลของเว็บไซต์นี้ในเบราว์เซอร์</p>
      <p>เพื่อแสดงหน้าเว็บ เบราว์เซอร์จะเชื่อมต่อกับ Cloudflare Pages (ผู้ให้บริการโฮสต์) Google Fonts (ตัวอักษร) Wikimedia Commons (รูปภาพ) และ OpenStreetMap เมื่อเปิดแผนที่ ซึ่งอาจเห็นที่อยู่ IP ตามการใช้งานเว็บปกติ</p>
      <p>เมื่อคุณกดปุ่มจอง คุณจะไปยังเว็บไซต์จอง เช่น Agoda, Booking.com หรือ Google Hotels พร้อมวันที่และจำนวนผู้เข้าพักที่เลือกไว้ ลิงก์บางลิงก์อาจเป็นลิงก์พันธมิตร ซึ่งเว็บไซต์จองหรือเครือข่ายพันธมิตรอาจตั้งคุกกี้เพื่อบันทึกว่าการจองมาจากเรา หลังจากนั้นนโยบายความเป็นส่วนตัวของเว็บไซต์จองจะมีผล เราไม่เห็นข้อมูลการจองหรือการชำระเงินของคุณ</p>
      <p>หากมีคำถามเกี่ยวกับความเป็นส่วนตัว รวมถึงตามพระราชบัญญัติคุ้มครองข้อมูลส่วนบุคคล (PDPA) ติดต่อ <a href="mailto:{EMAIL}">{EMAIL}</a></p>
    </section>
'''

TERMS = f'''    <p class="doc__kicker">Terms of use · Last updated {UPDATED_EN}</p>
    <h1>Terms of use</h1>
    <p class="lede">Stay Thailand is a free guide to hotels in Thailand. By using it you agree to these terms.</p>

    <h2>What the site is, and is not</h2>
    <p>Stay Thailand is an information and comparison site. It is not a travel agent and does not sell rooms, take bookings or handle payments. Bookings are made on the booking site you choose, under that site's own terms, and that site is responsible for your booking, payment, changes and refunds.</p>

    <h2>Information on the site</h2>
    <p>We check hotel details by hand and keep them up to date, but hotels change. Price bands are guides, not quotes; views, floors and room types depend on the hotel and are not guaranteed; facilities can close for renovation. Always check the details and the final price on the booking site before you book. Stay Thailand is provided as it is and is not liable for losses caused by relying on information that has changed or turns out to be wrong. Please tell us about mistakes at <a href="mailto:{EMAIL}">{EMAIL}</a>.</p>

    <h2 id="affiliate">Affiliate disclosure</h2>
    <p>Stay Thailand is free and has no ads. Some booking links on the site may be affiliate links, including links to Agoda through the CJ Affiliate network. If you book through one of these links, the booking site may pay Stay Thailand a commission. <b>You pay the same price</b> as you would going to the booking site directly.</p>
    <p>Commissions never decide which hotels are listed or how they are ranked: rankings come only from the views, facilities, budget, stars and location you choose. We do not accept payment from hotels to be listed or placed higher.</p>

    <h2>Photos, data and trademarks</h2>
    <p>Hotel and landscape photos come from Wikimedia Commons under free licences; each photo links to its author and licence. Map data is © OpenStreetMap contributors (ODbL) and some place data comes from Wikidata (CC0). Hotel names and the names and logos of booking sites belong to their owners and are used only to identify them; Stay Thailand is not affiliated with or endorsed by any hotel.</p>

    <h2>Using the site</h2>
    <p>You may use Stay Thailand for your own travel planning. Please do not misuse it, for example by trying to disrupt it or copying its hotel content in bulk. The site's code is open source on <a href="https://github.com/dilshangulati07/stay-thailand">GitHub</a> under its licence.</p>

    <h2>Changes and contact</h2>
    <p>These terms may be updated; the date at the top shows the latest version. These terms are governed by the laws of Thailand. Questions: <a href="mailto:{EMAIL}">{EMAIL}</a>.</p>

    <section class="doc__th" lang="th">
      <h2>ข้อกำหนดการใช้งานและการเปิดเผยลิงก์พันธมิตร (ภาษาไทย)</h2>
      <p>ปรับปรุงล่าสุด {UPDATED_TH}</p>
      <p>Stay Thailand เป็นเว็บไซต์ข้อมูลและเปรียบเทียบโรงแรม ไม่ใช่บริษัทนำเที่ยว ไม่ขายห้องพัก ไม่รับจอง และไม่รับชำระเงิน การจองทำบนเว็บไซต์จองที่คุณเลือกตามข้อกำหนดของเว็บไซต์นั้น</p>
      <p>เราตรวจสอบข้อมูลโรงแรมด้วยตนเอง แต่ข้อมูลอาจเปลี่ยนแปลงได้ ช่วงราคาเป็นเพียงแนวทาง วิวและชั้นของห้องขึ้นอยู่กับโรงแรม กรุณาตรวจสอบรายละเอียดและราคาสุดท้ายบนเว็บไซต์จองก่อนจองทุกครั้ง</p>
      <p><b>การเปิดเผยลิงก์พันธมิตร:</b> ลิงก์จองบางลิงก์อาจเป็นลิงก์พันธมิตร รวมถึงลิงก์ไปยัง Agoda ผ่านเครือข่าย CJ Affiliate หากคุณจองผ่านลิงก์เหล่านี้ เว็บไซต์จองอาจจ่ายค่าคอมมิชชันให้ Stay Thailand โดยคุณจ่ายราคาเท่าเดิม ค่าคอมมิชชันไม่มีผลต่อการเลือกหรือจัดอันดับโรงแรม และเราไม่รับเงินจากโรงแรมเพื่อแลกกับการแสดงผล</p>
      <p>รูปภาพมาจาก Wikimedia Commons ภายใต้สัญญาอนุญาตเสรี ข้อมูลแผนที่ © ผู้ร่วมสร้าง OpenStreetMap ชื่อโรงแรมและเว็บไซต์จองเป็นของเจ้าของ ข้อกำหนดนี้อยู่ภายใต้กฎหมายไทย ติดต่อ <a href="mailto:{EMAIL}">{EMAIL}</a></p>
    </section>
'''

for slug, title, desc, body in [
    ('about.html', 'About and contact', 'Who makes Stay Thailand, how the hotel finder works, how it is paid for and how to get in touch.', ABOUT),
    ('privacy.html', 'Privacy policy', 'Stay Thailand has no accounts, ads or tracking cookies. What is saved in your browser, which services load, and how booking and affiliate links work.', PRIVACY),
    ('terms.html', 'Terms of use and affiliate disclosure', 'Terms of use for Stay Thailand, and how affiliate booking links work: you pay the same price and commissions never affect rankings.', TERMS),
]:
    open(os.path.join(ROOT, slug), 'w').write(shell(slug, title, desc, body))
print('ok')
