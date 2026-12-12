/* =========================================================
   Lịch tháng cưới
   - Lịch tháng 12 được chèn ngay dưới ô ngày cưới
   - Hai ngày cưới được khoanh tròn bằng nét bút đỏ vẽ tay
   ========================================================= */
(() => {
  const W = window.WEDDING;
  const $ = (s, r = document) => r.querySelector(s);

  /* ---------- 1. Lịch tháng ---------- */
  const d0 = new Date(W.countdownTo);
  const Y = d0.getFullYear(), M = d0.getMonth();
  const marked = W.days.map(d => +d.day);
  const first = new Date(Y, M, 1).getDay();          // 0 = Chủ Nhật
  const nDays = new Date(Y, M + 1, 0).getDate();
  const heads = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  let cells = heads.map(h => `<div class="cal-h">${h}</div>`).join('');
  for (let i = 0; i < first; i++) cells += '<div></div>';
  for (let d = 1; d <= nDays; d++) {
    const mk = marked.includes(d);
    const info = W.days.find(x => +x.day === d);
    const lu = info && (info.lunar.match(/(\d+) tháng (\d+)/) || []);
    cells += `<div class="cal-d${mk ? ' cal-mk' : ''}${(first + d - 1) % 7 === 0 ? ' cal-sun' : ''}" ${mk ? `data-day="${d}"` : ''}>
      <span>${d}</span>${lu && lu[1] ? `<small class="cal-lu">${lu[1]}/${lu[2]} ÂL</small>` : ''}
    </div>`;
  }
  const cal = document.createElement('div');
  cal.className = 'wed-cal reveal in';
  const canChi = ((W.days[0].lunar || '').match(/năm (.*)$/) || [, ''])[1];
  cal.innerHTML = `<div class="cal-rings" aria-hidden="true"><i></i><i></i></div>
    <div class="cal-head"><p class="cal-title">Tháng ${M + 1}</p><p class="cal-year">${Y}${canChi ? ' · Năm ' + canChi : ''}</p></div>
    <div class="cal-body"><div class="cal-grid">${cells}</div>
    <p class="cal-note">${W.days.map(x => `${x.weekday} <b>${x.day}</b>`).join(' &nbsp;&amp;&nbsp; ')}</p>
    <p class="cal-note2">— ngày chung đôi —</p></div>`;
  const days = $('#days');
  if (days) days.insertAdjacentElement('afterend', cal);
  /* ---------- 2. Vẽ trái tim quanh 2 ngày cưới như nét bút vẽ tay ---------- */
  // mỗi ngày một nét tim hơi lệch (một nét liền, đuôi chồng lên), vẽ dần khi lịch xuất hiện
  const loops = [
    'M51 93C31 78 5 61 6 35C7 15 29 6 43 19C47 23 49 27 50 31C52 21 61 7 77 8C95 10 98 31 92 47C85 66 67 80 47 95C45 97 43 91 46 87',
    'M49 94C69 79 95 62 94 36C93 15 71 6 57 18C53 22 51 26 50 30C48 21 39 8 23 9C5 11 2 32 8 48C15 67 33 81 53 95C55 97 57 91 54 87'
  ];
  // chỉ khoanh ngày cưới chính (ngày cuối – 28)
  marked.slice(-1).forEach((d, i) => {
    const c = $(`.cal-d[data-day="${d}"]`, cal); if (!c) return;
    c.classList.add('cal-hl');
    c.insertAdjacentHTML('beforeend', `<svg class="cal-pen" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" style="--i:${i}">
      <path pathLength="1" d="${loops[i % loops.length]}"/></svg>`);
  });
  const show = () => cal.classList.add('drawn');
  if ('IntersectionObserver' in window) {
    const ob = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { show(); ob.disconnect(); } }, { threshold: .55 });
    ob.observe(cal.querySelector('.cal-grid'));
  } else show();
})();
