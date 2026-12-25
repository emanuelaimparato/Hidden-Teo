"use strict";
/* Tutta la grafica del fascicolo, disegnata in SVG. */
const svg = (w, h, c, et = "") => `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" ${et ? `role="img" aria-label="${et}"` : 'aria-hidden="true"'}>${c}</svg>`;
const STELLA = (x, y, r) => Array.from({ length: 10 }, (_, i) => {
  const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * .42 : r;
  return (x + k * Math.cos(a)).toFixed(1) + "," + (y + k * Math.sin(a)).toFixed(1);
}).join(" ");

/* materiali e luci, condivisi da tutti i disegni della pagina */
const MATERIALI = (() => {
  const lg = (id, st, d = 'x2="0" y2="1"') => `<linearGradient id="${id}" ${d}>${st.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a === undefined ? "" : ` stop-opacity="${a}"`}/>`).join("")}</linearGradient>`;
  const rg = (id, st, d = "") => lg(id, st, d).replace(/linearGradient/g, "radialGradient");
  const gr = (id, fr, ott, mat, seme = 5) => `<filter id="${id}" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="${fr}" numOctaves="${ott}" seed="${seme}"/><feColorMatrix values="${mat}"/><feComposite in2="SourceGraphic" operator="in" result="n"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="n"/></feMerge></filter>`;
  const sf = (id, d) => `<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${d}"/></filter>`;
  const bruno = "0 0 0 0 .09  0 0 0 0 .05  0 0 0 0 .02  2.6 0 0 0 -1.05", grigio = "0 0 0 0 .1  0 0 0 0 .1  0 0 0 0 .09  .85 0 0 0 -.33";
  return `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  ${gr("m-legno", ".010 .19", 4, bruno)}${gr("m-legnov", ".19 .010", 4, bruno, 9)}${gr("m-muro", ".028", 5, grigio, 3)}${gr("m-carta", ".024", 6, "0 0 0 0 .36  0 0 0 0 .3  0 0 0 0 .18  .8 0 0 0 -.28", 12)}${gr("m-tela", ".62", 2, "0 0 0 0 .12  0 0 0 0 .14  0 0 0 0 .15  .42 0 0 0 -.15", 2)}${gr("m-polvere", ".55", 3, "0 0 0 0 .9  0 0 0 0 .86  0 0 0 0 .77  2.4 0 0 0 -.95", 6)}${gr("m-video", ".85", 1, "0 0 0 0 .8  0 0 0 0 .8  0 0 0 0 .8  .95 0 0 0 -.42", 21)}
  ${sf("m-s1", 1.2)}${sf("m-s3", 3)}${sf("m-s6", 6)}
  ${lg("m-parete", [[0, "#59615c"], [.6, "#737b72"], [1, "#565d57"]])}${rg("m-angoli", [[.35, "#000", 0], [1, "#000", .5]], 'cx=".5" cy=".45" r=".75"')}
  ${lg("m-metallo", [[0, "#f2f4f4"], [.3, "#aab2b5"], [.52, "#5c6569"], [.72, "#c5cbcd"], [1, "#6d767a"]])}${lg("m-metalloo", [[0, "#6d767a"], [.22, "#eef1f1"], [.5, "#a9b1b4"], [.8, "#5c6569"], [1, "#878f93"]], 'x2="1"')}
  ${rg("m-guscio", [[0, "#e07d69"], [.55, "#a9493a"], [.86, "#7e2f25"], [1, "#4f1a14"]], 'cx=".36" cy=".28" r=".85"')}${rg("m-quadrante", [[0, "#f7f2e0"], [.75, "#e6dec4"], [1, "#b9ae90"]])}${lg("m-ottone", [[0, "#f7e3a6"], [.28, "#c39a45"], [.5, "#8a6423"], [.68, "#e0bf70"], [1, "#79571d"]], 'x2="1" y2="1"')}${lg("m-vetro", [[0, "#fff", .5], [.35, "#fff", .1], [.5, "#fff", 0]], 'x2=".75" y2="1"')}
  ${rg("m-nera", [[0, "#6d757a"], [.16, "#2b3034"], [.6, "#0b0c0e"], [.93, "#050506"], [1, "#2a2420"]], 'cx=".36" cy=".26" r=".82"')}${rg("m-avorio", [[0, "#fffdf3"], [.8, "#e5dfcd"], [1, "#b5ad97"]], 'cx=".4" cy=".35" r=".7"')}
  ${lg("m-lenzuolo", [[0, "#c9cfcd"], [.55, "#949d9d"], [1, "#5f6869"]])}${lg("m-foglio", [[0, "#f1ecda"], [.5, "#e6dfc8"], [1, "#d3cab0"]], 'x2="1" y2="1"')}${lg("m-stecca", [[0, "#dfe3dd"], [.55, "#9fa7a1"], [1, "#4d5552"]])}${lg("m-notte", [[0, "#1d3547"], [1, "#0b161d"]])}
  ${lg("m-costa", [[0, "#000", .5], [.3, "#fff", .22], [.6, "#000", 0], [1, "#000", .5]], 'x2="1"')}${lg("m-gamba", [[0, "#000", .55], [.35, "#fff", .1], [1, "#000", .6]], 'x2="1"')}${lg("m-buiogiu", [[0, "#000", 0], [1, "#000", .55]])}
  ${rg("m-palla", [[0, "#fff", .75], [.1, "#fff", .35], [.4, "#fff", .04], [.7, "#000", .16], [.94, "#000", .55], [1, "#000", .4]], 'cx=".35" cy=".26" r=".82"')}${lg("m-raggio", [[0, "#fff", .75], [1, "#fff", .1]])}${rg("m-pozza", [[0, "#fff", .85], [.65, "#fff", .5], [1, "#fff", 0]])}
  </defs></svg>`;
})();

