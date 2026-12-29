import { doc, esc, icon, logo, langSwitch } from './layout.js';
import { num } from '../format.js';

export function loginPage({ t, lang, kpis, error = '', next = '', email = '' }) {
  const body = `<div class="auth-wrap">
  <section class="auth-side">
    <div class="auth-side-top">${logo({ t, href: '/', size: 36, tone: 'light' })}${langSwitch({ lang, path: '/login' })}</div>
    <div class="auth-side-mid">
      <h2>${esc(t('login.side_title'))}</h2>
      <p>${esc(t('login.side_sub'))}</p>
      <div class="auth-stats">
        <div><b>${num(lang, kpis.open)}</b><span>${esc(t('land.kpi_open'))}</span></div>
        <div><b>${num(lang, kpis.first_response)}</b><span>${esc(t('land.kpi_first'))}</span></div>
        <div><b>${num(lang, kpis.csat)}%</b><span>${esc(t('land.kpi_csat'))}</span></div>
      </div>
    </div>
  </section>
  <section class="auth-main">
    <form class="auth-card" method="post" action="/login">
      <h1>${esc(t('login.title'))}</h1>
      <p class="muted">${esc(t('login.sub'))}</p>
      ${error ? `<div class="alert alert-error"><span>${esc(error)}</span></div>` : ''}
      <input type="hidden" name="next" value="${esc(next)}" />
      <label class="field"><span>${esc(t('login.email'))}</span><input name="email" type="email" required autocomplete="username" value="${esc(email)}" placeholder="admin@daamcloud.app" /></label>
      <label class="field"><span>${esc(t('login.password'))}</span><input name="password" type="password" required autocomplete="current-password" placeholder="••••••••" /></label>
      <button class="btn btn-primary btn-block" type="submit">${esc(t('login.submit'))}</button>
      <div class="demo-accounts">
        <div class="demo-title">${esc(t('login.demo_title'))}</div>
        <a class="demo-btn" href="/login/demo/admin"><b>${esc(t('login.demo_admin'))}</b><span class="demo-creds">admin@daamcloud.app · admin1234</span><span>${esc(t('login.demo_admin_what'))}</span></a>
        <a class="demo-btn" href="/login/demo/agent"><b>${esc(t('login.demo_agent'))}</b><span class="demo-creds">agent@daamcloud.app · agent1234</span><span>${esc(t('login.demo_agent_what'))}</span></a>
        <a class="demo-btn" href="/login/demo/client"><b>${esc(t('login.demo_client'))}</b><span class="demo-creds">client@daamcloud.app · client1234</span><span>${esc(t('login.demo_client_what'))}</span></a>
      </div>
      <a class="back-link" href="/">${esc(t('login.back'))}</a>
    </form>
  </section>
</div>`;
  return doc({ lang, t, title: `${t('login.title')} · Help Desk Cloud`, description: t('login.sub'), body, bodyClass: 'auth' });
}
