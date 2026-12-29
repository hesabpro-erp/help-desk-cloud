import { esc, icon, publicNav, publicFooter, doc, BRAND } from './layout.js';
import { num, pct } from '../format.js';

const CATS = [
  { title: 'مشكلة دخول', sub: 'عاجلة', photo: 'cat-login.jpg', meta: 'متوسط الحل ٤٢ دقيقة' },
  { title: 'استفسار دفع', sub: 'قيد الرد', photo: 'cat-payment.jpg', meta: 'متوسط الحل ٥٨ دقيقة' },
  { title: 'خطأ بالتطبيق', sub: 'للمطورين', photo: 'cat-app.jpg', meta: 'متوسط الحل ٣ ساعات' },
  { title: 'مقالات المساعدة', sub: 'قاعدة المعرفة', photo: 'cat-kb.jpg', meta: 'قراءة مباشرة بدون تذكرة' },
];

export function landingPage({ kpis, series, articles, team }) {
  const max = Math.max(...series.map((d) => d.created), 1);
  const bars = series.map((d, i) => `<span class="${i % 2 ? 'alt' : ''}" style="height:${Math.max(10, Math.round((d.created / max) * 100))}%" title="${d.created}"></span>`).join('');

  const plans = [
    { name: 'فريق صغير', price: 990, items: ['٣ مستخدمين', 'صندوق تذاكر موحّد', 'قاعدة معرفة ٥٠ مقال', 'تقارير أساسية'] },
    { name: 'فريق نمو', price: 2400, items: ['١٠ مستخدمين', 'اتفاقيات خدمة وأتمتة', 'ردود جاهزة غير محدودة', 'تقارير ورضا العملاء'], hi: true },
    { name: 'مؤسسي', price: 5600, items: ['مستخدمين غير محدود', 'فروع متعددة', 'تكامل واتساب وبريد', 'مدير حساب مخصص'] },
  ];

  const body = `${publicNav({ active: 'الرئيسية' })}
<section class="hero">
  <div class="hero-inner">
    <div>
      <h1>دعم أسرع وعملاء أسعد</h1>
      <p>نظام سهل وسريع على الكمبيوتر والموبايل، بالعربي والإنجليزي. صندوق واحد لكل التذاكر، اتفاقيات خدمة واضحة، وقاعدة معرفة تجيب قبل ما العميل يسأل.</p>
      <div class="hero-actions">
        <a class="btn btn-cta" href="/login">جرّب دلوقتي</a>
        <a class="btn btn-ghost" href="#tickets">شاهد العرض</a>
      </div>
    </div>
    <div class="hero-visual">
      <div class="hero-card">
        <div class="mini-grid">
          <div class="mini-kpi"><div class="v">${num(kpis.open)}</div><div class="l">تذكرة مفتوحة</div></div>
          <div class="mini-kpi"><div class="v">${num(kpis.first_response)} د</div><div class="l">وقت أول رد</div></div>
          <div class="mini-kpi"><div class="v">${pct(kpis.csat)}</div><div class="l">رضا العملاء</div></div>
        </div>
        <div class="aq-bars">${bars}</div>
      </div>
      <div class="phone-mock">
        <div class="phone-screen">
          <div class="phone-head">تذاكري</div>
          <div class="phone-rows">
            <div class="phone-row">مشكلة دخول <span>قيد الرد</span></div>
            <div class="phone-row">استفسار دفع <span>محلولة</span></div>
            <div class="phone-row">خطأ بالتطبيق <span>للمطورين</span></div>
            <div class="phone-row">مقالات المساعدة <span>${num(kpis.articles)} مقال</span></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="section" id="tickets">
  <div class="section-head"><h2>كل نوع طلب له مساره</h2><p>التذكرة بتتوزع تلقائي على الفريق المناسب حسب النوع والأولوية.</p></div>
  <div class="cards-4">
    ${CATS.map((c) => `<article class="listing-card">
      <div class="listing-thumb"><img src="/img/${c.photo}" alt="${esc(c.title)}" loading="lazy" /><span class="tag">${esc(c.sub)}</span></div>
      <div class="listing-body"><h3>${esc(c.title)}</h3><div class="sub">${esc(c.meta)}</div></div>
    </article>`).join('\n    ')}
  </div>
</section>

<section class="section" style="padding-top:0">
  <div class="feature-grid">
    <div class="feature"><div class="ico">${icon('inbox', 20)}</div><h3>صندوق موحّد</h3><p>بريد ودردشة وواتساب والموقع في مكان واحد بدون تنقّل.</p></div>
    <div class="feature"><div class="ico">${icon('clock', 20)}</div><h3>اتفاقية خدمة</h3><p>وقت أول رد وحل لكل أولوية، مع تنبيه قبل التجاوز.</p></div>
    <div class="feature"><div class="ico">${icon('chat', 20)}</div><h3>ردود جاهزة</h3><p>${num(12)} رد معتمد يقلّل وقت الكتابة ويوحّد الأسلوب.</p></div>
    <div class="feature"><div class="ico">${icon('chart', 20)}</div><h3>تقارير ورضا</h3><p>أداء الفريق و${pct(kpis.csat)} رضا عملاء في لوحة واحدة.</p></div>
  </div>
</section>

<section class="section" id="knowledge" style="background:#fff;max-width:none;padding:44px 0">
  <div style="max-width:1200px;margin:0 auto;padding:0 22px">
    <div class="section-head"><h2>قاعدة المعرفة</h2><p>${num(kpis.articles)} مقال منشور يجاوب على أغلب الأسئلة قبل فتح تذكرة.</p></div>
    <div class="cards-6">
      ${articles.map((a) => `<article class="listing-card">
        <div class="listing-thumb"><img src="/img/${a.photo}" alt="${esc(a.title)}" loading="lazy" /></div>
        <div class="listing-body"><h3>${esc(a.title)}</h3><div class="sub">${esc(a.category)} · ${num(a.views)} قراءة</div></div>
      </article>`).join('\n      ')}
    </div>
  </div>
</section>

<section class="section" id="team">
  <div class="section-head"><h2>فريق الدعم</h2><p>ستة موظفين موزعين على البريد والدردشة والواتساب والفريق التقني.</p></div>
  <div class="cards-6">
    ${team.map((t) => `<div class="person-card">
      <img src="/img/${t.photo}" alt="${esc(t.name)}" loading="lazy" />
      <div><h3>${esc(t.name)}</h3><div class="sub" style="font-size:12px;color:#5f6785">${esc(t.role)} · ${esc(t.team)}</div>
      <div class="person-stats"><span>${num(t.open)} تذكرة</span><span>${num(t.resolved)} مغلقة</span></div></div>
    </div>`).join('\n    ')}
  </div>
</section>

<section class="section" id="pricing" style="padding-top:0">
  <div class="section-head"><h2>الأسعار</h2><p>سعر شهري لكل فريق، بدون رسوم إعداد.</p></div>
  <div class="plans">
    ${plans.map((p) => `<div class="plan${p.hi ? ' highlight' : ''}">
      <h3>${p.name}</h3>
      <div class="price">${num(p.price)} <small>ج / شهر</small></div>
      <ul>${p.items.map((i) => `<li>${i}</li>`).join('')}</ul>
      <a class="btn ${p.hi ? 'btn-cta' : 'btn-outline'} btn-block" href="/login">ابدأ الآن</a>
    </div>`).join('\n    ')}
  </div>
</section>

<div class="cta-band"><div class="section">
  <div><h2>جاهز تنقل دعمك لمنصة واحدة؟</h2><p>${num(kpis.open)} تذكرة مفتوحة و${num(kpis.today)} تذكرة جديدة اليوم على ${BRAND}.</p></div>
  <a class="btn btn-cta" href="/login">ادخل على اللوحة</a>
</div></div>
${publicFooter()}`;

  return doc({ title: `${BRAND} · دعم أسرع وعملاء أسعد`, description: 'نظام مكتب مساعدة عربي', body });
}
