import { doc, publicNav, publicFooter, esc, icon } from './layout.js';
import { num, num1, dayMonth } from '../format.js';
import { dv } from '../i18n.js';

function volumeChart(lang, t, series) {
  const max = Math.max(...series.map((s) => s.created), 1);
  const first = series[0];
  const mid = series[Math.floor(series.length / 2)];
  const last = series[series.length - 1];
  return `<div class="mini-chart" role="img" aria-label="${esc(t('land.chart_note'))}">
    ${series.map((s) => `<span style="height:${Math.max(10, Math.round((s.created / max) * 100))}%" title="${esc(dayMonth(lang, s.day))} · ${num(lang, s.created)}"></span>`).join('')}
  </div>
  <div class="mini-axis"><span>${esc(dayMonth(lang, first.day))}</span><span>${esc(dayMonth(lang, mid.day))}</span><span>${esc(dayMonth(lang, last.day))}</span></div>
  <div class="mini-legend"><span class="sw"></span>${esc(t('dash.series_created'))}</div>`;
}

export function landingPage({ t, lang, kpis, series, featured, settings }) {
  const body = `${publicNav({ t, lang, path: '/' })}
<main>
  <section class="hero">
    <div class="hero-grid">
      <div class="hero-copy">
        <span class="eyebrow">${icon('chat', 15)}${esc(t('land.eyebrow'))}</span>
        <h1>${esc(t('land.h1'))}</h1>
        <p class="lead">${esc(t('land.lead'))}</p>
        <div class="hero-actions">
          <a class="btn btn-primary" href="/login">${esc(t('land.cta_login'))}</a>
          <a class="btn btn-outline" href="#features">${esc(t('land.cta_tour'))}</a>
        </div>
        <div class="hero-stats">
          <div><b>${num(lang, kpis.open)}</b><span>${esc(t('land.kpi_open'))}</span></div>
          <div><b>${num(lang, kpis.first_response)}</b><span>${esc(t('land.kpi_first'))}</span></div>
          <div><b>${num(lang, kpis.csat)}%</b><span>${esc(t('land.kpi_csat'))}</span></div>
        </div>
      </div>
      <div class="hero-panel">
        <div class="panel-head"><span>${esc(t('land.chart_note'))}</span><b>${num(lang, kpis.today)}</b></div>
        ${volumeChart(lang, t, series)}
        <div class="panel-foot">
          <div class="panel-row"><span class="panel-ico">${icon('inbox', 17)}</span><span>${esc(t('land.f_inbox'))}</span><i>${num(lang, kpis.open)}</i></div>
          <div class="panel-row"><span class="panel-ico">${icon('star', 17)}</span><span>${esc(t('land.f_csat'))}</span><i>${num(lang, kpis.csat)}%</i></div>
        </div>
      </div>
    </div>
  </section>

  <section class="section" id="features">
    <div class="section-head"><h2>${esc(t('land.features_title'))}</h2><p>${esc(t('land.features_sub'))}</p></div>
    <div class="feature-grid">
      <div class="feature">${icon('inbox', 22)}<h4>${esc(t('land.f_inbox'))}</h4><p>${esc(t('land.f_inbox_p'))}</p></div>
      <div class="feature">${icon('clock', 22)}<h4>${esc(t('land.f_sla'))}</h4><p>${esc(t('land.f_sla_p'))}</p></div>
      <div class="feature">${icon('book', 22)}<h4>${esc(t('land.f_kb'))}</h4><p>${esc(t('land.f_kb_p'))}</p></div>
      <div class="feature">${icon('star', 22)}<h4>${esc(t('land.f_csat'))}</h4><p>${esc(t('land.f_csat_p'))}</p></div>
    </div>
  </section>

  <section class="section alt" id="channels">
    <div class="section-head"><h2>${esc(t('land.channels_title'))}</h2><p>${esc(t('land.channels_sub'))}</p></div>
    <div class="ops-grid">
      <div class="op">${icon('mail', 22)}<h4>${esc(t('land.ch_b'))}</h4><p>${esc(t('land.f_inbox_p'))}</p></div>
      <div class="op">${icon('chat', 22)}<h4>${esc(t('land.ch_c'))}</h4><p>${esc(t('land.f_sla_p'))}</p></div>
      <div class="op">${icon('phone', 22)}<h4>${esc(t('land.ch_w'))}</h4><p>${esc(t('land.f_csat_p'))}</p></div>
    </div>
  </section>

  <section class="section" id="kb">
    <div class="section-head"><h2>${esc(t('kb.title'))}</h2><p>${esc(t('land.f_kb_p'))}</p></div>
    <div class="strip-cards">
      ${featured.map((a) => `<article class="tile">
        <div class="tile-thumb">${icon('book', 30)}</div>
        <div class="tile-body"><h3>${esc(dv(lang, a.title))}</h3><p>${esc(t(`enum.${a.category}`))}</p><span class="tile-meta">${num(lang, a.views)} ${esc(t('kb.views'))}</span></div>
      </article>`).join('')}
    </div>
  </section>

  <section class="section alt">
    <div class="section-head"><h2>${esc(t('land.team_title'))}</h2><p>${esc(t('land.team_sub'))}</p></div>
    <div class="ops-grid">
      <div class="op">${icon('chart', 22)}<h4>${esc(t('land.t_admin'))}</h4><p>${esc(t('land.t_admin_p'))}</p></div>
      <div class="op">${icon('inbox', 22)}<h4>${esc(t('land.t_agent'))}</h4><p>${esc(t('land.t_agent_p'))}</p></div>
      <div class="op">${icon('users', 22)}<h4>${esc(t('land.t_client'))}</h4><p>${esc(t('land.t_client_p'))}</p></div>
    </div>
    <div class="cta-band">
      <div><h2>${esc(t('land.band_title'))}</h2><p>${esc(t('land.band_sub'))}</p></div>
      <a class="btn btn-earth" href="/login">${esc(t('land.cta_contact'))}</a>
    </div>
  </section>

  <section class="section contact-band">
    <div><h2>${esc(t('land.contact_title'))}</h2><p>${esc(t('land.contact_sub'))}</p></div>
    <div class="contact-list">
      <div>${icon('phone', 18)}<span><b>${esc(t('land.contact_phone'))}</b>${esc(settings.support_phone || '')}</span></div>
      <div>${icon('mail', 18)}<span><b>${esc(t('admin.support_email'))}</b>${esc(settings.support_email || '')}</span></div>
    </div>
  </section>
</main>
${publicFooter({ t, lang })}`;
  return doc({ lang, t, title: `Help Desk Cloud — ${t('land.h1')}`, description: t('land.lead'), body });
}
