import { esc, doc, BRAND } from './layout.js';
import { num, pct } from '../format.js';

export function loginPage({ kpis, error = '', next = '' }) {
  const body = `<div class="auth-wrap">
  <aside class="auth-side">
    <div class="brand" style="color:#fff;font-size:22px">${BRAND}</div>
    <h2>صندوق واحد لكل تذاكرك</h2>
    <p>تذاكر البريد والدردشة والواتساب والموقع، مع اتفاقية خدمة وردود جاهزة وتقارير رضا العملاء.</p>
    <div class="stats">
      <div><b>${num(kpis.open)}</b><span>تذكرة مفتوحة</span></div>
      <div><b>${num(kpis.first_response)} د</b><span>أول رد</span></div>
      <div><b>${pct(kpis.csat)}</b><span>رضا العملاء</span></div>
    </div>
  </aside>
  <main class="auth-main">
    <div class="auth-card">
      <h1>تسجيل الدخول</h1>
      <div class="sub">ادخل بحساب الفريق أو حساب العميل.</div>
      ${error ? `<div class="alert alert-error">${esc(error)}</div>` : ''}
      <form method="post" action="/login">
        <input type="hidden" name="next" value="${esc(next)}" />
        <div class="field"><label for="email">البريد الإلكتروني</label><input id="email" name="email" type="email" autocomplete="username" required /></div>
        <div class="field"><label for="password">كلمة المرور</label><input id="password" name="password" type="password" autocomplete="current-password" required /></div>
        <button class="btn btn-cta btn-block" type="submit">دخول</button>
      </form>
      <div class="demo-accounts">
        <h4>حسابات تجريبية للدخول السريع</h4>
        <form method="post" action="/login"><input type="hidden" name="email" value="admin@daamcloud.app" /><input type="hidden" name="password" value="Admin1234!" /><button class="demo-btn" type="submit"><b>مديرة الدعم</b><small>admin@daamcloud.app</small></button></form>
        <form method="post" action="/login"><input type="hidden" name="email" value="agent@daamcloud.app" /><input type="hidden" name="password" value="Agent1234!" /><button class="demo-btn" type="submit"><b>موظف دعم</b><small>agent@daamcloud.app</small></button></form>
        <form method="post" action="/login"><input type="hidden" name="email" value="client@daamcloud.app" /><input type="hidden" name="password" value="Client1234!" /><button class="demo-btn" type="submit"><b>عميلة</b><small>client@daamcloud.app</small></button></form>
      </div>
    </div>
  </main>
</div>`;
  return doc({ title: `تسجيل الدخول · ${BRAND}`, description: 'تسجيل الدخول', body });
}
