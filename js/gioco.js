"use strict";
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const scena = $("#scena"), finestra = $("#finestra"), finCorpo = $("#fin-corpo");
/* i testi riservati sono codificati, così il sorgente non anticipa nulla */
const leggi = s => new TextDecoder().decode(Uint8Array.from(atob(s), c => c.charCodeAt(0)));
const mescola = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const fermo = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- stato ---------- */
const CHIAVE = "fascicolo-1986-b";
const nuovo = () => ({ v: 1, fase: 0, visti: [], perizie: {}, voci: null, sel: [], foto: { forma: "persona" }, nastro: null, nastroOk: false, parti: 0, passata: false, sentiti: [], confronto: false });
const prova = parseInt(new URLSearchParams(location.search).get("enigma"), 10);
const inProva = prova >= 1 && prova <= 7;
let st = nuovo();
if (inProva) st.fase = prova;   /* le prove non toccano i progressi salvati */
else try { const s = JSON.parse(localStorage.getItem(CHIAVE)); if (s && s.v === 1 && s.fase >= 0 && s.fase <= 7) st = { ...st, ...s }; } catch (e) {}
const salva = () => { if (!inProva) try { localStorage.setItem(CHIAVE, JSON.stringify(st)); } catch (e) {} };

/* ---------- perizie ---------- */
const PERIZIE = {
  1: ["Quattro oggetti della stanza portano una cifra, a volte dispersa in mezzo al testo. Il foglio appeso alla parete dice in che ordine vanno lette.",
      "Cerca un oggetto in alto sulla parete, uno sulla mensola, uno sul tavolo e uno sul pavimento.",
      "Orologio 1, rivista 9, palla da biliardo 8, tesserino 6. Il PIN è 1986."],
  2: ["Leggi ogni voce chiedendoti se potrebbe riferirsi a una persona.",
      "L’assenza di ferite, di veleno e di sangue è insolita, ma possibile. Un corpo senza ossa no. Ne restano tre.",
      "Le voci da selezionare: dimensioni identiche, scheletro assente, cavità unica piena d’aria, pressione interna."],
  3: ["Cerca le frasi che parlano della luce. Due di quelle non possono essere vere insieme.",
      "A dice che la luce è rimasta accesa. B parla di buio totale. Se uno dei due mente, C dice il vero, e C una luce l’ha vista.",
      "Confronta «La luce è rimasta accesa tutta la notte» (A) con «Buio totale...» (B). Mente il Teste B."],
  4: ["Il referto descrive la forma: stessa misura in ogni direzione, dentro soltanto aria. I colori li danno i testimoni.",
      "Rileggi chi parla. C vive nell’acqua: la sua casa è il mare. Il sole dei bambini e il pomodoro maturo non hanno bisogno di interpreti.",
      "Sfera gialla, fascia blu, stella rossa."],
  5: ["All’inizio la vittima è sola nel buio. Alla fine è a terra, sgonfia. Segui la luce tra questi due momenti.",
      "Dopo il buio la luce entra da un lato, poi si stringe mentre l’ombra si abbassa. Quindi l’ombra stacca da terra. Chi si muove così non cammina.",
      "Ordine: buio; luce a lato; luce stretta e ombra schiacciata; ombra in aria; ombra sulla vittima; vittima sgonfia. Il sospettato saltella."],
  6: ["Ogni parte è provata da un reperto diverso: due vengono dalla stanza, uno dal filmato, uno da una deposizione.",
      "Base tonda e piatta: impronta. Aste con molle: molla a terra. Cono: forma della luce nel filmato. Lampadina: deposizione di C. Di solito sta su una scrivania.",
      "Le parti sono quelle della perizia precedente. Il nome ha sette lettere: L _ M P _ D _. Si accende la sera, quando si legge."]
};
let orologio = 0;
function progresso() { clearTimeout(orologio); $("#aiuto").classList.remove("acceso"); if (st.fase >= 1 && st.fase <= 6) orologio = setTimeout(() => $("#aiuto").classList.add("acceso"), 90000); }

function apri(html) { finCorpo.innerHTML = html; if (!finestra.open) finestra.showModal(); finestra.scrollTop = 0; $$("[data-chiudi]", finCorpo).forEach(b => b.onclick = () => finestra.close()); }
finestra.addEventListener("click", e => { if (e.target === finestra) { const r = finestra.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) finestra.close(); } });

function perizia(altra) {
  const f = st.fase, l = PERIZIE[f]; let n = st.perizie[f] || 0;
  if (altra || !n) { n = Math.min(3, n + 1); st.perizie[f] = n; salva(); progresso(); }
  apri(`<h2 id="fin-titolo">Perizia</h2><ol class="perizie" aria-live="polite">${l.slice(0, n).map(t => `<li>${t}</li>`).join("")}</ol>
  <div class="riga"><button class="btn" data-chiudi>Torna al caso</button>${n < 3 ? `<button class="btn sec" id="altra">${n === 2 ? "Perizia finale: la soluzione" : "Un’altra perizia"}</button>` : ""}</div>`);
  const a = $("#altra"); if (a) a.onclick = () => { perizia(true); finestra.scrollTop = 9999; ($("#altra") || $("[data-chiudi]", finCorpo)).focus(); };
}
$("#aiuto").onclick = () => perizia(false);

const AGGIORNAMENTI = [
  ["Fascicolo aperto", "Accesso autorizzato. Agli atti restano un’impronta circolare e una molla che nessuno sa spiegare."],
  ["Soggetto non umano", "Il medico legale conferma: la vittima non è una persona. Misura lo stesso in ogni direzione e dentro conteneva soltanto aria. Qualcosa l’ha schiacciata dall’alto."],
  ["Falsa deposizione", "C dice il vero: una luce c’era, e si muoveva. Il Teste B ha ammesso di averla vista e accetta di collaborare."],
  ["Vittima identificata", "La vittima è una palla. Gialla, fascia blu, stella rossa. Resta da stabilire chi le abbia tolto l’aria."],
  ["Dinamica ricostruita", "Il responsabile saltella. È atterrato sulla vittima una volta sola. È bastato."],
  ["Sospettato identificato", "Il nome è agli atti. 613 reperti catalogati, tutti riconducibili a due soggetti: la sospettata e la vittima."]
];
function attiCaso() {
  const n = Math.min(6, st.fase - 1);
  apri(`<h2 id="fin-titolo">Atti del caso</h2>${n > 0 ? `<ol class="perizie">${AGGIORNAMENTI.slice(0, n).map(a => `<li><b>${a[0]}.</b> ${a[1]}</li>`).join("")}</ol>` : "<p>Vittima senza nome. Niente sangue. Causa della morte: perdita di pressione. Nient’altro agli atti, per ora.</p>"}
  <div class="riga"><button class="btn" data-chiudi>Torna al caso</button><button class="link" id="ricom">Ricomincia da capo</button></div>`);
  $("#ricom").onclick = confermaRicomincia;
}
function confermaRicomincia() {
  apri(`<h2 id="fin-titolo">Ricominciare l’indagine?</h2><p>I progressi salvati su questo dispositivo andranno persi.</p><div class="riga"><button class="btn" data-chiudi>Annulla</button><button class="btn sec" id="si">Ricomincia</button></div>`);
  $("#si").onclick = () => { finestra.close(); st = nuovo(); salva(); mostra(); };
}
$("#atti").onclick = attiCaso;

