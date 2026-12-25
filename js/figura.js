"use strict";
/* Figura articolata disegnata su canvas: serve all'identikit e alla chiusura. */
const Figura = (() => {
  const L1 = 108, L2 = 116, RAD = Math.PI / 180, U = 8;
  const POSA = { x: 176, y: 396, a1: -32, a2: 40, h: -42, giro: 0, luce: 0, pk: 1 };
  const PX = 290, PR = 40, INIZIO = { ...POSA, x: 100 };
  const stella = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? 8.5 : 19; return [k * Math.cos(a), -PR - 13 + k * Math.sin(a)]; });
  const inStella = (x, y) => { let d = false; for (let i = 0, j = 9; i < 10; j = i++) { const [a, b] = stella[i], [c, e] = stella[j]; if (b > y !== e > y && x < (c - a) * (y - b) / (e - b) + a) d = !d; } return d; };
  const TAU = Math.PI * 2;

  function snodi(p) {
    const c = { x: p.x, y: p.y - 24 };
    const g = { x: c.x + L1 * Math.sin(p.a1 * RAD), y: c.y - L1 * Math.cos(p.a1 * RAD) };
    const t = { x: g.x + L2 * Math.sin(p.a2 * RAD), y: g.y - L2 * Math.cos(p.a2 * RAD) };
    return { c, g, t };
  }
  /* trasformazione (a,b,c,d,e,f) di ogni segmento */
  function telai(p) {
    const s = snodi(p), r = (o, a, k = 1) => { const u = a * RAD; return [k * Math.cos(u), Math.sin(u), -k * Math.sin(u), Math.cos(u), o.x, o.y]; };
    const giro = p.giro, k1 = Math.max(.02, 1 - giro * 2), k2 = Math.max(.02, giro * 2 - 1);
    return { base: r({ x: p.x, y: p.y }, 0), uno: r(s.c, p.a1), due: r(s.g, p.a2), testa: r(s.t, p.h, k1), fronte: r({ x: s.t.x + 8, y: s.t.y + 22 }, 0, k2), palla: [1 + (1 - p.pk) * .5, 0, 0, p.pk, PX, 396] };
  }
  const applica = (ctx, m) => ctx.transform(...m);

  function lisce(ctx, p, n) {
    const T = telai(p), con = (k, f) => { ctx.save(); applica(ctx, T[k]); f(); ctx.restore(); };
    const lin = (x0, y0, x1, y1, ...c) => { const g = ctx.createLinearGradient(x0, y0, x1, y1); c.forEach((q, i) => g.addColorStop(i / (c.length - 1), q)); return g; };
    const asta = (L) => {
      ctx.lineCap = "round"; ctx.lineWidth = 6;
      for (const x of [-8, 8]) { ctx.strokeStyle = lin(x - 3, 0, x + 3, 0, "#7f898e", "#f7f9f9", "#a5aeb2", "#596267"); ctx.beginPath(); ctx.moveTo(x, -6); ctx.lineTo(x, -L + 6); ctx.stroke(); }
      ctx.strokeStyle = "#7d868b"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -14);
      for (let i = 0; i < 16; i++) ctx.lineTo(i % 2 ? -5 : 5, -18 - i * 3.4);
      ctx.lineTo(0, -L + 12); ctx.stroke();
    };
    const perno = (r) => { ctx.fillStyle = "#6f787d"; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.fillStyle = "#c9ced0"; ctx.beginPath(); ctx.arc(0, 0, r * .45, 0, TAU); ctx.fill(); };
    if (n >= 1) con("base", () => {
      ctx.fillStyle = lin(-66, 0, 66, 0, "#4d565a", "#c9d0d2", "#7b858a", "#434b4f"); ctx.beginPath(); ctx.ellipse(0, -6, 66, 10, 0, 0, Math.PI); ctx.lineTo(-66, -12); ctx.lineTo(66, -12); ctx.fill();
      ctx.fillStyle = lin(-66, 0, 66, 0, "#8d969b", "#f3f5f5", "#bcc4c7", "#e2e6e7", "#7d868b"); ctx.beginPath(); ctx.ellipse(0, -12, 66, 10, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = "#8a9398"; ctx.beginPath(); ctx.ellipse(0, -15, 20, 7, 0, 0, TAU); ctx.fill();
    });
    if (n >= 2) { con("uno", () => asta(L1)); con("due", () => { asta(L2); perno(11); }); con("uno", () => perno(10)); }
    if (n >= 3) con("testa", () => {
      const m = lin(-46, 0, 46, 0, "#7d878c", "#c4cbce", "#f8fafa", "#c0c7ca", "#8b9499", "#586165", "#7c858a");
      ctx.fillStyle = lin(-15, 0, 15, 0, "#6d777c", "#eef1f1", "#a4adb1", "#525b5f"); ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-14, -26, 28, 32, 7) : ctx.rect(-14, -26, 28, 32); ctx.fill();
      ctx.strokeStyle = "rgba(20,26,30,.45)"; ctx.lineWidth = 1; for (const y of [-17, -13, -9]) { ctx.beginPath(); ctx.moveTo(-13, y); ctx.lineTo(13, y); ctx.stroke(); }
      ctx.fillStyle = m; ctx.beginPath(); ctx.moveTo(-15, 0); ctx.quadraticCurveTo(0, -5, 15, 0); ctx.lineTo(47, 62); ctx.quadraticCurveTo(0, 82, -47, 62); ctx.fill();
      ctx.fillStyle = "#1c2225"; ctx.beginPath(); ctx.ellipse(0, 62, 47, 10, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = lin(-46, 0, 46, 0, "#4a5357", "#aab2b5", "#5b6468"); ctx.beginPath(); ctx.ellipse(0, 61, 41, 7, 0, 0, TAU); ctx.fill();
    });
    if (n >= 4) con("testa", () => { const g = ctx.createRadialGradient(-6, 62, 2, 0, 67, 19); g.addColorStop(0, "#fffdf2"); g.addColorStop(.55, "#f5e7bd"); g.addColorStop(1, "#b99f63"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 67, 18, 0, TAU); ctx.fill(); ctx.fillStyle = "rgba(255,255,255,.8)"; ctx.beginPath(); ctx.ellipse(-7, 61, 4, 2.4, -.6, 0, TAU); ctx.fill(); });
    if (n >= 3) con("testa", () => { ctx.strokeStyle = lin(-47, 0, 47, 0, "#8b9499", "#fff", "#79838a"); ctx.lineWidth = 2.2; ctx.beginPath(); ctx.ellipse(0, 62, 47, 10, 0, Math.PI, TAU); ctx.stroke(); });
  }

  function sferaLiscia(ctx, p) {
    ctx.save(); applica(ctx, telai(p).palla); ctx.beginPath(); ctx.arc(0, -PR, PR, 0, TAU); ctx.clip();
    ctx.fillStyle = "#f2c52e"; ctx.fillRect(-PR, -2 * PR, 2 * PR, 2 * PR);
    ctx.fillStyle = "#245fb0"; ctx.fillRect(-PR, -PR + 9, 2 * PR, 15);
    ctx.fillStyle = "#c93a2e"; ctx.beginPath(); stella.forEach(q => ctx.lineTo(q[0], q[1])); ctx.fill();
    const g = ctx.createRadialGradient(-12, -PR - 16, 4, 0, -PR, PR * 1.25); g.addColorStop(0, "rgba(255,255,255,.4)"); g.addColorStop(.45, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(0,0,0,.45)");
    ctx.fillStyle = g; ctx.fillRect(-PR, -2 * PR, 2 * PR, 2 * PR); ctx.restore();
  }
  /* seconda pelle della figura */
  let blocchi = null;
  function costruisci() {
    const v = []; let seme = 7;
    const caso = () => (seme = (seme * 16807) % 2147483647) / 2147483647;
    const chiari = ["#e9ebeb", "#dfe2e3", "#d5d9db", "#eef0f0"], medi = ["#8b949a", "#7d878d", "#99a2a7"], gialli = ["#ffe08a", "#ffd766", "#ffe9ad"];
    const fila = (seg, x0, x1, y, tinte, h = U) => {
      let x = Math.round(x0 / U) * U; const f = Math.round(x1 / U) * U;
      while (x < f) { const w = Math.min(f - x, U * (1 + Math.floor(caso() * 4))); v.push({ seg, x: x + w / 2, y: y + h / 2, w, h, c: tinte[Math.floor(caso() * tinte.length)] }); x += w; }
    };
    fila("base", -64, 64, -8, medi); fila("base", -64, 64, -16, chiari); fila("base", -24, 24, -24, medi);
    for (const [s, L] of [["uno", L1], ["due", L2]]) {
      for (let y = 0, i = 0; y > -L; y -= U, i++) {
        if (i === 0 || y - U * 2 <= -L) fila(s, -16, 16, y - U, medi);
        else { v.push({ seg: s, x: -10, y: y - 4, w: 8, h: U, c: chiari[i % 4] }, { seg: s, x: 10, y: y - 4, w: 8, h: U, c: chiari[(i + 1) % 4] }); if (i > 2 && i < 11) v.push({ seg: s, x: 0, y: y - 4, w: 8, h: U, c: medi[i % 3] }); }
      }
    }
    for (let y = 64; y < 84; y += U) { const d = Math.sqrt(Math.max(0, 22 * 22 - (y - 60) ** 2)); fila("testa", -d, d, y, gialli); }
    for (let y = -24; y < 64; y += U) { const m = y < 0 ? 16 : 16 + 32 * (y + U) / 64; fila("testa", -m, m, y, y === 56 ? medi : chiari); }
    for (let y = -48; y < 48; y += U) {
      const k = Math.abs(y + 4), R = Math.sqrt(52 * 52 - k * k), q = k < 40 ? Math.sqrt(41 * 41 - k * k) : 0, b = k < 22 ? Math.sqrt(23 * 23 - k * k) : 0;
      if (!q) { fila("fronte", -R, R, y, chiari); continue; }
      fila("fronte", -R, -q, y, chiari); fila("fronte", q, R, y, chiari);
      fila("fronte", -q, b ? -b : 0, y, medi); fila("fronte", b ? b : 0, q, y, medi); if (b) fila("fronte", -b, b, y, gialli);
    }
    const u = 5, tinte = { g: ["#f6cc38", "#efc02a", "#f9d55a"], b: ["#2b68bb", "#245fb0", "#3573c5"], r: ["#cf4034", "#c4372b"] };
    for (let y = -2 * PR; y < 0; y += u) {
      const m = Math.round(Math.sqrt(Math.max(0, PR * PR - (y + u / 2 + PR) ** 2)) / u) * u, che = x => inStella(x, y + u / 2) ? "r" : y >= -PR + 9 && y < -PR + 24 ? "b" : "g";
      for (let x = -m; x < m;) { const t = che(x + u / 2), mx = 1 + Math.floor(caso() * 4); let n = 1; while (n < mx && x + n * u < m && che(x + n * u + u / 2) === t) n++; v.push({ seg: "palla", x: x + n * u / 2, y: y + u / 2, w: n * u, h: u, u, c: tinte[t][Math.floor(caso() * tinte[t].length)] }); x += n * u; }
    }
    return v;
  }
  const lista = () => blocchi || (blocchi = costruisci());

  function blocco(ctx, b) {
    const x = -b.w / 2, y = -b.h / 2, u = b.u || U;
    ctx.fillStyle = b.c;
    for (let i = x + u * .22; i < b.w / 2 - 1; i += u) ctx.fillRect(i, y - u * .25, u * .56, u * .3);
    ctx.fillRect(x, y, b.w, b.h);
    ctx.fillStyle = "rgba(255,255,255,.4)"; ctx.fillRect(x, y, b.w, 1.2);
    ctx.fillStyle = "rgba(20,26,30,.42)"; ctx.fillRect(x, y + b.h - 1.1, b.w, 1.1); ctx.fillRect(x + b.w - .9, y, .9, b.h);
  }
  const visibile = (b, p) => b.seg === "testa" ? p.giro < .5 : b.seg === "fronte" ? p.giro >= .5 : true;
  function montata(ctx, p) {
    const T = telai(p);
    for (const b of lista()) if (visibile(b, p)) { ctx.save(); applica(ctx, T[b.seg]); ctx.translate(b.x, b.y); blocco(ctx, b); ctx.restore(); }
  }
  function alone(ctx, p, k = 1) {
    if (p.luce <= 0) return;
    const s = snodi(p), x = s.t.x + 8, y = s.t.y + 18, g = ctx.createRadialGradient(x, y, 6, x, y, 185);
    g.addColorStop(0, `rgba(255,240,196,${.8 * p.luce * k})`); g.addColorStop(.18, `rgba(255,222,140,${.36 * p.luce * k})`); g.addColorStop(1, "rgba(255,214,120,0)");
    ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = g; ctx.fillRect(x - 210, y - 210, 420, 420); ctx.restore();
  }
  function prepara(cv, w, h) {
    const d = Math.min(3, window.devicePixelRatio || 1) * 1.4; cv.width = w * d; cv.height = h * d;
    const ctx = cv.getContext("2d"); ctx.setTransform(d, 0, 0, d, 0, 0); return ctx;
  }
  function suolo(ctx, p) { const L = 88 - (396 - p.y) * .4; ctx.save(); ctx.translate(p.x + 5, 399); ctx.scale(1, .12); const g = ctx.createRadialGradient(0, 0, L * .3, 0, 0, L); g.addColorStop(0, "rgba(0,0,0,.75)"); g.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = g; ctx.fillRect(-L, -L, 2 * L, 2 * L); ctx.restore(); }

  function identikit(cv, n) {
    const ctx = prepara(cv, 400, 420); const p = { ...POSA, x: 186 };
    ctx.clearRect(0, 0, 400, 420); if (n) suolo(ctx, p); lisce(ctx, p, n);
  }

  function chiusura(cv, fermo, fatto) {
    const ctx = prepara(cv, 400, 420), lim = v => Math.max(0, Math.min(1, v)), dolce = v => v * v * (3 - 2 * v);
    const CAM = -54, PIATTA = .24, ARRIVO = { ...POSA, x: 165 };
    const ombre = p => { suolo(ctx, { x: PX, y: 396 }); if (Math.abs(p.x - PX) > 1) suolo(ctx, p); };
    const girata = (g, luce) => ({ ...ARRIVO, giro: g, a1: ARRIVO.a1 + 6 * g, a2: ARRIVO.a2 - 10 * g, luce });
    const quadro = p => { ctx.clearRect(0, 0, 400, 420); alone(ctx, p); ombre(p); montata(ctx, p); alone(ctx, p, .22); };
    if (fermo) { quadro(girata(1, 1)); fatto(); return () => {}; }

    /* primo tempo: figure intere */
    const piega = (p, c) => ({ ...p, a1: p.a1 - 24 * c, a2: p.a2 + 28 * c, h: p.h + 10 * c });
    const salto = (t, p, dx) => { /* t 0..1: carica, volo, ricaduta */
      let c, su = 0, av = 0;
      if (t < .3) c = dolce(t / .3); else if (t < .75) { const q = (t - .3) / .45; c = 1 - Math.min(1, q * 3) * 1.35 + dolce(lim((q - .55) / .45)) * .35; su = 4 * q * (1 - q) * 58; av = q; } else { const q = (t - .75) / .25; c = Math.sin(q * Math.PI) * .75; av = 1; }
      return piega({ ...p, x: p.x + dx * av, y: p.y - su }, c);
    };
    function delitto(s) {
      const p = { ...INIZIO };
      if (s < .4) return [p, 0];
      if (s < 1.3) return [salto((s - .4) / .9, p, 70), 0];
      p.x += 70; p.h += 14 * dolce(lim((s - 1.5) / .5));                        /* si china a guardarla */
      if (s < 2.9) return [p, 0];
      if (s < 3.5) return [piega(p, dolce((s - 2.9) / .6) * 1.15), 0];          /* prende lo slancio */
      const q = lim((s - 3.5) / .62), alto = 2 * PR;
      if (q < 1) return [piega({ ...p, x: p.x + 120 * q, y: 396 - alto * q - 4 * q * (1 - q) * 62 }, 1.15 - Math.min(1, q * 3) * 1.5 + dolce(lim((q - .5) / .5)) * .5), CAM * dolce(q)];
      p.x = PX; const k = s - 4.12, giu = k < .16 ? k / .16 : 1 - Math.exp(-(k - .16) * 5) * Math.sin((k - .16) * 15) * .2;
      p.pk = 1 - (1 - PIATTA) * giu; p.y = 396 - alto * p.pk;
      return [piega(p, k < .16 ? .15 + k * 4 : .8 * Math.exp(-(k - .16) * 5)), CAM];
    }

    /* secondo tempo: prima cede la palla, poi la figura; alla fine tutto si rimonta */
    const T_PALLA = 6.3, T_FIGURA = T_PALLA + 2.1, T_MONTA = T_FIGURA + 2, T_FINE = T_MONTA + 3.1;
    const sopra = { ...INIZIO, x: PX, h: POSA.h + 14 }, alt = new Array(20).fill(0);
    const daRotta = telai({ ...sopra, pk: PIATTA }), aMeta = telai(ARRIVO);
    const punto = (m, b) => ({ x: m[0] * b.x + m[2] * b.y + m[4], y: m[1] * b.x + m[3] * b.y + m[5], r: Math.atan2(m[1], m[0]) });
    const pz = lista().filter(b => b.seg !== "fronte").map(b => ({ b, palla: b.seg === "palla", da: punto(daRotta[b.seg], b), a: punto(aMeta[b.seg], b) }));
    pz.sort((m, n) => n.palla - m.palla || n.da.y - m.da.y).forEach(q => {
      let k = Math.floor((q.palla ? (Math.random() + Math.random()) / 2 : (Math.random() + Math.random() + Math.random()) / 3) * 20);
      for (const j of [k - 1, k + 1, k - 2, k + 2]) if (alt[j] < alt[k]) k = j;
      q.da.x += CAM; q.x = 30 + k * 17 + Math.random() * 10; q.y = 395 - alt[k]; alt[k] += q.palla ? 3 : 6;
      q.r = (Math.random() - .5) * .8 + (Math.random() < .25 ? Math.PI / 2 : 0);
      q.s = q.palla ? 25 + Math.random() * 95 : 15 + Math.random() * 45; q.giri = q.s > 45 ? TAU : 0;
      q.t1 = q.palla ? T_PALLA + Math.random() * .08 : T_FIGURA + .35 + Math.random() * .3;
      q.t2 = T_MONTA + (396 - q.a.y) / 260 * 1.9 + Math.random() * .25;
    });
    const pezzo = (q, t) => {
      let x, y, r;
      if (t < q.t2) { const k = lim((t - q.t1) / (q.palla ? 1.05 : .9)); x = q.da.x + (q.x - q.da.x) * k; y = q.da.y + (q.y - q.da.y) * k * k - q.s * 4 * k * (1 - k); r = q.da.r + (q.r - q.da.r + q.giri) * k; }
      else { const k = dolce(lim((t - q.t2) / .75)); x = q.x + (q.a.x - q.x) * k; y = q.y + (q.a.y - q.y) * k - Math.sin(k * Math.PI) * 34; r = q.r + (q.a.r - q.r) * k; }
      ctx.save(); ctx.translate(x, y); ctx.rotate(r); blocco(ctx, q.b); ctx.restore();
    };

    let t0 = 0, id = 0, finito = false; const BUIO = 2.6;
    function passo(ora) {
      if (!t0) t0 = ora; const v = (ora - t0) / 1000, t = v - BUIO;
      ctx.clearRect(0, 0, 400, 420);
      if (t < T_PALLA) {
        /* buio, due accensioni incerte, poi la luce resta */
        ctx.globalAlpha = v < 1.1 ? 0 : v < 1.2 ? .5 : v < 1.8 ? 0 : v < 1.95 ? .75 : v < 2.3 ? .04 : 1;
        const [p, cam] = delitto(t - .5); ctx.save(); ctx.translate(cam, 0); ombre(p); sferaLiscia(ctx, p); lisce(ctx, p, 4); ctx.restore(); ctx.globalAlpha = 1;
      } else if (t < T_FINE) {
        const inPiedi = t < T_FIGURA + .35;
        if (inPiedi) { /* senza più appoggio, la figura ricade a terra e resta immobile */
          const g = lim((t - T_PALLA - .06) / .16), k = t - T_PALLA - .22, trema = t > T_FIGURA - .5 ? Math.sin(t * 70) * 1.3 : 0;
          const p = piega({ ...sopra, x: PX + trema, y: 396 - 2 * PR * PIATTA * (1 - g * g) }, k > 0 ? .5 * Math.exp(-k * 6) : 0), m = lim((t - T_FIGURA) / .3);
          ctx.save(); ctx.translate(CAM, 0); suolo(ctx, p); if (m < 1) lisce(ctx, p, 4);
          if (m > 0) { ctx.globalAlpha = m; const T = telai(p); for (const b of lista()) if (b.seg !== "palla" && b.seg !== "fronte") { ctx.save(); applica(ctx, T[b.seg]); ctx.translate(b.x, b.y); blocco(ctx, b); ctx.restore(); } ctx.globalAlpha = 1; }
          ctx.restore();
        }
        for (const q of pz) if (q.palla || !inPiedi) pezzo(q, t);
      } else {
        const s = t - T_FINE; quadro(girata(dolce(lim((s - .6) / .8)), lim((s - 1.6) / .5)));
        if (s > 2.3 && !finito) { finito = true; fatto(); return; }
      }
      id = requestAnimationFrame(passo);
    }
    id = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(id);
  }
  return { identikit, chiusura };
})();
