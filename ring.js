/* =========================================================
   Nhẫn cưới bay theo thanh cuộn + lịch tháng cưới
   - Lịch tháng 12 được chèn ngay dưới ô ngày cưới
   - Nhẫn bay giữa các "điểm dừng"; khi tới lịch, nhẫn
     phóng to, vẽ vành vàng ôm hai ngày cưới rồi đậu lên đỉnh vành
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
      ${mk ? '<svg class="cal-heart" viewBox="0 0 24 22" aria-hidden="true"><path d="M12 21C5 15.5 1 11.8 1 7.2 1 3.8 3.6 1.5 6.6 1.5c2.1 0 3.8 1.1 5.4 3 1.6-1.9 3.3-3 5.4-3 3 0 5.6 2.3 5.6 5.7 0 4.6-4 8.3-11 13.8Z"/></svg>' : ''}<span>${d}</span>${lu && lu[1] ? `<small class="cal-lu">${lu[1]}/${lu[2]} ÂL</small>` : ''}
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
  // vành vàng hình bầu dục ôm các ngày cưới — được vẽ bởi viên kim cương
  const grid = cal.querySelector('.cal-grid');
  const NS = 'http://www.w3.org/2000/svg';
  const band = document.createElementNS(NS, 'svg');
  band.setAttribute('class', 'cal-band'); band.setAttribute('aria-hidden', 'true');
  band.innerHTML = `<defs><linearGradient id="bandGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b8862f"/><stop offset=".3" stop-color="#f7e3a8"/><stop offset=".55" stop-color="#d4a548"/><stop offset=".8" stop-color="#fff6d8"/><stop offset="1" stop-color="#a8792a"/></linearGradient></defs>
    <path class="bd-glow" pathLength="1"/><path class="bd" pathLength="1"/><path class="bd-shine" pathLength="1"/>`;
  grid.appendChild(band);
  const bandPaths = [...band.querySelectorAll('path')];
  function bandGeom() {
    const g = grid.getBoundingClientRect();
    const rs = marked.map(d => $(`.cal-d[data-day="${d}"]`).getBoundingClientRect());
    const x1 = Math.min(...rs.map(r => r.left)), x2 = Math.max(...rs.map(r => r.right));
    const y1 = Math.min(...rs.map(r => r.top)), y2 = Math.max(...rs.map(r => r.bottom));
    const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2, rx = (x2 - x1) / 2 + 12, ry = (y2 - y1) / 2 + 3;
    return { cx, cy, rx, ry, gx: g.left, gy: g.top, gw: g.width, gh: g.height };
  }
  function drawBand(G) {
    band.setAttribute('width', G.gw); band.setAttribute('height', G.gh);
    const cx = G.cx - G.gx, cy = G.cy - G.gy;
    const d = `M${cx} ${cy - G.ry}A${G.rx} ${G.ry} 0 1 1 ${cx} ${cy + G.ry}A${G.rx} ${G.ry} 0 1 1 ${cx} ${cy - G.ry}`;
    bandPaths.forEach(p => p.setAttribute('d', d));
  }

  /* ---------- 2. Chiếc nhẫn ---------- */
  const ring = document.createElement('div');
  ring.className = 'fly-ring';
  ring.setAttribute('aria-hidden', 'true');
  ring.innerHTML = `<svg viewBox="-40 -52 80 88">
      <defs>
        <linearGradient id="rgGold" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#a8792a"/><stop offset=".25" stop-color="#f7e3a8"/><stop offset=".5" stop-color="#d4a548"/><stop offset=".72" stop-color="#fff6d8"/><stop offset="1" stop-color="#b8862f"/></linearGradient>
        <linearGradient id="rgBack" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7a5418"/><stop offset=".5" stop-color="#b8862f"/><stop offset="1" stop-color="#7a5418"/></linearGradient>
        <linearGradient id="rgCrown" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#e6f6ff"/><stop offset="1" stop-color="#b9dcf2"/></linearGradient>
        <radialGradient id="rgHalo"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".4" stop-color="#e8f6ff" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
        <linearGradient id="rgPav" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9f0ff"/><stop offset="1" stop-color="#8fbfe0"/></linearGradient>
      </defs>
      <path d="M-24 14A24 19 0 0 1 24 14" fill="none" stroke="url(#rgBack)" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M-24 14A24 19 0 0 0 24 14" fill="none" stroke="url(#rgGold)" stroke-width="7" stroke-linecap="round"/>
      <path d="M-17 25A24 19 0 0 0 9 32" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M-9 -4L9 -4L6 2H-6Z" fill="url(#rgGold)" stroke="#a8792a" stroke-width=".6"/>
      <path d="M-11 -14L-8 -3M11 -14L8 -3M-3 -17L-2 -4M3 -17L2 -4" stroke="#d4a548" stroke-width="1.6" stroke-linecap="round"/>
      <circle class="halo" cx="0" cy="-15" r="17" fill="url(#rgHalo)"/>
      <g class="gem">
        <path d="M-14 -20L-8 -27H8L14 -20Z" fill="url(#rgCrown)"/>
        <path d="M-14 -20H14L0 -3Z" fill="url(#rgPav)"/>
        <path d="M-8 -27L-4 -20L0 -27L4 -20L8 -27M-14 -20L-4 -20L0 -3L4 -20L14 -20M-4 -20L-7 -11M4 -20L7 -11" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width=".7"/>
        <path d="M-8 -27L-4 -20L0 -27Z" fill="#fff" opacity=".7"/>
        <path d="M0 -3L-4 -20L-7 -11Z" fill="#7fb2d8" opacity=".45"/>
      </g>
      <path class="sweep" pathLength="1" d="M-24 14A24 19 0 0 0 24 14" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>
      <g class="tw tw1" transform="translate(15 -33)"><path d="M0 -6.5l1.6 4.9 4.9 1.6-4.9 1.6-1.6 4.9-1.6-4.9-4.9-1.6 4.9-1.6z" fill="#fff"/></g>
      <g class="tw tw2" transform="translate(-16 -26) scale(.7)"><path d="M0 -6.5l1.6 4.9 4.9 1.6-4.9 1.6-1.6 4.9-1.6-4.9-4.9-1.6 4.9-1.6z" fill="#fff"/></g>
      <g class="tw tw3" transform="translate(4 -40) scale(.55)"><path d="M0 -6.5l1.6 4.9 4.9 1.6-4.9 1.6-1.6 4.9-1.6-4.9-4.9-1.6 4.9-1.6z" fill="#fff"/></g>
      <g class="tw tw4" transform="translate(22 6) scale(.5)"><path d="M0 -6.5l1.6 4.9 4.9 1.6-4.9 1.6-1.6 4.9-1.6-4.9-4.9-1.6 4.9-1.6z" fill="#fff"/></g>
    </svg><i class="spark"></i>`;
  document.body.appendChild(ring);

  /* ---------- 3. Các điểm dừng ---------- */
  // type: 'sit' = đậu tại chỗ, 'band' = phóng to, vẽ vành vàng ôm ngày cưới rồi đậu lên đỉnh vành
  const stops = [
    { el: () => $('.hero .hs-seal'), type: 'sit', dy: -50 },
    { el: () => $(`.cal-d[data-day="${marked[0]}"]`), type: 'band' },
    { el: () => $('#events .map-card'), type: 'sit', dy: -10 },
    { el: () => $('.footer .huge'), type: 'sit', dy: -58 }
  ];
  const HOLD = 0.16;
  const BIG = 1.4;                  // nhẫn phóng to khi đậu trên vành
  const DRAW = 1.05;                 // cỡ nhẫn khi đang vẽ vành
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const io = p => p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
  const outBack = p => { const c = 1.6; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); };
  let drawn = 0;                     // phần vành vàng đã vẽ (0..1)

  function center(el) {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, docY: r.top + r.height / 2 + scrollY };
  }
  const perch = G => ({ x: G.cx, y: G.cy - G.ry - ring.offsetHeight * BIG * .36 });   // vị trí đậu trên đỉnh vành
  function setDrawn(p) {
    drawn = Math.max(drawn, p);
    bandPaths.forEach(el => el.style.strokeDashoffset = 1 - drawn);
    cal.classList.toggle('band-done', drawn > .98);
    // 2 trái tim đỏ lần lượt hiện lên ở 2 ngày cưới khi nhẫn lướt qua
    marked.forEach((d, i) => { const c = $(`.cal-d[data-day="${d}"]`); if (c) c.classList.toggle('on', drawn > (i + 1) / (marked.length + 1)); });
  }

  let ticking = false;
  function update() {
    ticking = false;
    const opening = $('#opening'), lb = $('#lightbox');
    const hidden = (opening && !opening.classList.contains('gone')) || (lb && !lb.hidden);
    const G = bandGeom(); drawBand(G);
    const pts = stops.map(s => { const el = s.el(); return el ? { s, el, ...center(el) } : null; }).filter(Boolean);
    if (hidden || pts.length < 2) { ring.style.opacity = 0; return; }
    const vh = innerHeight, focus = scrollY + vh * .5;
    pts.forEach(P => {
      if (P.s.type === 'band') { P.docY -= vh * .24; P.h = vh * .14; const pp = perch(G); P.ax = pp.x; P.ay = pp.y; P.sc = BIG;
        P.inX = G.cx; P.inY = G.cy - G.ry - ring.offsetHeight * DRAW * .32; P.inSc = DRAW; }
      else { P.h = vh * HOLD; P.ax = P.x; P.ay = P.y + (P.s.dy || 0); P.sc = 1; }
    });
    // cuộn nhanh qua lịch: vành vẫn được vẽ trọn
    pts.forEach(P => { if (P.s.type === 'band' && focus >= P.docY + P.h) setDrawn(1); });

    let x, y, rot = 0, scale = 1, spinY = 0;
    const last = pts[pts.length - 1];
    if (focus <= pts[0].docY) { x = pts[0].ax; y = pts[0].ay; scale = pts[0].sc; }
    else if (focus >= last.docY) { x = last.ax; y = last.ay; scale = last.sc; }
    else {
      let i = 0; while (i < pts.length - 1 && pts[i + 1].docY < focus) i++;
      const A = pts[i], B = pts[i + 1];
      const near = Math.abs(focus - A.docY) < A.h ? A : Math.abs(focus - B.docY) < B.h ? B : null;
      if (near && near.s.type === 'band') {
        // viên kim cương lướt quanh hai ngày, vẽ vành vàng, rồi đậu lên đỉnh vành
        const q = clamp((focus - (near.docY - near.h)) / (2 * near.h));
        const drawQ = clamp(q / .78), a = -Math.PI / 2 + io(drawQ) * Math.PI * 2;
        const ex = G.cx + Math.cos(a) * G.rx, ey = G.cy + Math.sin(a) * G.ry;
        setDrawn(io(drawQ));
        const pp = perch(G), k = outBack(clamp((q - .78) / .22));
        const gemOff = ring.offsetHeight * DRAW * .32;   // đưa đầu viên kim cương chạm vào nét vẽ
        x = ex + (pp.x - ex) * k; y = (ey - gemOff) + (pp.y - (ey - gemOff)) * k;
        rot = (1 - k) * Math.cos(a) * 18; scale = DRAW + (BIG - DRAW) * clamp(k);
      } else if (near) { x = near.ax; y = near.ay; scale = near.sc; }
      else {
        // bay giữa hai điểm theo vòng cung, nghiêng nhẹ
        const aY = A.docY + A.h, bY = B.docY - B.h;
        const p = io(clamp((focus - aY) / Math.max(1, bY - aY)));
        const arc = Math.sin(Math.PI * p) * Math.min(140, innerWidth * .28) * (i % 2 ? -1 : 1);
        const bx = B.inX ?? B.ax, by = B.inY ?? B.ay, bs = B.inSc ?? B.sc;
        x = A.ax + (bx - A.ax) * p + arc; y = A.ay + (by - A.ay) * p;
        // xoay nhẹ trên đường rơi: một vòng tròn trọn (bắt đầu và kết thúc thẳng đứng) + lắc nghiêng 3D
        const dir = i % 2 ? -1 : 1;
        rot = dir * 720 * p + Math.sin(p * Math.PI * 2) * 14 * dir;
        spinY = Math.sin(p * Math.PI) * 55 * dir;
        scale = A.sc + (bs - A.sc) * p;
      }
    }
    ring.style.opacity = 1;
    T = { x, y, rot, scale, spinY };
    if (!C) C = { ...T };
    animate();
  }
  // làm mượt: nhẫn đuổi theo vị trí đích theo thời gian thực (không giật theo từng nấc cuộn)
  let T = null, C = null, raf = 0, last = 0;
  function animate() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } }
  function step(now) {
    raf = 0;
    if (!T || !C) return;
    const dt = Math.min(64, now - last); last = now;
    const k = 1 - Math.exp(-dt / 110);
    let moving = false;
    // khi chuyển chặng, góc đích có thể nhảy 720° → đổi C.rot tương đương để không xoay ngược
    while (T.rot - C.rot > 540) C.rot += 720;
    while (C.rot - T.rot > 540) C.rot -= 720;
    for (const key of ['x', 'y', 'rot', 'scale', 'spinY']) {
      const diff = T[key] - C[key];
      C[key] += diff * k;
      if (Math.abs(diff) > (key === 'scale' ? .002 : .3)) moving = true;
    }
    ring.style.transform = `translate(${C.x}px, ${C.y}px) translate(-50%, -50%) perspective(500px) rotateY(${C.spinY}deg) rotate(${C.rot}deg) scale(${C.scale})`;
    if (moving) { raf = requestAnimationFrame(step); }
  }
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', req);
  setInterval(req, 400);             // cập nhật khi phong bì đóng / ảnh tải xong
  req();
})();