/* ---------- navigazione ---------- */
let pulisci = null;
function mostra() {
  if (pulisci) { pulisci(); pulisci = null; }
  const f = st.fase, gioco = f >= 1 && f <= 6;
  document.body.classList.toggle("fine", f === 7);
  $("#testata").hidden = $("#barra").hidden = !gioco;
  $("#fase").textContent = `Fase ${f} di 6`;
  $("#tacche").innerHTML = [1, 2, 3, 4, 5, 6].map(i => `<i class="${i <= f ? "si" : ""}"></i>`).join("");
  progresso(); scena.innerHTML = "";
  [copertina, stanza, referto, testimoni, fotofit, filmato, identikit, chiusura][f]();
  scrollTo(0, 0); const h = $("h1", scena); if (h && f) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
}
function superato(extra = "") {
  const f = st.fase; st.fase = f + 1; salva(); clearTimeout(orologio);
  if (pulisci) { pulisci(); pulisci = null; }
  if (finestra.open) finestra.close();
  $("#barra").hidden = true;
  const [t, r] = AGGIORNAMENTI[f - 1];
  scena.innerHTML = `<section class="esito"><h1 class="timbro">${t}</h1>${extra}<p>${r}</p><div class="anon" role="status"></div><button class="btn" id="avanti">${f === 6 ? "Chiudi il caso" : "Prosegui l’indagine"}</button></section>`;
  scrollTo(0, 0); $("#avanti").onclick = mostra; $("#avanti").focus({ preventScroll: true });
  pulisci = anonimo(ANONIMI[f - 1]);
}
/* fra una fase e l'altra, qualcuno scrive */
const ANONIMI = ["Ti ho visto entrare nella stanza.", "Non era una persona. Puoi ancora chiudere il fascicolo.", "C ricorda poco. Meglio così.", "Volevo solo giocare.", "Hai guardato il pavimento per tutto il tempo. Io ero più in alto.", "Va bene. Vengo alla luce."];
function anonimo(t) {
  const a = $(".anon"), testa = "<b>Mittente sconosciuto</b>"; let id = 0, i = 0;
  if (fermo()) { a.innerHTML = testa + `<span>${t}</span>`; a.classList.add("on"); return () => {}; }
  const batti = () => { i++; $("span", a).textContent = t.slice(0, i); if (i < t.length) id = setTimeout(batti, /[.,]/.test(t[i - 1]) ? 420 : 48); };
  id = setTimeout(() => { a.innerHTML = testa + '<span class="punti"></span>'; a.classList.add("on"); id = setTimeout(() => { $("span", a).className = ""; batti(); }, 1700); }, 1500);
  return () => clearTimeout(id);
}
const dire = t => { const m = $("#msg"); m.textContent = ""; requestAnimationFrame(() => { m.textContent = t; m.scrollIntoView({ block: "nearest", behavior: fermo() ? "auto" : "smooth" }); }); };
const capo = (t, i) => `<div class="capo"><h1>${t}</h1><p class="intro">${i}</p></div>`;
const MSG = `<p class="msg" id="msg" role="status"></p>`;

/* ---------- copertina ---------- */
const GRAFFA = `<svg class="graffa" viewBox="0 0 30 76" aria-hidden="true"><path d="M8 20v38q0 9 7 9t7-9V14Q22 4 13 4T4 14v46q0 13 11 13" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="3.400" transform="translate(1.500 2)"/><path d="M8 20v38q0 9 7 9t7-9V14Q22 4 13 4T4 14v46q0 13 11 13" fill="none" stroke="#7b8488" stroke-width="3"/><path d="M8 20v38q0 9 7 9t7-9V14Q22 4 13 4T4 14v46q0 13 11 13" fill="none" stroke="#e9eeee" stroke-width="1"/></svg>`;
/* prima della cartella: la lettera d'incarico */
const DISTINTIVO = `<svg class="distintivo" viewBox="0 0 120 140" role="img" aria-label="Distintivo da detective"><path d="M60 8l16 9 26-3 6 26q-3 14 3 30-3 40-51 64Q12 110 9 70q6-16 3-30l6-26 26 3z" fill="#000" opacity=".5" filter="url(#m-s3)" transform="translate(3 5)"/><path d="M60 6l16 9 26-3 6 26q-3 14 3 30-3 40-51 64Q12 108 9 68q6-16 3-30l6-26 26 3z" fill="url(#m-ottone)"/><path d="M60 15l14 8 22-3 4 19q-3 14 3 28-4 34-43 55-39-21-43-55 6-14 3-28l4-19 22 3z" fill="none" stroke="#5b431a" stroke-width="1.500"/><path d="M60 16.500l14 8 21-3" fill="none" stroke="#fff3c9" stroke-width="1" opacity=".8"/><path d="M14 44h92l-1 20H15z" fill="#1f2a33"/><path d="M14 44h92M15 64h90" stroke="#f1dca0" stroke-width="1.200"/><text x="60" y="59" text-anchor="middle" font-family="Barlow Condensed,Arial Narrow,sans-serif" font-weight="600" font-size="16.500" letter-spacing="1.500" fill="#f1dfae">DETECTIVE</text><circle cx="56" cy="88" r="13" fill="#d8e3e2" fill-opacity=".35" stroke="#4d3813" stroke-width="4"/><path d="M66 98l12 13" stroke="#4d3813" stroke-width="6" stroke-linecap="round"/><path d="M48 84q3-6 9-6" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M60 24v12M52 27l4 9M68 27l-4 9" stroke="#5b431a" stroke-width="1.600"/><path d="M18 20q20 50 6 74" stroke="#fff" stroke-width="7" opacity=".16" fill="none" filter="url(#m-s1)"/></svg>`;
function copertina() {
  scena.innerHTML = `<div class="lettera"><div class="carta">${DISTINTIVO}<p class="prot">Archivio centrale. Ufficio incarichi.</p><h1></h1>
  <p class="testo">Per Natale hai vinto un incarico da detective.</p><p class="testo">Insieme a questa lettera hai ricevuto un fascicolo riservato. Dentro c’è un caso che nessuno è riuscito a chiudere. Aprilo per conoscere i dettagli e comincia a risolverlo.</p>
  <button class="btn" id="prendi">Prendi il fascicolo</button></div></div>`;
  $("h1", scena).textContent = `Detective ${NOME},`;
  $("#prendi").onclick = () => { cartella(); scrollTo(0, 0); $("#via").focus({ preventScroll: true }); };
}
function cartella() {
  scena.innerHTML = `<div class="copertina"><div class="cartella">${GRAFFA}<p class="prot">Archivio centrale. Riservato all’investigatore incaricato.</p><h1>Fascicolo 1986-B</h1>
  <p class="testo">Una vittima senza nome, trovata di notte in una stanza. Niente sangue. Causa della morte: perdita di pressione. L’incarico è tuo: identificare il corpo e chi lo ha ridotto così.</p>
  <button class="btn" id="via">Apri il fascicolo</button></div></div>`;
  $("#via").onclick = () => { st.fase = 1; salva(); mostra(); };
}

