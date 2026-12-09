/* =========================================================
   Nhẫn cưới bay theo thanh cuộn + lịch tháng cưới
   - Lịch tháng 12 được chèn ngay dưới ô ngày cưới
   - Nhẫn bay giữa các "điểm dừng"; khi tới lịch, nhẫn bay vòng
     quanh ngày 27 rồi 28 và khoanh tròn lại hai ngày đó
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
    cells += `<div class="cal-d${mk ? ' cal-mk' : ''}${(first + d - 1) % 7 === 0 ? ' cal-sun' : ''}" ${mk ? `data-day="${d}"` : ''}>
      <span>${d}</span>${mk ? '<svg class="cal-mark" viewBox="0 0 100 100" aria-hidden="true"><path pathLength="1" d="M50 6C76 4 95 24 94 50C93 77 72 95 48 94C22 93 5 73 6 49C7 25 27 7 54 7"/></svg>' : ''}
    </div>`;
  }
  const cal = document.createElement('div');
  cal.className = 'wed-cal reveal in';
  cal.innerHTML = `<p class="cal-title">Tháng ${M + 1} · ${Y}</p><div class="cal-grid">${cells}</div>
    <p class="cal-note">♥ ${marked.join(' & ')} . ${String(M + 1).padStart(2, '0')} — ngày chung đôi</p>`;
  const days = $('#days');
  if (days) days.insertAdjacentElement('afterend', cal);

  /* ---------- 2. Chiếc nhẫn ---------- */
  const ring = document.createElement('div');
  ring.className = 'fly-ring';
  ring.setAttribute('aria-hidden', 'true');
  ring.innerHTML = `<svg viewBox="-30 -36 60 66">
      <defs>
        <linearGradient id="rgGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1c4"/><stop offset=".45" stop-color="#d4a548"/><stop offset=".75" stop-color="#fff6d8"/><stop offset="1" stop-color="#a8792a"/></linearGradient>
        <linearGradient id="rgGem" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#d6f0ff"/><stop offset="1" stop-color="#9fc7e6"/></linearGradient>
      </defs>
      <ellipse cx="0" cy="8" rx="20" ry="17" fill="none" stroke="url(#rgGold)" stroke-width="5.5"/>
      <ellipse cx="0" cy="8" rx="20" ry="17" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.2" stroke-dasharray="10 40"/>
      <path d="M-7 -12L7 -12L4 -6H-4Z" fill="url(#rgGold)"/>
      <path d="M0 -30L9 -20L0 -9L-9 -20Z" fill="url(#rgGem)" stroke="#fff" stroke-width=".8"/>
      <path d="M-9 -20H9M0 -30L-3 -20L0 -9L3 -20Z" stroke="#fff" stroke-opacity=".7" stroke-width=".6" fill="none"/>
    </svg><i class="spark"></i>`;
  document.body.appendChild(ring);

  /* ---------- 3. Các điểm dừng ---------- */
  // type: 'sit' = đậu tại chỗ, 'orbit' = bay vòng quanh rồi khoanh tròn
  const stops = [
    { el: () => $('.hero .xi-badge'), type: 'sit', dy: -46 },
    ...marked.map(d => ({ el: () => $(`.cal-d[data-day="${d}"]`), type: 'orbit', mark: () => $(`.cal-d[data-day="${d}"] .cal-mark path`) })),
    { el: () => $('#events .map-card'), type: 'sit', dy: -10 },
    { el: () => $('.footer .huge'), type: 'sit', dy: -58 }
  ];
  const HOLD = 0.16;                 // phần màn hình nhẫn "dừng" tại mỗi điểm
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const io = p => p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
  const drawn = new Map();           // độ khoanh lớn nhất đã đạt ở mỗi ngày

  function center(el) {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, docY: r.top + r.height / 2 + scrollY };
  }

  let ticking = false;
  function update() {
    ticking = false;
    const opening = $('#opening'), lb = $('#lightbox');
    const hidden = (opening && !opening.classList.contains('gone')) || (lb && !lb.hidden);
    const pts = stops.map(s => { const el = s.el(); return el ? { s, el, ...center(el) } : null; }).filter(Boolean);
    if (hidden || pts.length < 2) { ring.style.opacity = 0; return; }

    const vh = innerHeight, focus = scrollY + vh * .5, hold = vh * HOLD;
    // các điểm cùng hàng (27 & 28) được giãn ra theo thanh cuộn để nhẫn khoanh lần lượt
    for (let k = 1; k < pts.length; k++) pts[k].docY = Math.max(pts[k].docY, pts[k - 1].docY + hold * 2.4);
    // cuộn nhanh qua lịch: vẫn khoanh trọn những ngày đã đi qua
    pts.forEach(P => {
      if (P.s.type !== 'orbit' || focus < P.docY + hold) return;
      const path = P.s.mark && P.s.mark();
      if (path && (drawn.get(path) || 0) < 1) { drawn.set(path, 1); path.style.strokeDashoffset = 0; path.closest('.cal-d').classList.add('done'); }
    });
    let x, y, rot = 0, scale = 1;
    const last = pts[pts.length - 1];
    if (focus <= pts[0].docY) { x = pts[0].x; y = pts[0].y + (pts[0].s.dy || 0); }
    else if (focus >= last.docY) { x = last.x; y = last.y + (last.s.dy || 0); }
    else {
      let i = 0; while (i < pts.length - 1 && pts[i + 1].docY < focus) i++;
      const A = pts[i], B = pts[i + 1];
      const near = Math.abs(focus - A.docY) < hold ? A : Math.abs(focus - B.docY) < hold ? B : null;
      if (near) {
        // đang dừng tại một điểm
        const q = clamp((focus - (near.docY - hold)) / (2 * hold));
        if (near.s.type === 'orbit') {
          const r = near.w * .62, a = -Math.PI / 2 + io(q) * Math.PI * 2;
          x = near.x + Math.cos(a) * r; y = near.y + Math.sin(a) * r;
          rot = io(q) * 360; scale = .62;
          const path = near.s.mark && near.s.mark();
          if (path) {
            const p = Math.max(drawn.get(path) || 0, io(q));
            drawn.set(path, p); path.style.strokeDashoffset = 1 - p;
            path.closest('.cal-d').classList.toggle('done', p > .98);
          }
        } else { x = near.x; y = near.y + (near.s.dy || 0); }
      } else {
        // bay giữa hai điểm, theo đường vòng cung, vừa bay vừa xoay
        const aY = A.docY + hold, bY = B.docY - hold;
        const p = io(clamp((focus - aY) / Math.max(1, bY - aY)));
        const ax = A.x, ay = A.y + (A.s.type === 'orbit' ? -A.w * .62 : (A.s.dy || 0));
        const bx = B.x, by = B.y + (B.s.type === 'orbit' ? -B.w * .62 : (B.s.dy || 0));
        const arc = Math.sin(Math.PI * p) * Math.min(140, innerWidth * .28) * (i % 2 ? -1 : 1);
        x = ax + (bx - ax) * p + arc; y = ay + (by - ay) * p;
        rot = p * 540; scale = A.s.type === 'orbit' || B.s.type === 'orbit' ? 1 - .38 * (B.s.type === 'orbit' ? p : 1 - p) : 1;
      }
    }
    ring.style.opacity = 1;
    ring.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${rot}deg) scale(${scale})`;
  }
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', req);
  setInterval(req, 400);             // cập nhật khi phong bì đóng / ảnh tải xong
  req();
})();
