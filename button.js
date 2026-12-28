(() => {
  const cv = document.getElementById('fx'), c = cv.getContext('2d'), btn = document.getElementById('glass');
  const root = document.documentElement, TAU = Math.PI * 2;
  const clamp = v => Math.max(0, Math.min(1, v)), ease = k => 1 - (1 - k) ** 3;
  let born = null, fired = null;

  btn.firstElementChild.innerHTML = [5, 10, 15, 20, 25].map((r, i) =>
    `<path pathLength="1" style="animation-delay:${i * 0.08}s" d="M${30 - r} ${34 + i % 2 * 5}V30a${r} ${r} 0 0 1 ${2 * r} 0v${4 + i % 3 * 3}"/>`).join('');

  const sparks = Array.from({ length: 180 }, (_, i) => ({ side: i % 2 ? 1 : -1, a: i / 180 * TAU, y: Math.random() - 0.5, delay: Math.random() * 0.8, hue: 180 + Math.random() * 160, size: 0.5 + Math.random() * 1.3 }));

  addEventListener('introdone', () => {
    born = performance.now(); if (Sfx.ac.state === 'running') Sfx.chime();
    setTimeout(() => { btn.disabled = false; btn.classList.add('ready'); }, 2400);
  }, { once: true });

  function morph() {                              // the glass button becomes Knox's side nav
    const from = btn.getBoundingClientRect(), to = document.querySelector('.dock').getBoundingClientRect();
    const ghost = document.body.appendChild(document.createElement('div'));
    ghost.id = 'ghost';
    const box = r => ({ left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    btn.style.visibility = 'hidden';
    ghost.animate([
      { ...box(from), borderRadius: '22px', background: '#6e5ccf' },
      { ...box(to), borderRadius: '26px 0 0 26px', background: '#000' }
    ], { duration: 1100, easing: 'cubic-bezier(.6,-.2,.2,1.25)', fill: 'forwards' }).onfinish = () => {
      root.classList.add('armed'); root.classList.remove('locked');
      ghost.remove(); Sfx.chime();
    };
  }

  btn.onclick = () => {
    Sfx.ac.resume(); Voice.unlock(); Sfx.scan();
    btn.disabled = true; btn.classList.add('scan');
    setTimeout(() => { fired = performance.now(); Sfx.circuit(); navigator.vibrate?.(60); }, 1200);
    setTimeout(morph, 2600);
  };

  (function frame(now = 0) {
    requestAnimationFrame(frame);
    const d = Math.min(devicePixelRatio || 1, 2), W = cv.clientWidth, H = cv.clientHeight;
    if (cv.width !== Math.round(W * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); }
    c.setTransform(d, 0, 0, d, W / 2 * d, H / 2 * d);
    c.globalCompositeOperation = 'destination-out'; c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(-W / 2, -H / 2, W, H);
    c.globalCompositeOperation = 'lighter';
    if (born === null) return;
    const t = (now - born) / 1000, after = fired === null ? 0 : (now - fired) / 1000;

    if (after < 1.2) for (const p of sparks) {
      const fly = ease(clamp((t - p.delay) / 1.2)), sq = clamp((t - 2) / 0.7);
      const a = p.a + Math.min(t, 3) * 1.8 + Math.max(0, t - 3) * 0.3, cos = Math.cos(a), sin = Math.sin(a), n = 1 + sq * 4;
      const k = 40 / (Math.abs(cos) ** n + Math.abs(sin) ** n) ** (1 / n);
      c.fillStyle = `hsla(${p.hue},100%,72%,${0.3 + 0.7 * Math.abs(Math.sin(now / 260 + p.hue))})`;
      c.beginPath();
      c.arc(p.side * W * 0.55 * (1 - fly) + cos * k * fly, p.y * H * (1 - fly) + sin * k * fly, p.size, 0, TAU);
      c.fill();
    }
    if (fired !== null && after < 2.5) for (let i = 0; i < 14; i++) {   // circuitry
      const s = i % 2 ? 1 : -1, row = (i >> 1) - 3, x = 38 + 20 + (i * 17) % 50, path = new Path2D();
      path.moveTo(s * 38, row * 8); path.lineTo(s * x, row * 8); path.lineTo(s * (x + 24), row * 17); path.lineTo(s * W / 2, row * 17);
      c.lineWidth = 1; c.strokeStyle = `hsla(${190 + i * 9},100%,68%,.6)`;
      c.setLineDash([after * W * 0.6, 999]); c.stroke(path);
      c.strokeStyle = '#fff'; c.setLineDash([10, 120]); c.lineDashOffset = -(after * 190 + i * 31) % 130; c.stroke(path);
      c.setLineDash([]); c.lineDashOffset = 0;
    }
  })();
})();