const G = {
  orologio(x, y, r) {
    let t = ""; const pt = (a, k) => `${(x + Math.sin(a) * r * k).toFixed(2)} ${(y - Math.cos(a) * r * k).toFixed(2)}`;
    for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30; t += `<path d="M${pt(a, .8)}L${pt(a, i % 5 ? .775 : .73)}" stroke="#3a3a35" stroke-width="${r * (i % 5 ? .008 : .02)}"/>`; }
    for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6; t += `<text x="${x + Math.sin(a) * r * .6}" y="${y - Math.cos(a) * r * .6 + r * .07}" font-size="${r * .2}" text-anchor="middle" font-family="Georgia,serif" fill="#33332e">${i}</text>`; }
    const a = Math.PI / 6;
    return `<ellipse cx="${x + r * .1}" cy="${y + r * .16}" rx="${r}" ry="${r}" fill="#000" opacity=".5" filter="url(#m-s${r > 50 ? 6 : 3})"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#m-guscio)"/><circle cx="${x}" cy="${y}" r="${r * .9}" fill="none" stroke="#f0a794" stroke-opacity=".5" stroke-width="${r * .02}"/><circle cx="${x}" cy="${y}" r="${r * .84}" fill="#3c120d"/><circle cx="${x}" cy="${y}" r="${r * .82}" fill="url(#m-quadrante)"/>${t}
    <path d="M${pt(a, -.12)}L${pt(a + .13, .3)}L${pt(a, .47)}L${pt(a - .13, .3)}z" transform="translate(${r * .025} ${r * .04})" fill="#000" opacity=".28"/><path d="M${pt(a, -.12)}L${pt(a + .13, .3)}L${pt(a, .47)}L${pt(a - .13, .3)}z" fill="#1c1d1c"/>
    <circle cx="${x}" cy="${y}" r="${r * .075}" fill="url(#m-metallo)"/><path d="M${x - r * .045} ${y + r * .02}L${x + r * .045} ${y - r * .02}" stroke="#333" stroke-width="${r * .015}"/>
    <path d="M${x - r * .3} ${y + r * .38}q${r * .16} ${r * .1} ${r * .3} ${r * .02}M${x + r * .28} ${y + r * .2}l${r * .2} ${r * .1}" stroke="#8d8265" stroke-width="${r * .008}" fill="none" opacity=".7"/>
    <circle cx="${x}" cy="${y}" r="${r * .82}" fill="url(#m-vetro)"/><path d="M${pt(-1.15, .93)}A${r * .93} ${r * .93} 0 0 1 ${pt(-.15, .93)}" stroke="#fff" stroke-opacity=".45" stroke-width="${r * .035}" fill="none" stroke-linecap="round"/>`;
  },
  /* righe di testo; ciò che sta tra {} risalta appena */
  righe(x, y, passo, corpo, testo) {
    return `<g font-family="Caveat,Segoe Script,cursive" font-weight="500" font-size="${corpo}" fill="#46546f">${testo.map((q, i) => `<text x="${x + (i * 7 % 4)}" y="${y + i * passo}" transform="rotate(${(i * 5 % 3 - 1) * .25} ${x} ${y + i * passo})">${q.replace(/\{(.+?)\}/g, '<tspan fill="#1d2944">$1</tspan>')}</text>`).join("")}</g>`;
  },
  foglio(det) {
    let l = ""; for (let i = 0; i < 12; i++) l += `M0 ${40 + i * 17.4}h300`;
    return `<path d="M4 6l296-2 3 222-60 3-90-2-150 3z" fill="#000" opacity=".5" filter="url(#m-s3)"/><path d="M0 0h300l-1 60 2 80-2 82-34 2-30-3-42 4-50-3-46 3-52-4-44 3-3-90 2-70z" fill="url(#m-foglio)"${det ? ' filter="url(#m-carta)"' : ""}/>
    <path d="${l}" stroke="#7f9db0" stroke-width=".8" opacity=".6"/><path d="M26 0v223" stroke="#bd6a63" stroke-width=".9" opacity=".65"/><g fill="#3d3a33"><circle cx="11" cy="40" r="4"/><circle cx="11" cy="112" r="4"/><circle cx="11" cy="184" r="4"/></g>
    ${det ? G.righe(32, 36, 17.4, 17.6, G.TESTI.biglietto) : `<path d="${Array.from({ length: 10 }, (_, i) => `M32 ${34 + i * 17.4}q8-6 16 0t16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0${i % 3 ? " 16 0 16 0 16 0" : ""}`).join("")}" stroke="#46546f" stroke-width="3" fill="none"/>`}
    <path d="M0 74q150-5 300 2M151 0q-5 110 2 224" stroke="#8b8268" stroke-width="1.6" opacity=".4" fill="none"/><path d="M0 76q150-5 300 2M153 0q-5 110 2 224" stroke="#fff" stroke-width="1.400" opacity=".5" fill="none"/>
    <circle cx="256" cy="184" r="27" fill="none" stroke="#7a5227" stroke-width="3.500" opacity=".26"/><circle cx="257" cy="185" r="24.500" fill="none" stroke="#7a5227" stroke-width="1" opacity=".3"/>
    <path d="M300 224l-26-1q12-10 26-26z" fill="#c3b999"/><path d="M118 -12l66 3-1 20-64-2z" fill="#d9cf9f" opacity=".72"/><path d="M118-12l3 5-3 5 2 5-1 6" stroke="#fff" stroke-opacity=".5" fill="none"/>`;
  },
  TESTI: {
    biglietto: ["Per chi prende servizio dopo di me.", "Le chiavi sono al solito posto. Il registro", "non va portato fuori. Non spostare nulla", "dal tavolo, nemmeno per pulire. {In archivio}", "{si legge sempre dall’alto verso il basso}: chi", "fa di testa sua sbaglia fascicolo. La finestra", "resta chiusa. Se di notte vedi muoversi", "qualcosa, scrivi l’ora e non avvicinarti.", "", "Io mi sono avvicinato."]
  },
  /* stampa: grana e usura, solo nell'ingrandimento */
  grana(id, w, h, o) { return `<filter id="${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .48  0 0 0 1.4 -.45"/></filter><rect width="${w}" height="${h}" filter="url(#${id})" opacity="${o}"/>`; },
  barre(x, y, w, h) { let d = "", p = 0; for (let i = 0; p < w - 3; i++) { const l = [1, 2, 1, 3, 1, 1, 2][i * 5 % 7]; d += `M${x + p + l / 2} ${y}v${i % 9 ? h : h + 4}`; p += l + [1, 2, 1, 1, 3][i * 3 % 5]; } return `<path d="${d}" stroke="#17191a" stroke-width="1.3"/>`; },
  copertina(det) {
    const sr = 'font-family="Georgia,Times New Roman,serif"', ti = 'font-family="Barlow Condensed,Arial Narrow,sans-serif" font-weight="600"';
    const righe = (x, y, p, c, t, a = "start", o = .92) => t.map((q, i) => `<text x="${x}" y="${y + i * p}" font-size="${c}" text-anchor="${a}" opacity="${o}">${q}</text>`).join("");
    return `<defs><linearGradient id="cv1" x2="0" y2="1"><stop offset="0" stop-color="#12343b"/><stop offset=".62" stop-color="#2b5552"/><stop offset="1" stop-color="#0f2529"/></linearGradient><linearGradient id="cv2"><stop offset="0" stop-color="#000" stop-opacity=".5"/><stop offset=".035" stop-color="#fff" stop-opacity=".2"/><stop offset=".07" stop-color="#000" stop-opacity=".16"/><stop offset=".16" stop-color="#fff" stop-opacity="0"/><stop offset=".55" stop-color="#fff" stop-opacity=".09"/><stop offset=".72" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient><radialGradient id="cv3"><stop offset="0" stop-color="#d9e6d8" stop-opacity=".6"/><stop offset="1" stop-color="#d9e6d8" stop-opacity="0"/></radialGradient></defs>
    <path d="M4 5h297v388H8z" fill="#b9b4a3"/><path d="M3 3h297v388H6z" fill="#e2ddcd"/><path d="M302 9v382M300.500 6v386" stroke="#a5a08f" stroke-width=".8"/>
    <g><rect width="298" height="388" fill="url(#cv1)"/><rect y="292" width="298" height="96" fill="#3b2a20"/><path d="M0 306h298M0 326h298M0 352h298M60 292L20 388M120 292l-14 96M180 292l14 96M240 292l42 96" stroke="#1f150f" stroke-width="1.4"/>
    <rect x="98" y="112" width="104" height="130" fill="#0b2026"/><rect x="104" y="118" width="92" height="118" fill="#87a8a4"/><circle cx="168" cy="146" r="13" fill="#f0eedc"/><path d="M104 206q22-22 40-6t52-10v46h-92z" fill="#3e6663"/><path d="M150 118v118M104 176h92" stroke="#0b2026" stroke-width="5"/>
    <path d="M86 100h26q-2 70-18 178H76q14-90 10-178zM214 100h-26q2 70 18 178h18q-14-90-10-178z" fill="#8f3f34"/><path d="M96 102q0 80-11 174M104 102q-1 70-9 130M204 102q0 80 11 174M196 102q1 70 9 130" stroke="#5f261f" stroke-width="2" fill="none"/><path d="M78 100h144" stroke="#c4a566" stroke-width="4"/>
    <path d="M104 292h92l34 96H70z" fill="#c9d8c6" opacity=".17"/><ellipse cx="150" cy="180" rx="120" ry="110" fill="url(#cv3)"/>
    <path d="M112 252q-2-44 36-45t36 45l10 2v52h-92v-52z" fill="#a98436"/><path d="M122 254q0-36 26-36t26 36v22h-52z" fill="#c39c48"/><path d="M118 276h60v16h-60z" fill="#d1ab58"/><path d="M106 306v10M188 306v10" stroke="#20150e" stroke-width="6"/><path d="M102 254q12-8 16 4v48h-16zM194 254q-12-8-16 4v48h16z" fill="#8c6b28"/>
    <ellipse cx="226" cy="282" rx="25" ry="7" fill="#5d4029"/><path d="M226 286v36M212 326l14-8 14 8" stroke="#3d2817" stroke-width="4" fill="none"/><path d="M219 280v-13h13v13q-6 4-13 0z" fill="#dfe9e2" opacity=".65"/>
    <rect width="298" height="96" fill="#0e2a30" opacity=".5"/>
    <g fill="#f3ecd9"><g ${sr}>${righe(14, 14, 0, 8.6, ["Mensile per la famiglia: arredamento, racconti, economia domestica, posta"])}</g><text x="12" y="65" ${ti} font-size="60" textLength="274" lengthAdjust="spacingAndGlyphs" fill="#f1e4bd">VITA DI CASA</text>
    <g ${sr}><text x="14" y="83" font-size="10.500" fill="#c9cdbf">Anno terzo, numero <tspan fill="#fffdf2">9</tspan>, dicembre. Lire tremila</text>
    ${righe(12, 126, 23, 23, ["Una", "stanza", "chiusa"], "start", 1)}${righe(12, 188, 12, 9.4, ["Nessuno dentro,", "la polvere mossa.", "Il racconto", "del mese"])}
    ${righe(287, 122, 17, 16, ["Colpi", "sul tavolo"], "end", 1)}${righe(287, 155, 12, 9.4, ["Un lettore li sente", "ogni notte.", "L’esperto:", "«Il legno non", "torna indietro»"], "end")}
    ${righe(287, 230, 12, 9.4, ["Tappeti: perché", "è meglio lasciarli", "dove sono"], "end")}</g></g>
    <path d="M0 318h178l-7 18 7 18H0z" fill="#e0c063"/><g fill="#1a2426"><text x="12" y="334" ${ti} font-size="16">LE TENDE SI PORTANO CORTE</text><text x="12" y="347" ${sr} font-size="9.2">E chi guarda da fuori, ringrazia</text></g>
    <g fill="#f3ecd9" ${sr}>${righe(12, 254, 12, 9.4, ["Come capire", "se qualcuno", "ha spostato", "gli oggetti", "al posto vostro"])}${righe(12, 366, 12, 8.8, ["In regalo il calendario delle pulizie.", "Ricette semplici per chi resta sveglio"])}</g>
    <rect x="212" y="334" width="76" height="45" fill="#f4f1e6"/>${G.barre(219, 339, 62, 28)}<text x="250" y="377" text-anchor="middle" font-family="Courier Prime,monospace" font-size="6.500" fill="#33393a">copia per la sala</text>
    <path d="M298 0v26q-12-5-20-26z" fill="#d8d2c0"/><path d="M278 0q8 21 20 26" stroke="#0005" fill="none"/><path d="M262 388q22-8 36-30M0 372q9 5 14 16M40 0q-6 60 3 130" stroke="#fff" stroke-opacity=".2" fill="none"/><path d="M0 0v388M298 40v330" stroke="#e9e3d2" stroke-opacity=".45" stroke-width="1.500"/><rect width="298" height="388" fill="url(#cv2)"/></g>${det ? G.grana("cvg", 298, 388, .2) : ""}`;
  },
  rivista(x, y, w) { return `<g transform="translate(${x} ${y}) scale(${w / 300})">${G.copertina(false)}</g>`; },
  otto(x, y, r) {
    return `<ellipse cx="${x + r * .12}" cy="${y + r * .93}" rx="${r * 1.05}" ry="${r * .2}" fill="#000" opacity=".6" filter="url(#m-s${r > 40 ? 6 : 1})"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#m-nera)"/>
    <ellipse cx="${x + r * .06}" cy="${y + r * .02}" rx="${r * .47}" ry="${r * .49}" fill="url(#m-avorio)"/><text x="${x + r * .06}" y="${y + r * .25}" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="${r * .64}" fill="#131415">8</text>
    <path d="M${x - r * .62} ${y - r * .36}q${r * .08}-${r * .34} ${r * .4}-${r * .46}l${r * .1} ${r * .17}q-${r * .28} ${r * .1}-${r * .34} ${r * .36}z" fill="#fff" opacity=".62"/><path d="M${x - r * .5} ${y - r * .62}l${r * .16} ${r * .17}" stroke="#16181a" stroke-width="${r * .035}"/>
    <path d="M${x + r * .3} ${y + r * .88}A${r * .93} ${r * .93} 0 0 0 ${x + r * .88} ${y + r * .3}" stroke="#a8805a" stroke-width="${r * .05}" fill="none" opacity=".55" stroke-linecap="round"/><path d="M${x - r * .3} ${y + r * .6}l${r * .26} ${r * .1}M${x + r * .6} ${y - r * .3}l${r * .1} ${r * .2}" stroke="#fff" stroke-opacity=".16" stroke-width="${r * .012}"/>`;
  },
  tessera(det) {
    const mo = 'font-family="Courier Prime,Courier New,monospace"', sa = 'font-family="Barlow,Arial,sans-serif"';
    let gu = ""; for (let i = 0; i < 13; i++) gu += `M10 ${84 + i * 11}q36 -22 75 0t75 0t75 0t75 0`;
    const campo = (x, y, n, v) => `<text x="${x}" y="${y}" ${sa} font-size="7.600" fill="#4f6468">${n}</text><text x="${x}" y="${y + 12.500}" ${mo} font-size="12" fill="#434a4b">${v}</text>`;
    return `<defs><linearGradient id="te1" x2="1" y2="1"><stop offset="0" stop-color="#eeece2"/><stop offset="1" stop-color="#cfd3c9"/></linearGradient><linearGradient id="te2" x2="1" y2=".7"><stop offset=".18" stop-color="#fff" stop-opacity="0"/><stop offset=".3" stop-color="#fff" stop-opacity=".34"/><stop offset=".36" stop-color="#fff" stop-opacity=".05"/><stop offset=".42" stop-color="#fff" stop-opacity=".2"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient><linearGradient id="te3" x2="0" y2="1"><stop offset="0" stop-color="#e7eaea"/><stop offset=".5" stop-color="#8b9395"/><stop offset="1" stop-color="#c9cecf"/></linearGradient><clipPath id="te4"><rect x="20" y="82" width="68" height="84"/></clipPath></defs>
    <rect x="5" y="31" width="314" height="218" rx="13" fill="#000" opacity=".35"/><rect x="2" y="26" width="314" height="218" rx="13" fill="#dfe6e4" opacity=".62"/>
    <rect x="9" y="33" width="300" height="204" rx="8" fill="url(#te1)"/><path d="${gu}" fill="none" stroke="#7fa3a5" stroke-width=".6" opacity=".5"/>
    <path d="M9 72V41q0-8 8-8h284q8 0 8 8v31z" fill="#2f5960"/><path d="M9 72h300v3H9z" fill="#b99a4d"/>
    <path d="M22 41h17v12q0 9-8.500 13Q22 62 22 53z" fill="none" stroke="#e6e2d2" stroke-width="1.800"/><path d="M26 50h9M30.500 45v14" stroke="#e6e2d2" stroke-width="1.600"/>
    <text x="47" y="51" font-family="Barlow Condensed,Arial Narrow,sans-serif" font-weight="600" font-size="16" fill="#f0ede0">SERVIZIO DI CUSTODIA NOTTURNA</text><text x="47" y="64" ${sa} font-size="8.600" fill="#cbd8d6">Tesserino personale di riconoscimento, non cedibile</text>
    <rect x="17" y="79" width="74" height="90" fill="#f5f3ea" stroke="#9ba5a3" stroke-width=".7"/><g clip-path="url(#te4)"><rect x="20" y="82" width="68" height="84" fill="#93a4a5"/><path d="M22 168q3-32 32-32t32 32z" fill="#333f45"/><path d="M46 126h16v14q-8 7-16 0z" fill="#ad8f7b"/><ellipse cx="54" cy="115" rx="15" ry="19" fill="#c1a28c"/><path d="M38 115q-3-25 17-24 19 0 15 24-4-13-15-13T38 115z" fill="#2e2826"/><g stroke="#ecebe2" fill="none" stroke-linecap="round"><path d="M34 100l40 22M37 121l36-19M36 109l38 5M40 128l30-25M36 116l37 12M44 98l22 34M64 97l-22 34M37 105l36 18" stroke-width="3.400"/><path d="M32 111l44-7M35 126l42-14M50 94l6 42" stroke-width="1.500"/></g></g>
    ${campo(101, 87, "Nome e cognome", "")}<path d="M101 98h112" stroke="#5a6263" stroke-width="7" opacity=".45"/><path d="M99 94l116 6M100 101l114-8M103 91l108 12M99 98h117M108 103l100-13" stroke="#edebe1" stroke-width="2.200"/>
    ${campo(101, 113, "Reparto", "Custodia oggetti")}${campo(101, 139, "Turno", "Notte")}<g>${campo(160, 139, "Interno", '<tspan fill="#1b1f20">6</tspan>')}</g>${campo(205, 139, "Piano", "Terra")}
    ${campo(229, 87, "Rilasciato da", "Portineria")}${campo(229, 113, "Validità", "")}<text x="229" y="125.500" ${mo} font-size="10" fill="#434a4b">fino a revoca</text>
    <g fill="none" stroke="#7c3440" opacity=".62" transform="rotate(-14 268 160)"><circle cx="268" cy="160" r="22" stroke-width="2"/><circle cx="268" cy="160" r="15" stroke-width=".9"/><path d="M256 156h24M258 161h20M261 166h14" stroke-width="1.700"/></g>
    <path d="M104 169q8-15 11-3t9-7q3-6 5 4t9-5 8 3q12-10 15 0 6-5 11 1h30" fill="none" stroke="#26365c" stroke-width="1.300"/><path d="M101 172h112" stroke="#7d8786" stroke-width=".6"/><text x="101" y="180" ${sa} font-size="7" fill="#4f6468">Firma del titolare</text>
    <g ${sa} font-size="7.900" fill="#5c6869">${["Il titolare è autorizzato a restare nella stanza anche a luci spente. In caso di", "smarrimento avvisare la portineria. In caso di rumori non avvisare nessuno e", "attendere il mattino. Chi trova questo tesserino è pregato di non rispondere", "alle domande di chi lo ha perso."].map((q, i) => `<text x="18" y="${193 + i * 10}">${q}</text>`).join("")}</g>${G.barre(203, 217, 92, 13)}
    <path d="M40 236l70-90M150 60l60 52M236 212l50-34M22 178l40 10M120 226l44-16" stroke="#fff" stroke-width=".8" opacity=".6"/><rect x="2" y="26" width="314" height="218" rx="13" fill="url(#te2)"/><rect x="2.500" y="26.500" width="313" height="217" rx="13" fill="none" stroke="#fff" stroke-opacity=".5"/>
    <rect x="136" y="30" width="46" height="8" rx="4" fill="#22292b"/><path d="M147 34V12q0-8 12-8t12 8v22" fill="none" stroke="url(#te3)" stroke-width="7"/><rect x="142" y="7" width="34" height="13" rx="3" fill="url(#te3)"/><circle cx="159" cy="13.500" r="3" fill="#6b7375"/>${det ? `<g transform="translate(9 75)" opacity=".8">${G.grana("teg", 300, 162, .16)}</g>` : ""}`;
  },
  tesserino(x, y, w, rot = 0) { return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${w / 320}) translate(-160 -130)">${G.tessera(false)}</g>`; },
  molla(x, y, w, rot = 0) {
    const n = 9, p = w / (n + 1), h = w * .15, sp = w * .034; let d = "", a = "";
    for (let i = 0; i < n; i++) { const X = -w / 2 + p * (i + .5); d += `M${X + p * .5} ${-h}Q${X + p * 1.05} 0 ${X + p * .9} ${h}`; a += `M${X} ${h}C${X - p * .7} ${h * .4} ${X - p * .2} ${-h * 1.3} ${X + p * .5} ${-h}`; }
    const u = `M${-w / 2 + p * .5} ${h}q${-p * .9} ${-h * .3} ${-p * 1.1} ${h * .5}`;
    return `<g transform="translate(${x} ${y}) rotate(${rot})" fill="none" stroke-linecap="round"><path d="${d}${a}${u}" transform="translate(${w * .02} ${h * .7})" stroke="#000" stroke-width="${sp * 1.3}" opacity=".5" filter="url(#m-s${w > 90 ? 3 : 1})"/><path d="${d}" stroke="#4b5458" stroke-width="${sp}"/><path d="${a}${u}" stroke="#6d777b" stroke-width="${sp * 1.15}"/><path d="${a}${u}" stroke="#c9d0d2" stroke-width="${sp * .62}"/><path d="${a}" transform="translate(${-sp * .16} 0)" stroke="#fff" stroke-width="${sp * .2}" opacity=".9"/></g>`;
  },
  /* telo sulla sagoma: volume e pieghe */
  telo() {
    return `<ellipse cx="0" cy="0" rx="146" ry="80" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="7" transform="translate(2 3)"/><ellipse rx="146" ry="80" fill="none" stroke="#ddd9cb" stroke-width="6.500" stroke-dasharray="58 3 34 2"/><ellipse rx="146" ry="78.500" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.200"/>
    <path d="M-124 18q8-56 66-62 50-26 98-4 74-4 90 50 8 36-38 46-56 20-108 8-72 14-98-12-14-10-10-26z" fill="#000" opacity=".6" filter="url(#m-s6)" transform="translate(5 9)"/>
    <path d="M-126 16q6-54 64-60 14-12 40-13t58 9q40-6 66 10 24 14 29 42 6 26-22 36-14 10-34 8-22 10-44 8-26 6-46-2-24 8-50 2-36 2-52-14-12-10-9-26z" fill="url(#m-lenzuolo)" filter="url(#m-tela)"/>
    <g fill="#20292a" opacity=".42" filter="url(#m-s3)"><path d="M-122 20q30-30 74-34-34 18-46 52zM-40 46q4-44 40-72-14 40-8 80zM44 52q-6-46 14-78 6 40 22 74zM122 24q-24-24-62-36 26 22 34 54z"/></g>
    <g fill="#f3f6f3" opacity=".6" filter="url(#m-s3)"><path d="M-104 30q18-34 60-46-24 24-30 58zM-8 52q-6-44 22-76-2 40 14 76zM80 48q-16-40-14-66 14 30 34 58z"/></g>
    <g fill="none" stroke-linecap="round"><g stroke="#2b3435" stroke-width="2.500" opacity=".5" filter="url(#m-s1)"><path d="M-114 22q28-28 62-34M-34 48q2-42 34-70M50 50q-4-42 10-72M112 22q-22-20-48-32M-64-34q22 2 34 12M30-42q12 8 32 12"/></g><path d="M-124 18q2 18 14 24 18 14 50 11M34 58q22 0 40-8 24 2 36-8" stroke="#394243" stroke-width="1.500" opacity=".7"/></g>`;
  },
  scena() {
    const orlo = [-60, 0, 46, 92, 138, 184, 230, 276, 322, 368, 414, 470], giu = v => 200 + (v - 200) * 1.75, legni = ["#7a5c40", "#6b4f36", "#83654a", "#725339", "#614730"];
    let assi = ""; for (let i = 0; i < orlo.length - 1; i++) { const a = orlo[i], b = orlo[i + 1]; assi += `<path d="M${a} 388H${b}L${giu(b)} 560H${giu(a)}z" fill="${legni[i * 3 % 5]}"/>`; }
    const fughe = orlo.map((a, i) => `M${a} 388L${giu(a)} 560` + (i % 2 ? `M${a + (giu(a) - a) * .4} 457h${46 * 1.3}` : `M${a + (giu(a) - a) * .75} 517h${46 * 1.56}`)).join("");
    const libro = (x, y, w, h, c, o = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.500" fill="${c}"/><path d="M${x + 1} ${y + 8}h${w - 2}M${x + 1} ${y + 11}h${w - 2}M${x + 1} ${y + h - 9}h${w - 2}" stroke="#d8c48c" stroke-width=".8" opacity=".75"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#m-costa)"/>${o}`;
    let stecche = ""; for (let i = 0; i < 9; i++) stecche += `<rect x="37" y="${157 + i * 11.6}" width="104" height="8.400" fill="url(#m-stecca)"/>`;
    const gamba = (x, w, h) => `<path d="M${x} 352h${w}l-2 ${h}h${-w + 4}z" fill="#4a3322" filter="url(#m-legnov)"/><path d="M${x} 352h${w}l-2 ${h}h${-w + 4}z" fill="url(#m-gamba)"/>`;
    return svg(400, 560, `
    <rect width="400" height="388" fill="url(#m-parete)" filter="url(#m-muro)"/><path d="M196 0q-6 40 6 66t-4 44 10 30M362 96q-10 18-2 34" stroke="#2c312e" stroke-width=".9" fill="none" opacity=".65"/>
    <rect y="280" width="400" height="92" fill="#4c5650"/><path d="M0 279h400" stroke="#8f978c" stroke-width="4"/><path d="M0 282.500h400" stroke="#1d2220" stroke-width="1.500"/><path d="M${[0, 80, 160, 240, 320].map(q => `${q + 10} 294h60v68h-60z`).join("M")}" fill="#465049" stroke="#2b322e" stroke-width="1.500"/>
    <rect y="368" width="400" height="20" fill="#394039"/><path d="M0 369h400" stroke="#7d867c" stroke-width="2"/><path d="M0 387h400" stroke="#0d0f0e" stroke-width="3"/>
    <g filter="url(#m-legnov)">${assi}</g><path d="${fughe}" stroke="#1c120a" stroke-width="1.800" opacity=".85"/><path d="M0 388h400v40H0z" fill="#000" opacity=".25" filter="url(#m-s6)"/>
    <rect x="32" y="154" width="122" height="126" fill="#000" opacity=".5" filter="url(#m-s6)"/><rect x="27" y="146" width="124" height="124" fill="#8d8f80" filter="url(#m-legno)"/><path d="M27 146h124v124H27z" fill="none" stroke="#c0c2b2" stroke-width="1.500"/><rect x="36" y="155" width="106" height="106" fill="url(#m-notte)"/><circle cx="112" cy="176" r="9" fill="#cfd9d2" opacity=".5" filter="url(#m-s1)"/>${stecche}<path d="M58 155v106M120 155v106" stroke="#d6dad0" stroke-width="1"/><path d="M132 155v70" stroke="#c9ccbf" stroke-width="1"/><path d="M130 225h4l1 9h-6z" fill="#c9ccbf"/><rect x="34" y="151" width="110" height="7" rx="1" fill="#aab0a8"/><path d="M20 270h138l4 10H16z" fill="#a0a292" filter="url(#m-legno)"/><path d="M16 280h146v3H16z" fill="#33382f"/>
    <g transform="translate(43 50) rotate(-3) scale(.232)">${G.foglio(false)}</g>
    ${G.orologio(288, 62, 34)}
    <rect x="222" y="238" width="160" height="16" fill="#000" opacity=".55" filter="url(#m-s3)"/>
    ${libro(228, 170, 14, 56, "#7c3b2c")}${libro(242, 178, 11, 48, "#2f4a5c")}${libro(253, 165, 15, 61, "#6d6a3d")}<g transform="rotate(7 276 226)">${libro(271, 174, 9, 52, "#4d2f45")}</g>
    ${G.rivista(294, 157, 53)}
    <path d="M216 226h166v3H216z" fill="#a37b52" filter="url(#m-legno)"/><path d="M216 229h166v8H216z" fill="#5b3f28" filter="url(#m-legno)"/><path d="M232 237h7v16q-6-2-7-12zM361 237h7v12q-1 6-7 6z" fill="#20160e"/>
    <path d="M28 432h318l20 18H14z" fill="#000" opacity=".55" filter="url(#m-s6)"/>${gamba(80, 9, 68)}${gamba(288, 9, 68)}
    <path d="M58 290h252l30 56H28z" fill="#96714c" filter="url(#m-legno)"/><path d="M58 290h252l30 56H28z" fill="#b9ac95" opacity=".3" filter="url(#m-polvere)"/><path d="M58 290.500h252" stroke="#d4b48a" stroke-width="1.500" opacity=".7"/>
    <path d="M28 346h312v5H28z" fill="#b98f62" filter="url(#m-legno)"/><path d="M36 351h296v17H36z" fill="#553923" filter="url(#m-legno)"/><path d="M36 351h296v7H36z" fill="#000" opacity=".4"/><path d="M136 354h96v12h-96z" fill="none" stroke="#1e130b" stroke-width="1.500"/><circle cx="184" cy="360" r="3.500" fill="url(#m-metallo)"/>
    ${gamba(44, 13, 92)}${gamba(312, 13, 92)}
    <ellipse cx="228" cy="320" rx="38" ry="13.500" fill="#d6cab3" opacity=".6" filter="url(#m-s1)"/><ellipse cx="228" cy="320" rx="35" ry="12" fill="#77563a" filter="url(#m-legno)"/>
    ${G.otto(98, 309, 19)}
    <g transform="translate(150 470) scale(.75 .54)">${G.telo()}</g>
    ${G.molla(342, 438, 42, -20)}
    ${G.tesserino(312, 517, 64, -9)}<rect width="400" height="560" fill="url(#m-angoli)"/>`);
  },
  dettaglio(id) {
    const f = c => svg(320, 220, c);
    return {
      orologio: () => f(`<rect width="320" height="220" fill="url(#m-parete)" filter="url(#m-muro)"/>${G.orologio(160, 108, 94)}<rect width="320" height="220" fill="url(#m-angoli)"/>`),
      rivista: () => svg(320, 408, `<rect width="320" height="408" fill="#6d4e33" filter="url(#m-legno)"/><path d="M14 14h302v394H18z" fill="#000" opacity=".4"/><g transform="translate(9 8)">${G.copertina(true)}</g>`, "Copertina di rivista illustrata. Anno terzo, numero 9, dicembre"),
      palla: () => f(`<rect width="320" height="220" fill="#96714c" filter="url(#m-legno)"/><rect width="320" height="220" fill="#b9ac95" opacity=".22" filter="url(#m-polvere)"/><rect width="320" height="220" fill="url(#m-angoli)"/>${G.otto(160, 106, 84)}`),
      tesserino: () => svg(320, 256, `<rect width="320" height="256" fill="#6b4f36" filter="url(#m-legno)"/><path d="M0 60h320M0 164h320" stroke="#1c120a" stroke-width="2.500"/>${G.tessera(true)}`, "Tesserino plastificato con nome e fotografia raschiati. Interno 6"),
      biglietto: () => svg(320, 256, `<rect width="320" height="256" fill="url(#m-parete)" filter="url(#m-muro)"/><g transform="translate(10 20) rotate(-1 150 110)">${G.foglio(true)}</g>`, "Foglio scritto a mano: " + G.TESTI.biglietto.join(" ").replace(/[{}]/g, "")),
      impronta: () => f(`<rect width="320" height="220" fill="#8d6845" filter="url(#m-legno)"/><rect width="320" height="220" fill="#b3a58d" opacity=".78" filter="url(#m-polvere)"/><circle cx="160" cy="110" r="84" fill="none" stroke="#ece2cd" stroke-width="7" opacity=".75" filter="url(#m-s3)"/><circle cx="160" cy="110" r="81" fill="#7d5a3b" filter="url(#m-legno)"/><circle cx="160" cy="110" r="81" fill="none" stroke="#2c1c10" stroke-opacity=".5" stroke-width="2"/><circle cx="160" cy="110" r="72" fill="none" stroke="#c7b697" stroke-opacity=".28" stroke-width="1.500" stroke-dasharray="40 9 70 14"/><path d="M36 40q20 6 34 24M270 176q14 4 26 18M20 150q12-2 22 6" stroke="#6b4d31" stroke-width="5" opacity=".5" stroke-linecap="round" fill="none" filter="url(#m-s1)"/><rect width="320" height="220" fill="url(#m-angoli)"/>`),
      molla: () => f(`<rect width="320" height="220" fill="#775a3e" filter="url(#m-legno)"/><path d="M0 58h320M0 156h320" stroke="#1c120a" stroke-width="3"/><path d="M0 60.500h320M0 158.500h320" stroke="#b08a62" stroke-opacity=".4"/>${G.molla(164, 108, 210, -12)}<rect width="320" height="220" fill="url(#m-angoli)"/>`),
      sagoma: () => f(`<rect width="320" height="220" fill="#775a3e" filter="url(#m-legno)"/><path d="M0 40h320M0 110h320M0 182h320" stroke="#1c120a" stroke-width="2.500"/><g transform="translate(160 110)">${G.telo()}</g><rect width="320" height="220" fill="url(#m-angoli)"/>`)
    }[id]();
  },
  testimone(n) {
    const c = ["#8a6a4c", "#6d7683", "#41798d"][n];
    return svg(40, 40, `<defs><clipPath id="tt${n}"><circle cx="20" cy="20" r="20"/></clipPath></defs><g clip-path="url(#tt${n})"><rect width="40" height="40" fill="#22282c"/><g filter="url(#m-s3)"><rect width="40" height="40" fill="${c}" opacity=".5"/><path d="M4 42q2-17 16-17t16 17z" fill="${c}"/><ellipse cx="20" cy="16" rx="8" ry="9" fill="#c3b3a1"/></g><rect y="11" width="40" height="7" fill="#0a0b0c"/></g>`);
  },
  tinte: { rosso: "#c93a2e", giallo: "#f2c52e", verde: "#3f8d56", blu: "#245fb0", bianco: "#eceae3", nero: "#25282b" },
  forme: {
    persona: `<path d="M150 22a34 34 0 0 1 17 63q50 8 57 62l8 113H68l8-113q7-54 57-62a34 34 0 0 1 17-63z"/>`,
    cassa: `<rect x="38" y="78" width="224" height="146" rx="4"/>`,
    sfera: `<circle cx="150" cy="142" r="112"/>`,
    cono: `<path d="M150 24L258 250Q150 280 42 250z"/>`,
    capsula: `<rect x="86" y="22" width="128" height="240" rx="64"/>`
  },
  fotofit(s, et = "Fotofit in composizione") {
    const f = s.forma || "persona", c = G.tinte, sim = c[s.tintaSimbolo] || "#8b9296";
    const seg = {
      stella: `<polygon points="${STELLA(150, 104, 44)}"/>`,
      cuore: `<path d="M150 142q-46-32-38-58 14-24 38 0 24-24 38 0 8 26-38 58z"/>`,
      croce: `<path d="M138 66h24v26h26v24h-26v26h-24v-26h-26V92h26z"/>`,
      fulmine: `<path d="M160 62l-40 48h24l-10 38 44-52h-26z"/>`
    }[s.simbolo] || "";
    const tondo = f === "sfera";
    return svg(300, 285, `<defs><clipPath id="ff">${G.forme[f]}</clipPath></defs>
    <path d="M0 40h300M0 90h300M0 140h300M0 190h300M0 240h300" stroke="#59626a" stroke-width=".8"/><ellipse cx="158" cy="${tondo ? 256 : 264}" rx="96" ry="13" fill="#000" opacity=".6" filter="url(#m-s6)"/>
    <g clip-path="url(#ff)"><g filter="url(#m-tela)"><rect width="300" height="285" fill="${c[s.fondo] || "#6c7377"}"/>${s.fascia ? `<path d="M0 162q150 34 300 0v44q-150 34-300 0z" fill="${c[s.fascia]}"/><path d="M0 162q150 34 300 0M0 206q150 34 300 0" stroke="#000" stroke-opacity=".28" stroke-width="1.600" fill="none"/>` : ""}<g fill="${sim}">${seg}</g></g>
    ${tondo ? `<path d="M150 30q-56 112 0 224" stroke="#000" stroke-opacity=".16" stroke-width="1.500" fill="none"/><circle cx="150" cy="142" r="112" fill="url(#m-palla)"/><ellipse cx="106" cy="76" rx="27" ry="15" fill="#fff" opacity=".5" transform="rotate(-38 106 76)" filter="url(#m-s3)"/>` : `<rect width="300" height="285" fill="url(#m-palla)" opacity=".8"/>`}</g>`, et);
  },
  fotogramma(n) {
    const id = "k" + n;
    const luce = (ax, ay, x, y, rx, ry, o = .5) => `<path d="M${ax - 4} ${ay}L${x - rx} ${y}A${rx} ${ry} 0 0 0 ${x + rx} ${y}L${ax + 4} ${ay}z" fill="url(#m-raggio)" opacity="${o * .85}" filter="url(#m-s1)"/><ellipse cx="${x}" cy="${y}" rx="${rx * 1.12}" ry="${ry * 1.15}" fill="url(#m-pozza)" opacity="${Math.min(1, o * 1.5)}"/>`;
    const ombra = (x, y, rx, ry, o = .92) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#040404" opacity="${o}" filter="url(#${id}b)"/>`;
    const palla = (t = "", l = "#a8a8a8") => `<g transform="translate(128 84) ${t}"><circle r="21" fill="${l}"/><path d="M-20.400 5Q0 12 20.400 5L18 11Q0 19-18 11z" fill="#454545"/><polygon points="${STELLA(0, -7, 9)}" fill="#595959"/><circle r="21" fill="url(#m-palla)"/></g>`;
    const base = `<ellipse cx="130" cy="105" rx="24" ry="5" fill="#000" opacity=".75" filter="url(#m-s1)"/>`;
    const c = {
      1: base + palla("", "#5a5a5a") + '<rect width="200" height="130" fill="#000" opacity=".35"/>',
      2: luce(-14, 6, 22, 100, 40, 14) + base + palla("", "#767676"),
      3: luce(48, 12, 104, 104, 22, 8, .72) + base + palla() + ombra(48, 102, 34, 8),
      4: luce(98, 26, 106, 106, 88, 20, .5) + base + palla("", "#c4c4c4") + ombra(94, 30, 19, 23),
      5: luce(150, 34, 158, 107, 36, 10, .4) + base + palla("translate(0 9) scale(1.42 .56)", "#b5b5b5") + ombra(128, 54, 26, 27) + `<g fill="#ddd" opacity=".6" filter="url(#m-s1)"><ellipse cx="84" cy="104" rx="13" ry="3.500"/><ellipse cx="174" cy="104" rx="13" ry="3.500"/></g>`,
      6: luce(128, -30, 128, 103, 50, 14, .62) + `<ellipse cx="130" cy="109" rx="36" ry="5" fill="#000" opacity=".75" filter="url(#m-s1)"/><path d="M95 106q-3-12 12-15 8-8 18-2 10 3 17-2 14 1 17 11 5 6-1 9-31 6-63-1z" fill="#b4b4b4"/><path d="M96 103q14-6 31 0t32-1l-1 5q-16 5-31 1t-31 0z" fill="#4a4a4a"/><g fill="none" stroke-linecap="round"><path d="M111 92q5 7 13 6M126 90q3 8 12 7M103 97q7 4 9 9M146 93q-2 8-10 12" stroke="#2b2b2b" stroke-width="2" opacity=".65" filter="url(#m-s1)"/><path d="M107 92q8-6 16-2M130 91q6 2 11-2M99 99q3-5 8-6" stroke="#fff" stroke-width="1.200" opacity=".7"/></g>`
    }[n];
    const sc = n === 1 ? .55 : 1;
    return svg(200, 130, `<defs><filter id="${id}b" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="4.500"/></filter></defs>
    <g filter="url(#m-video)"><rect width="200" height="130" fill="#000"/><g opacity="${sc}"><rect width="200" height="130" fill="#474747" filter="url(#m-legnov)"/><path d="M40 0L-30 130M90 0L60 130M140 0l30 130M190 0l70 130M20 38h58M66 74h58M150 52h46M112 112h64" stroke="#000" stroke-opacity=".55" stroke-width="1.400" fill="none"/></g>${c}</g>
    <g stroke="#000" stroke-opacity=".22">${Array.from({ length: 43 }, (_, i) => `<path d="M0 ${i * 3 + 1.5}h200"/>`).join("")}</g><rect width="200" height="130" fill="url(#m-angoli)"/>
    <g font-family="Courier Prime,monospace" font-size="8" fill="#e4e4e4" opacity=".8"><circle cx="160" cy="9.500" r="2.600"/><text x="166" y="12">REC</text><text x="146" y="124">--:--:--</text></g>`);
  },
  parte(id) {
    const s = 'fill="url(#m-metalloo)"', l = 'stroke="#aeb6b9" fill="none" stroke-width="6" stroke-linecap="round"';
    return svg(100, 80, {
      tonda: `<ellipse cx="50" cy="52" rx="42" ry="13" fill="#565f63"/><ellipse cx="50" cy="44" rx="42" ry="13" ${s}/><ellipse cx="50" cy="44" rx="40" ry="11.500" fill="none" stroke="#fff" stroke-opacity=".5"/>`,
      treppiede: `<path d="M50 14v18M50 32L18 70M50 32l32 38M50 32v36" ${l}/>`,
      ruote: `<rect x="14" y="28" width="72" height="16" ${s}/><circle cx="28" cy="56" r="12" fill="#7a8286"/><circle cx="72" cy="56" r="12" fill="#7a8286"/>`,
      aste: `<path d="M52 72L28 42 66 12M60 68L36 40 72 16" ${l}/><path d="M34 52l6 0-2 6 7 0-2 6 7 0" stroke="#e8e5dc" fill="none" stroke-width="2"/><circle cx="31" cy="41" r="7" fill="#7a8286"/>`,
      colonna: `<rect x="42" y="8" width="16" height="64" ${s}/>`,
      corda: `<path d="M30 70q40-8 18-28t26-32" ${l}/>`,
      cono: `<path d="M40 12h20l26 54H14z" ${s}/><ellipse cx="50" cy="66" rx="36" ry="7" fill="#2b3235" stroke="#dfe4e5" stroke-width="1.500"/>`,
      sferica: `<circle cx="50" cy="40" r="29" fill="#aeb6b9"/><circle cx="50" cy="40" r="29" fill="url(#m-palla)"/>`,
      scatola: `<rect x="17" y="16" width="66" height="48" ${s}/>`,
      bulbo: `<path d="M50 8a24 24 0 0 1 14 43v9H36v-9A24 24 0 0 1 50 8z" fill="#d9dcd2" opacity=".8"/><path d="M44 58l-3-22 5 5 4-6 4 6 5-5-3 22" stroke="#a77f35" stroke-width="1.600" fill="none"/><path d="M34 22q4-8 12-9" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M37 63h26M38 68.500h24M41 74h18" stroke="url(#m-metalloo)" stroke-width="4.500"/><path d="M37 63.200h26M38 68.700h24" stroke="#7a8286" stroke-width="4"/>`,
      altoparlante: `<circle cx="50" cy="40" r="31" ${s}/><circle cx="50" cy="40" r="20" fill="#5a6266"/><circle cx="50" cy="40" r="8" ${s}/>`,
      obiettivo: `<rect x="14" y="20" width="72" height="44" ${s}/><circle cx="50" cy="42" r="17" fill="#23282b"/><circle cx="50" cy="42" r="8" fill="#5f7b83"/>`
    }[id]);
  }
};
document.body.insertAdjacentHTML("afterbegin", MATERIALI);