/* chi riapre il gioco dopo averlo finito sceglie da dove ripartire */
function archiviato() {
  document.body.classList.remove("fine");
  scena.innerHTML = `<div class="copertina"><div class="cartella">${GRAFFA}<p class="prot">Archivio centrale. Caso archiviato.</p><h1>Fascicolo 1986-B</h1>
  <p class="testo">Su questo dispositivo l’indagine è già stata conclusa.</p><div class="riga"><button class="btn" id="capo">Ricomincia da capo</button><button class="link" id="riv">Rivedi la chiusura</button></div></div></div>`;
  $("#capo").onclick = () => { st = nuovo(); salva(); mostra(); }; $("#riv").onclick = mostra;
}

/* ---------- 1. scena del crimine ---------- */
const OGGETTI = [
  ["orologio", 288, 62, 72, 72, "Orologio giocattolo", "Plastica, nessun meccanismo. La lancetta dei minuti manca. Quella delle ore si è fermata, e nessuno l’ha più toccata.", 1],
  ["biglietto", 77, 80, 78, 64, "Foglio appeso", "Fissato alla parete, scritto fino al margine. Non è firmato.", 0],
  ["rivista", 320, 191, 60, 74, "Rivista", "Consumata sul dorso e negli angoli. Qualcuno l’ha sfogliata molte volte.", 1],
  ["palla", 98, 311, 50, 50, "Palla da biliardo", "Nella stanza non c’è nessun tavolo da biliardo.", 1],
  ["impronta", 228, 320, 84, 36, "Impronta nella polvere", "Un cerchio perfetto. Qualcosa è rimasto appoggiato qui a lungo, poi se n’è andato. Nessuna spiegazione. Si mette agli atti.", 0],
  ["molla", 342, 436, 50, 44, "Piccola molla", "Acciaio, usata. Non appartiene a nessun mobile della stanza. Si mette agli atti.", 0],
  ["sagoma", 150, 468, 200, 72, "Sagoma della vittima", "Il corpo è stato rimosso. Il tracciato resta coperto fino al deposito del referto autoptico.", 0],
  ["tesserino", 312, 517, 66, 50, "Tesserino", "Era a terra, vicino alla sagoma. Il nome è stato raschiato via.", 1]
];
function stanza() {
  scena.innerHTML = `<section class="uno">${capo("Scena del crimine", "Muovi la torcia e tocca ciò che trovi. Il fascicolo si apre con un PIN di quattro cifre, e la stanza le contiene tutte.")}
  <div class="stanza" id="st">${G.scena()}<div class="buio"></div><div class="persiana"><i></i></div><div class="blackout"></div>${OGGETTI.map(o => `<button class="punto" data-o="${o[0]}" aria-label="${o[5]}" style="left:${o[1] / 4}%;top:${o[2] / 5.6}%;width:${o[3] / 4}%;height:${o[4] / 5.6}%"></button>`).join("")}</div>
  <div class="lato"><p id="conta" role="status"></p><button class="btn" id="pin">Inserisci il PIN</button></div></section>`;
  const el = $("#st"), buio = $(".buio", el); let px = .5, py = .42, giu = null, mosso = false;
  const luce = () => { const w = el.clientWidth, h = el.clientHeight, D = Math.ceil(2 * Math.max(w, h) + 60), r = Math.max(74, w * .235);
    if (buio.dataset.d !== D + "") { buio.dataset.d = D; buio.style.width = buio.style.height = D + "px"; buio.style.background = `radial-gradient(circle,rgba(5,7,8,0) 0,rgba(5,7,8,.08) ${r * .55}px,rgba(5,7,8,.62) ${r * .86}px,rgba(5,7,8,.955) ${r * 1.15}px)`; }
    buio.style.transform = `translate3d(${px * w - D / 2}px,${py * h - D / 2}px,0)`; };
  const punta = e => { const r = el.getBoundingClientRect(); px = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)); py = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)); luce(); };
  el.addEventListener("pointerdown", e => { giu = [e.clientX, e.clientY]; mosso = false; try { el.setPointerCapture(e.pointerId); } catch (x) {} punta(e); });
  el.addEventListener("pointermove", e => { if (giu && Math.hypot(e.clientX - giu[0], e.clientY - giu[1]) > 12) mosso = true; punta(e); });
  el.addEventListener("touchmove", e => e.preventDefault(), { passive: false });
  el.addEventListener("contextmenu", e => e.preventDefault());
  el.addEventListener("click", e => {
    const b = e.target.closest(".punto"); if (b) return esamina(b.dataset.o);   /* tastiera e lettori di schermo */
    if (mosso) return; punta(e);
    const c = $$(".punto", el).map(p => { const r = p.getBoundingClientRect(); return { id: p.dataset.o, dentro: e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom, d: Math.hypot((e.clientX - r.left - r.width / 2) / r.width, (e.clientY - r.top - r.height / 2) / r.height) }; }).filter(p => p.dentro).sort((a, b) => a.d - b.d)[0];
    if (c) esamina(c.id);
  });
  $$(".punto", el).forEach((b, i) => b.addEventListener("focus", () => { px = OGGETTI[i][1] / 400; py = OGGETTI[i][2] / 560; luce(); }));
  const conta = () => OGGETTI.filter(o => o[7] && st.visti.includes(o[0])).length;
  const agg = () => { $$(".punto", el).forEach(b => b.classList.toggle("visto", st.visti.includes(b.dataset.o))); $("#conta").textContent = `Oggetti esaminati: ${st.visti.length} di 8`; };
  function esamina(id) {
    const o = OGGETTI.find(q => q[0] === id);
    if (!st.visti.includes(id)) { st.visti.push(id); salva(); progresso(); }
    agg(); apri(`<h2 id="fin-titolo">${o[5]}</h2><div class="fig ${id}">${G.dettaglio(id)}</div><p>${o[6]}</p><div class="riga"><button class="btn" data-chiudi>Torna alla stanza</button></div>`);
  }
  /* a metà dell'esplorazione la torcia cede e qualcosa passa dietro la persiana */
  let sus = 0;
  const passaggio = () => { if (st.passata || st.visti.length < 5 || !$("#st")) return; st.passata = true; salva();
    if (!fermo()) el.classList.add("sussulto");
    sus = setTimeout(() => { el.classList.remove("sussulto"); $("#conta").textContent = "Una luce si è mossa dietro la persiana."; sus = setTimeout(agg, 5000); }, fermo() ? 0 : 5200); };
  finestra.addEventListener("close", passaggio);
  let ro = null; if (window.ResizeObserver) { ro = new ResizeObserver(luce); ro.observe(el); }
  pulisci = () => { if (ro) ro.disconnect(); clearTimeout(sus); finestra.removeEventListener("close", passaggio); };
  $("#pin").onclick = () => {
    let v = "";
    apri(`<h2 id="fin-titolo">PIN del fascicolo</h2><div class="schermo" aria-live="polite"></div><div class="tasti">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-n="${n}">${n}</button>`).join("")}<button class="p" data-n="c">Cancella</button><button data-n="0">0</button><button class="p" data-chiudi>Chiudi</button></div>${MSG}`);
    const dis = () => $(".schermo").innerHTML = [0, 1, 2, 3].map(i => `<b>${v[i] || ""}</b>`).join("");
    const batti = n => {
      if (n === "c") { v = v.slice(0, -1); return dis(); }
      if (v.length > 3) v = ""; v += n; dis(); $("#msg").textContent = "";
      if (v.length < 4) return;
      if (v === "1986") {
        if (conta() === 4 || (st.perizie[1] || 0) >= 3) { finCorpo.onkeydown = null; return setTimeout(superato, fermo() ? 0 : 350); }
        dire(`Combinazione plausibile, ma senza riscontri non è una prova. Cifre trovate nella stanza: ${conta()} di 4.`);
      } else if ([...v].sort().join("") === "1689") dire("Le cifre sono quelle. L’ordine no.");
      else dire("Accesso negato. La stanza dice altro.");
    };
    dis(); $$("[data-n]", finCorpo).forEach(b => b.onclick = () => batti(b.dataset.n));
    finCorpo.onkeydown = e => { if (/^\d$/.test(e.key)) batti(e.key); else if (e.key === "Backspace") batti("c"); };
    finestra.addEventListener("close", () => finCorpo.onkeydown = null, { once: true });
  };
  agg(); luce();
}

/* ---------- 2. referto ---------- */
const VOCI = [["Nessuna ferita da taglio."], ["Nessuna traccia di veleno."], ["Nessun segno di colluttazione."], ["Decesso stimato tra le 22 e le 23."], ["Assenza di sangue sulla scena."],
  ["Altezza, larghezza e profondità: identiche.", 1], ["Scheletro: assente.", 1], ["Cavità interna: una sola, contenente esclusivamente aria.", 1], ["Pressione interna al ritrovamento: 0,1 bar (attesa: 0,6).", 1],
  ["Temperatura al ritrovamento: pari a quella della stanza."], ["Segni di schiacciamento dall’alto verso il basso."], ["Nessun documento addosso."]];
function referto() {
  if (!st.voci || st.voci.length !== VOCI.length) { const fila = v => v.some((_, i) => i > 1 && VOCI[v[i]][1] && VOCI[v[i - 1]][1] && VOCI[v[i - 2]][1]); do st.voci = mescola(VOCI.keys()); while (fila(st.voci)); st.sel = []; salva(); }
  scena.innerHTML = `${capo("Referto autoptico", "Quattro voci di questo referto sono incompatibili con la nostra ipotesi. Selezionale.")}
  <div class="referto">${GRAFFA}<div class="testa"><svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="20" fill="none" stroke="currentColor" stroke-width="1.500"/><circle cx="22" cy="22" r="16.500" fill="none" stroke="currentColor" stroke-width=".7"/><path d="M22 9v26M15 14h14M15 14l-4 10h8zM29 14l-4 10h8zM16 35h12" fill="none" stroke="currentColor" stroke-width="1.500"/></svg><h2>Istituto di medicina legale</h2></div><dl><dt>Soggetto</dt><dd>ignoto</dd><dt>Ipotesi</dt><dd>persona adulta, identità da determinare</dd><dt>Causa</dt><dd>perdita di pressione</dd></dl>
  ${st.voci.map(i => `<button class="voce" data-i="${i}" aria-pressed="${st.sel.includes(i)}"><i></i><span>${VOCI[i][0]}</span></button>`).join("")}<div class="firma"><p>Il medico legale</p><svg viewBox="0 0 170 56" aria-hidden="true"><path d="M8 38q14-34 22-28t-9 26q8-22 19-19t-3 19q12-20 20-15t2 15q10-16 17-9t11 3q14-28 24-24t-13 28q22-14 34-9t26-4" fill="none" stroke="#24365f" stroke-width="1.800" stroke-linecap="round"/><g transform="rotate(-12 120 28)" fill="none" stroke="#7c3440" opacity=".55"><circle cx="120" cy="28" r="24" stroke-width="2"/><circle cx="120" cy="28" r="17"/><path d="M107 24h26M109 30h22M112 36h16" stroke-width="1.800"/></g></svg></div></div>
  <div class="sotto"><button class="btn" id="ver">Trasmetti al medico legale</button>${MSG}</div>`;
  $$(".voce").forEach(b => b.onclick = () => { const i = +b.dataset.i, on = st.sel.includes(i); st.sel = on ? st.sel.filter(x => x !== i) : [...st.sel, i]; b.setAttribute("aria-pressed", !on); $("#msg").textContent = ""; salva(); });
  let meglio = 0, tent = 0;
  $("#ver").onclick = () => {
    const n = st.sel.length, g = st.sel.filter(i => VOCI[i][1]).length;
    if (n === 4 && g === 4) return superato();
    if (g > meglio) { meglio = g; progresso(); }
    if (n !== 4) return dire(`Servono quattro voci. Selezionate: ${n}.`);
    if (++tent < 3) return dire("Il medico legale respinge la selezione. Almeno una voce è insolita, ma non impossibile per una persona.");
    dire(g === 0 ? "Il medico legale non è d’accordo su nessuna delle quattro." : `Il medico legale ne conferma ${g} su quattro. Le altre sono insolite, non impossibili.`);
  };
}

/* ---------- 3. testimoni ---------- */
const CHAT = {
  A: [["io", "Dove si trovava quella notte?"], ["", "Al mio posto, sulla mensola. Da queste parti lo sceriffo sono io, non so se mi spiego."], ["io", "Era solo?"], ["", "C’erano gli altri. Ma quando arriva qualcuno restiamo tutti fermi. È la regola."], ["io", "Ha sentito qualcosa di strano?"], ["", "Qualcosa che rotolava. Piano, senza mai fermarsi su un lato."], ["", "Poi un tonfo. E un sibilo, lungo. Poi più niente."], ["io", "È andato a controllare?"], ["", "Ho cercato ovunque, perfino nel mio stivale."], ["io", "Riusciva a vedere?"], ["luce", "La luce è rimasta accesa tutta la notte."], ["", "Parola di sceriffo."]],
  B: [["io", "Lei era in casa?"], ["", "In cucina. Una zuppa non si abbandona, mai."], ["io", "Dalla cucina si sente la stanza?"], ["", "Un colpo secco. Poi aria che usciva, piano. Un suono che non auguro a nessuno."], ["io", "Mi sembra agitato."], ["", "Mi tremano i baffi quando sono stanco. E quella notte qualcuno mi ha quasi pestato la coda. Della giacca, intendo."], ["io", "Si è affacciato?"], ["luce", "Buio totale. Non c’era nessuna luce, da nessuna parte."], ["io", "Ne è sicuro?"], ["", "Ora mi scusi, il timo va aggiunto adesso."]],
  C: [["io", "Buonasera. Posso farle qualche domanda?"], ["", "Ciao! Certo. Su cosa?"], ["io", "Sulla notte del delitto."], ["", "Quale delitto? Oh no. C’è stato un delitto?"], ["io", "Gliel’ho detto un minuto fa. Dove si trovava?"], ["", "Nuotavo. Credo. Nuoto quasi sempre, qui intorno è tutta acqua."], ["io", "E da lì che cosa ha visto?"], ["luce", "Non ricordo molto... ma ho visto una luce che si muoveva."], ["io", "Si muoveva come?"], ["", "Come cosa? Ciao! Posso aiutarla?"]]
};
function testimoni() {
  const attese = {}; pulisci = () => Object.values(attese).forEach(clearTimeout);
  let scelte = [];
  scena.innerHTML = `${capo("Testimoni", "Solo uno dei tre mente. Chi? Ascolta le deposizioni, poi tocca le due frasi che non possono essere vere insieme.")}<div class="chat3">${Object.keys(CHAT).map((k, i) => `<section class="chat" data-t="${k}"><h2>${G.testimone(i)}Teste ${k}</h2><div class="filo" role="log"></div><button class="btn sec" data-ascolta="${k}">Ascolta il Teste ${k}</button></section>`).join("")}</div><div class="domanda" id="conf"></div>`;
  const bolla = (k, i) => { const [c, t] = CHAT[k][i]; return c === "io" ? `<p class="b io">${t}</p>` : `<button class="b" data-f="${k}${i}" aria-pressed="false">${t}</button>`; };
  const tutto = k => { clearTimeout(attese[k]); $(`[data-t=${k}] .filo`).innerHTML = CHAT[k].map((_, i) => bolla(k, i)).join(""); const b = $(`[data-ascolta=${k}]`); if (b) b.remove(); if (!st.sentiti.includes(k)) { st.sentiti.push(k); salva(); progresso(); } segna(); pannello(); };
  const segna = () => $$("[data-f]").forEach(b => b.setAttribute("aria-pressed", scelte.includes(b.dataset.f)));
  const parla = (k, i) => {
    const filo = $(`[data-t=${k}] .filo`), p = $(".punti", filo); if (p) p.remove();
    filo.insertAdjacentHTML("beforeend", bolla(k, i)); segna();
    if (i + 1 >= CHAT[k].length) return tutto(k);
    const [c, t] = CHAT[k][i + 1]; if (c !== "io") filo.insertAdjacentHTML("beforeend", '<p class="b punti" aria-hidden="true"></p>');
    attese[k] = setTimeout(() => parla(k, i + 1), c === "io" ? 1100 : Math.min(2600, 900 + t.length * 17));
  };
  $$("[data-ascolta]").forEach(b => { const k = b.dataset.ascolta; b.onclick = () => { if (attese[k] || fermo()) return tutto(k); b.textContent = "Mostra tutto"; parla(k, 0); }; });
  $(".chat3").addEventListener("click", e => { const b = e.target.closest("[data-f]"); if (!b || st.confronto) return; const f = b.dataset.f; scelte = scelte.includes(f) ? scelte.filter(x => x !== f) : [...scelte.slice(-1), f]; segna(); pannello(); });
  const luce = f => CHAT[f[0]][+f.slice(1)][0] === "luce";
  let accusa = false;
  function pannello() {
    const c = $("#conf");
    if (st.confronto) {
      if (accusa) return; accusa = true;
      c.innerHTML = `<h2>Chi ha mentito?</h2><div class="accuse">${["A", "B", "C"].map(k => `<button class="btn sec" data-k="${k}">Teste ${k}</button>`).join("")}</div>${MSG}`;
      $$("[data-k]", c).forEach(b => b.onclick = () => ({
        A: () => dire("Se A mentisse, B direbbe il vero: nessuna luce. Ma allora mentirebbe anche C. Uno solo, si era detto."),
        B: () => superato(),
        C: () => dire("La memoria di C è un disastro, ma non è un reato. E A e B continuano a contraddirsi.")
      })[b.dataset.k]());
      return;
    }
    if (st.sentiti.length < 3) { c.innerHTML = `<p class="intro">Deposizioni ascoltate: ${st.sentiti.length} di 3.</p>`; return; }
    if (!$("#cfr")) {
      c.innerHTML = `<p class="intro" id="quante"></p><button class="btn" id="cfr">Metti a confronto</button>${MSG}`;
      $("#cfr").onclick = () => {
        if (scelte.length < 2) return dire("Servono due frasi. Toccale nelle chat.");
        const [a, b] = scelte;
        if (a[0] === b[0]) return dire("Vengono dallo stesso testimone. Serve una frase di qualcun altro.");
        if (luce(a) && luce(b) && (a[0] === "B" || b[0] === "B")) { st.confronto = true; salva(); progresso(); pannello(); c.scrollIntoView({ block: "nearest", behavior: fermo() ? "auto" : "smooth" }); return; }
        dire(luce(a) && luce(b) ? "Una luce può restare accesa e muoversi. Queste due frasi reggono insieme." : luce(a) || luce(b) ? "Una delle due frasi conta. L’altra non la contraddice." : "Queste due frasi possono essere vere insieme.");
      };
    }
    $("#quante").textContent = `Frasi selezionate: ${scelte.length} di 2.`;
  }
  st.sentiti.slice().forEach(tutto); pannello();
}

/* ---------- 4. identificazione ---------- */
const FIT = [
  ["forma", "Forma", { persona: "Figura umana", cassa: "Cassa", cono: "Cono", sfera: "Sfera", capsula: "Capsula" }, "sfera"],
  ["fondo", "Colore di fondo", { rosso: "Rosso", verde: "Verde", giallo: "Giallo", bianco: "Bianco", blu: "Blu" }, "giallo"],
  ["fascia", "Colore della fascia", { verde: "Verde", rosso: "Rosso", nero: "Nero", blu: "Blu", giallo: "Giallo" }, "blu"],
  ["simbolo", "Simbolo", { cuore: "Cuore", fulmine: "Fulmine", croce: "Croce", stella: "Stella" }, "stella"],
  ["tintaSimbolo", "Colore del simbolo", { blu: "Blu", giallo: "Giallo", rosso: "Rosso", nero: "Nero", bianco: "Bianco" }, "rosso"]
];
function fotofit() {
  scena.innerHTML = `${capo("Identificazione", "Componi il fotofit della vittima. Il Teste B ora collabora e tutti e tre hanno aggiunto un ricordo. Ognuno descrive il mondo dal posto in cui vive. Per la forma fa fede il referto: lo trovi negli atti del caso.")}
  <div class="ricordi"><p><b>A</b>Sotto, era del colore del sole nei disegni dei bambini.</p><p><b>C</b>Aveva una fascia del colore di casa mia.</p><p><b>B</b>Sopra c’era quella cosa che brilla di notte, ma color pomodoro.</p></div>
  <div class="due"><div class="ritratto" id="rit"></div><div>${FIT.map(([k, n, o]) => `<fieldset><legend>${n}</legend><div class="scelte">${Object.keys(o).map(v => `<button class="sc" data-c="${k}" data-v="${v}">${k === "forma" || k === "simbolo" ? "" : `<i style="background:${G.tinte[v]}"></i>`}${o[v]}</button>`).join("")}</div></fieldset>`).join("")}
  <button class="btn" id="ver">Confronta con le deposizioni</button>${MSG}</div></div>`;
  const agg = () => { $("#rit").innerHTML = G.fotofit(st.foto); $$(".sc").forEach(b => b.setAttribute("aria-pressed", st.foto[b.dataset.c] === b.dataset.v)); };
  $$(".sc").forEach(b => b.onclick = () => { st.foto[b.dataset.c] = b.dataset.v; $("#msg").textContent = ""; salva(); agg(); });
  let meglio = 0, tent = 0;
  $("#ver").onclick = () => {
    const g = FIT.filter(f => st.foto[f[0]] === f[3]).length;
    if (g === 5) return superato(G.fotofit(st.foto, "Sfera gialla con fascia blu e stella rossa"));
    if (g > meglio) { meglio = g; progresso(); }
    if (FIT.some(f => !st.foto[f[0]])) return dire("Il fotofit è incompleto. Serve una scelta per ogni voce.");
    if (++tent < 3 && st.foto.forma !== "persona") return dire("I testimoni guardano il fotofit a lungo. Poi scuotono la testa.");
    dire(st.foto.forma === "persona" ? `Riscontri: ${g} su cinque. E il soggetto non è umano: il referto era chiaro.` : `I testimoni non lo riconoscono ancora. Riscontri: ${g} su cinque.`);
  };
  agg();
}

/* ---------- 5. videosorveglianza ---------- */
const DESCR = ["", "La vittima sola nel buio", "Un cono di luce entra da sinistra", "Il cono è vicino e stretto, un’ombra schiacciata a terra", "L’ombra è in aria, il cono è largo", "L’ombra è sopra la vittima, che si deforma", "La vittima è sgonfia, illuminata dall’alto"];
function filmato() {
  const giusti = a => a.filter((n, i) => n === i + 1).length;
  if (!st.nastro) { do st.nastro = mescola([1, 2, 3, 4, 5, 6]); while (giusti(st.nastro) > 1); salva(); }
  let scelto = -1, meglio = giusti(st.nastro), tent = 0;
  scena.innerHTML = `${capo("Videosorveglianza", "La telecamera inquadra solo il pavimento e gli orari sono andati persi. Rimetti i fotogrammi in ordine: toccane due per scambiarli.")}<div class="nastro" id="nas"></div><div id="dopo"></div>`;
  const agg = (nuovi = []) => {
    $("#nas").innerHTML = st.nastro.map((n, i) => `<button class="fot ${nuovi.includes(i) ? "scambio" : ""}" data-i="${i}" aria-pressed="${i === scelto}" aria-label="Posizione ${i + 1}. ${DESCR[n]}" ${st.nastroOk ? "disabled" : ""}>${G.fotogramma(n)}<em>${i + 1}</em></button>`).join("");
    $$(".fot").forEach(b => b.onclick = () => {
      const i = +b.dataset.i; let mossi = []; $("#msg").textContent = "";
      if (scelto < 0) scelto = i; else if (scelto === i) scelto = -1;
      else { [st.nastro[i], st.nastro[scelto]] = [st.nastro[scelto], st.nastro[i]]; mossi = [i, scelto]; scelto = -1; salva(); }
      agg(mossi); $(`.fot[data-i="${i}"]`).focus({ preventScroll: true });
    });
  };
  const dopo = () => {
    if (st.nastroOk) {
      $("#dopo").innerHTML = `<div class="domanda"><p class="intro">Sequenza confermata. <button class="link" id="riv">Rivedi il filmato</button></p><h2>Come si muove il sospettato?</h2><div class="scelte">${["Cammina", "Striscia", "Saltella", "Vola"].map(m => `<button class="btn sec" data-m="${m}">${m}</button>`).join("")}</div>${MSG}</div>`;
      $("#riv").onclick = () => proietta(() => { agg(); dopo(); });
      $$("[data-m]").forEach(b => b.onclick = () => ({
        Cammina: () => dire("Chi cammina non stacca l’ombra da terra. Rivedi il quarto fotogramma."),
        Striscia: () => dire("Chi striscia non cade dall’alto. Rivedi il quinto fotogramma."),
        Vola: () => dire("Chi vola non ha bisogno di prendere lo slancio. Rivedi il terzo fotogramma."),
        Saltella: () => superato()
      })[b.dataset.m]());
    } else {
      $("#dopo").innerHTML = `<div class="domanda"><button class="btn" id="ver">Verifica la sequenza</button>${MSG}</div>`;
      $("#ver").onclick = () => {
        const g = giusti(st.nastro); if (g > meglio) { meglio = g; progresso(); }
        if (g === 6) { st.nastroOk = true; scelto = -1; salva(); progresso(); proietta(() => { agg(); dopo(); $(".domanda").scrollIntoView({ block: "nearest", behavior: fermo() ? "auto" : "smooth" }); $("[data-m]").focus({ preventScroll: true }); }); }
        else if (++tent < 3) dire("La sequenza non regge. In un punto la luce torna indietro."); else dire(g ? `La sequenza non regge. Fotogrammi al posto giusto: ${g} su sei.` : "La sequenza non regge. Nessun fotogramma è al posto giusto.");
      };
    }
  };
  /* il filmato ricomposto scorre una volta, poi il segnale cade */
  let id = 0; pulisci = () => clearTimeout(id);
  const proietta = poi => {
    if (fermo()) return poi();
    $("#dopo").innerHTML = '<p class="msg">Riproduzione in corso.</p>'; let n = 0;
    const tempi = [1900, 1300, 1700, 420, 420, 2600];
    const passo = () => {
      if (n === 6) { $("#nas").innerHTML = '<div class="schermo1 perso">Segnale perso</div>'; id = setTimeout(poi, 1500); return; }
      $("#nas").innerHTML = `<div class="schermo1">${G.fotogramma(++n)}</div>`; if (n === 1) $("#nas").scrollIntoView({ block: "center" });
      id = setTimeout(passo, tempi[n - 1]);
    };
    passo();
  };
  agg(); dopo();
}

/* ---------- 6. identikit ---------- */
const PARTI = [
  ["Base", [["treppiede", "Treppiede"], ["tonda", "Tonda e piatta"], ["ruote", "Quattro ruote"]], "tonda", "Con questa base una traccia nella stanza resta senza spiegazione.", ["impronta"]],
  ["Corpo", [["aste", "Aste snodate con molle"], ["colonna", "Colonna rigida"], ["corda", "Cavo flessibile"]], "aste", "Un corpo così non perde pezzi. Il sospettato invece ne ha perso uno.", ["molla"]],
  ["Testa", [["sferica", "Una sfera"], ["scatola", "Una scatola"], ["cono", "Un cono"]], "cono", "Quello che si vede nel filmato non può uscire da qui.", ["filmato"]],
  ["Interno della testa", [["altoparlante", "Un altoparlante"], ["bulbo", "Una lampadina"], ["obiettivo", "Un obiettivo"]], "bulbo", "Nessun testimone ha parlato di questo.", ["teste", "filmato"]]
];
const PROVE = [["teste", "Deposizione del Teste C"], ["molla", "Molla a terra"], ["sagoma", "Sagoma coperta"], ["filmato", "Forma della luce nel filmato"], ["impronta", "Impronta nella polvere"]];
const REPERTI = [0, 153, 313, 463, 613];
const AMMESSI = leggi("bGFtcGFkYXxsYW1wYWRpbmF8bGFtcGFkYWRhdGF2b2xvfGxhbXBhZGFkYXNjcml2YW5pYXxhYmF0am91cnxhYmF0am91cnN8bGFtcGFkYXBpeGFyfGxhbXBhZGFkZWxsYXBpeGFyfGxhbXBhZGFkaXBpeGFyfGx1eG98bHV4b2pyfGx1eG9qdW5pb3J8bGFtcGFkYWx1eG98bGFtcGFkYWx1eG9qcnxsdXhvbGFtcHxsYW1wYWRhc25vZGFiaWxlfGxhbXBhZGFkYXRhdm9sb3BpeGFyfGxhbXBhZGFkYXNjcml2YW5pYXBpeGFyfGxhbXBhZGFkYXVmZmljaW98bGFtcGFkYWxlZ298bGFtcGFkYXBpeGFybGVnb3xsZWdvbGFtcGFkYXxsYW1wYWRpbmFwaXhhcg==").split("|");
const normalizza = s => { const p = s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’'`´]/g, " ").replace(/[^a-z0-9]+/g, " ").trim().split(" "); while (p.length > 1 && /^(la|il|lo|l|le|i|gli|una|uno|un|e)$/.test(p[0])) p.shift(); return p.join(""); };
function identikit() {
  scena.innerHTML = `${capo("Identikit", "Monta il sospettato, una parte alla volta. Una parte entra agli atti solo insieme al reperto che la prova.")}
  <div class="due"><div class="tavolo"><canvas id="cv" role="img" aria-label="Sospettato in composizione"></canvas><p class="cont"><b id="num"></b>reperti catalogati</p></div><div id="banco"></div></div>`;
  let animo = 0; pulisci = () => cancelAnimationFrame(animo);
  const num = $("#num"); num.textContent = REPERTI[st.parti];
  const conta = (a, b) => { cancelAnimationFrame(animo); if (fermo()) return void (num.textContent = b); let t0 = 0; const f = t => { t0 = t0 || t; const k = Math.min(1, (t - t0) / 800); num.textContent = Math.round(a + (b - a) * k); if (k < 1) animo = requestAnimationFrame(f); }; animo = requestAnimationFrame(f); };
  const agg = () => {
    Figura.identikit($("#cv"), st.parti);
    const fatti = st.parti ? `<ul class="fatti">${PARTI.slice(0, st.parti).map(p => `<li>${p[0]}: ${p[1].find(o => o[0] === p[2])[1].toLowerCase()}</li>`).join("")}</ul>` : "";
    if (st.parti < 4) {
      const p = PARTI[st.parti]; let pezzo = "", prova = "";
      $("#banco").innerHTML = `${fatti}<fieldset><legend>${p[0]}</legend><div class="pezzi">${p[1].map(o => `<button class="pz" data-p="${o[0]}" aria-pressed="false">${G.parte(o[0])}${o[1]}</button>`).join("")}</div></fieldset><fieldset><legend>Quale reperto la prova?</legend><div class="scelte">${PROVE.map(o => `<button class="sc" data-r="${o[0]}" aria-pressed="false">${o[1]}</button>`).join("")}</div></fieldset><button class="btn" id="conv">Metti agli atti</button>${MSG}`;
      const segna = () => { $$(".pz").forEach(b => b.setAttribute("aria-pressed", b.dataset.p === pezzo)); $$("[data-r]").forEach(b => b.setAttribute("aria-pressed", b.dataset.r === prova)); $("#msg").textContent = ""; };
      $$(".pz").forEach(b => b.onclick = () => { pezzo = b.dataset.p; segna(); });
      $$("[data-r]").forEach(b => b.onclick = () => { prova = b.dataset.r; segna(); });
      $("#conv").onclick = () => {
        if (!pezzo || !prova) return dire("Servono una parte e un reperto.");
        if (pezzo !== p[2]) return dire(p[3]);
        if (!p[4].includes(prova)) return dire("La parte è plausibile, ma questo reperto non la dimostra.");
        st.parti++; salva(); progresso(); agg(); conta(REPERTI[st.parti - 1], REPERTI[st.parti]);
        const t = $(".pz"); if (t) { t.focus({ preventScroll: true }); $(".tavolo").scrollIntoView({ block: "nearest", behavior: fermo() ? "auto" : "smooth" }); } else $("#fo").scrollIntoView({ block: "nearest", behavior: fermo() ? "auto" : "smooth" });
      };
    } else {
      $("#banco").innerHTML = `${fatti}<form id="fo"><label for="nome"><h2>Scrivi il nome del sospettato</h2></label><div class="campo"><input id="nome" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" maxlength="60"><button class="btn">Deposita</button></div></form>${MSG}`;
      $("#fo").onsubmit = e => {
        e.preventDefault(); const v = normalizza($("#nome").value);
        if (!v) return dire("Il campo è vuoto. Il sospettato un nome ce l’ha.");
        if (AMMESSI.includes(v)) { $("#nome").blur(); return superato(); }
        dire(/^(luce|lume|luci|faro|faretto|torcia|bulbo)$/.test(v) ? "Ci è molto vicino. Serve il nome dell’oggetto intero, quello che sta sulla scrivania." : "Nessun riscontro in archivio. Guarda l’identikit: è un oggetto di casa, e di solito resta fermo.");
      };
    }
  };
  agg();
}

/* ---------- chiusura ---------- */
function chiusura() {
  scena.innerHTML = `<canvas id="neve" aria-hidden="true"></canvas><canvas class="palco" id="cv" role="img"></canvas><div class="parole" role="status"></div>`;
  const parole = $(".parole"), cv = $("#cv"); cv.style.objectFit = "contain";
  let vivo = true, detto = false; const attese = [];
  const fine = () => {
    if (!vivo || detto) return; detto = true;
    cv.setAttribute("aria-label", leggi("VW5hIGxhbXBhZGEgZGEgc2NyaXZhbmlhIGluIG1hdHRvbmNpbmksIGFjY2VzYSwgYWNjYW50byBhbGxhIHBhbGxhLCByaXZvbHRhIHZlcnNvIGNoaSBndWFyZGE="));
    parole.innerHTML = `<h1>${leggi("Q2FzbyBjaGl1c28u")}</h1><p>${leggi("TGEgc29zcGV0dGF0YSBlIGxhIHZpdHRpbWEgY29udGFubyA2MTMgcGV6emkgaW4gdHV0dG8gZSBub24gc2kgbW9udGVyYW5ubyBkYSBzb2xlLg==")}</p><p>${leggi("TnVtZXJvIGRpIHJlcGVydG86IDIxMzU3LiBMYSBjb25zZWduYSBhdnZlcnLDoCBkaSBwZXJzb25hLg==")}</p><p class="auguri"></p><p><button class="link" id="riv">Rivedi la chiusura</button> <button class="link" id="rico">Ricomincia da capo</button></p>`;
    $(".auguri", parole).textContent = `${leggi("QnVvbiBOYXRhbGU=")}, ${NOME}`;
    $("#riv").onclick = mostra; $("#rico").onclick = confermaRicomincia;
    [...parole.children].forEach((e, i) => attese.push(setTimeout(() => e.classList.add("on"), fermo() ? 0 : 200 + i * 1300 + (i > 2 ? 500 : 0))));
    attese.push(setTimeout(() => { if (vivo) fermaNeve = neve(); }, fermo() ? 0 : 4400));
  };
  let fermaNeve = null;
  const ferma = Figura.chiusura(cv, fermo(), fine);
  attese.push(setTimeout(fine, 32000));   /* rete di sicurezza: il testo arriva comunque */
  pulisci = () => { vivo = false; ferma(); if (fermaNeve) fermaNeve(); attese.forEach(clearTimeout); };
}
function neve() {
  const c = $("#neve"), x = c.getContext("2d"); let id = 0, w, h; const d = Math.min(2, devicePixelRatio || 1);
  const mis = () => { w = c.clientWidth; h = c.clientHeight; c.width = w * d; c.height = h * d; x.setTransform(d, 0, 0, d, 0, 0); if (fermo()) giro(0); };
  const f = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), r: .8 + Math.random() * 1.9, v: .02 + Math.random() * .035, s: Math.random() * 6 }));
  const t0 = performance.now();
  function giro(t) {
    const e = fermo() ? 0 : (t - t0) / 1000; x.clearRect(0, 0, w, h); x.fillStyle = "#fff";
    for (const q of f) { const y = fermo() ? q.y : ((q.y - 1) + e * q.v * 1.6); if (y < 0) continue; x.globalAlpha = .22 + q.r * .16; x.beginPath(); x.arc(q.x * w + Math.sin(e * .6 + q.s) * 12, (y % 1) * h, q.r, 0, 7); x.fill(); }
    if (!fermo()) id = requestAnimationFrame(giro);
  }
  mis(); addEventListener("resize", mis); if (!fermo()) id = requestAnimationFrame(giro);
  return () => { cancelAnimationFrame(id); removeEventListener("resize", mis); };
}

if (st.fase === 7 && !inProva) archiviato(); else mostra();
})();
