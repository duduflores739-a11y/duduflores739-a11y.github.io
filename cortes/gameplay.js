// 🎮 Gameplay no celular (12/23): o básico pra publicar uma gravação, comandado pelo telefone (áudio, começo/fim suaves, capa, exportar, publicar).
// Quem faz tudo é o E2 CUT do PC. Edição avançada (zoom, replay, efeitos) é lá.
// Fala direto com o PC pelo mesmo túnel das prévias dos cortes (o endereço vem no estado). Usa o que o index.html já tem: $, el, esc, aviso, mmss, est, imgs, carregaHls.
(function () {
  const st = document.createElement("style");
  st.textContent = `
  .modo { display:flex; background:var(--s3); border-radius:13px; padding:3px; margin-top:8px; }
  .modo button { flex:1; border:0; background:none; padding:8px; border-radius:10px; font-weight:650; font-size:14px; color:var(--sub); }
  .modo button.on { background:var(--s1); color:var(--ac2); box-shadow:0 1px 4px rgba(20,22,40,.14); }
  body.gp header h1 { display:none; } body.gp header .subt { margin-top:8px; }
  body.gp #navCortes, body:not(.gp) #navGp { display:none; }
  .gp-video { position:relative; border-radius:16px; overflow:hidden; background:#000; aspect-ratio:16/9; }
  .gp-video video { width:100%; height:100%; display:block; }
  .gp-video .espera { position:absolute; inset:0; display:grid; place-items:center; text-align:center; color:#fff; background:rgba(0,0,0,.55); font-size:14px; padding:16px; pointer-events:none; }
  .gp-tl { position:relative; height:44px; border-radius:10px; background:var(--s3); overflow:hidden; margin:10px 0 4px; touch-action:none; }
  .gp-tl i { position:absolute; top:0; bottom:0; border-radius:3px; }
  .gp-tl .ag { width:3px; background:var(--txt); border-radius:2px; box-shadow:0 0 0 1.5px var(--s1); z-index:3; }
  .gp-b { border:1px solid var(--linha2); background:var(--s2); color:var(--txt); border-radius:11px; padding:10px 12px; font-weight:650; font-size:13.5px; min-height:42px; }
  .gp-b:active { background:var(--s3); } .gp-b.ok { background:rgba(22,163,74,.12); color:var(--ok); border-color:rgba(22,163,74,.35); } .gp-b:disabled { opacity:.45; }
  .gp-l { display:flex; gap:8px; align-items:center; } .gp-l .gp-b { flex:1; }
  .gp-tempo { display:flex; justify-content:space-between; font-size:12.5px; color:var(--sub); margin:0 2px 10px; font-variant-numeric:tabular-nums; }
  .gp-vol { display:flex; align-items:center; gap:8px; padding:9px 0; } .gp-vol span { flex:1; } .gp-vol b { width:52px; text-align:center; font-variant-numeric:tabular-nums; } .gp-vol .gp-b { width:48px; font-size:20px; padding:6px 0; }
  .gp-capa { width:100%; aspect-ratio:16/9; border-radius:14px; background:var(--s3) center/cover; display:grid; place-items:center; color:var(--sub); }
  .gp-capas { display:flex; gap:8px; overflow-x:auto; margin-top:8px; } .gp-capas button { flex:none; width:120px; height:68px; border-radius:9px; border:2px solid var(--linha2); background:var(--s3) center/cover; }
  .gp-ped { display:flex; gap:8px; align-items:center; } .gp-ped textarea { flex:1; min-width:0; } .gp-ped .bt { flex:none; width:58px; } #gp-cAbas .seg button { padding:9px 4px; font-size:12.5px; }
  .gp-fx { padding:12px 0; border-top:1px solid var(--linha); } .gp-fx:first-child { border-top:0; padding-top:6px; } .gp-fx .nome { margin-bottom:8px; } .gp-fx .seg { margin-bottom:2px; }
  .gp-gr { display:grid; grid-template-columns:repeat(3,1fr); gap:8px; } .gp-gr button { position:relative; border:2px solid transparent; border-radius:11px; padding:0; aspect-ratio:16/9; background:var(--s3) center/cover; overflow:hidden; color:var(--txt); font-weight:650; font-size:13px; }
  .gp-gr button.on { border-color:var(--ac); box-shadow:0 0 0 2px rgba(249,115,22,.25); } .gp-gr button span { position:absolute; left:4px; bottom:4px; background:rgba(0,0,0,.68); color:#fff; border-radius:6px; padding:1px 6px; font-size:11px; } .gp-gr.q button { aspect-ratio:1; }
  .gp-ref { display:flex; gap:10px; padding:10px 0; border-top:1px solid var(--linha); } .gp-ref:first-child { border-top:0; } .gp-ref > i { width:104px; height:62px; border-radius:10px; background:var(--s3) center/cover; flex:none; } .gp-ref .seg button { padding:8px 6px; font-size:12px; }
  .gp-pr { padding:12px 14px; } .gp-pr summary { padding:9px 0; font-weight:650; font-size:13.5px; color:var(--ac2); } .gp-pr textarea { font-size:14px; } details.gp-d > summary { padding:12px 2px; font-weight:650; font-size:14.5px; }
  .gp-aj { padding:9px 0; border-top:1px solid var(--linha); } .gp-aj:first-child { border-top:0; } .gp-aj input[type=range] { width:100%; margin-top:6px; } .gp-aj label { display:flex; justify-content:space-between; font-size:13.5px; } .gp-aj select, .gp-aj input[type=text] { margin-top:6px; }
  .gp-tit { display:block; width:100%; text-align:left; margin-top:6px; }
  .chips.quebra .chip { min-height:42px; } #gp-titulo, #gp-pub { margin-top:16px; } #gp-titulo .rotulo { min-height:42px; }`;
  document.head.append(st);

  const VAZIO = { s: null, aba: "gravacao", falhas: 0, enviando: false };
  const G = window.GP = Object.assign({}, VAZIO);
  let th = null, thAba = "criar", thFalha = 0, cenaPed = null, buscaTx = "", tjVisto = null, flVisto = null;   // 🖼 aba Capa
  let video = null, hls = null, fonteM = "", tVoltar = null, opc = null, escolhida = null, verLista = false, partes = {}, dentro = null, timer = 0;
  const demo = new URLSearchParams(location.search).has("demo");
  const base = () => { const T = est().tunel; return T && T.url ? `${T.url}/p/${T.tk}/gp/` : null; };
  const A = () => G.s && G.s.aberto, trab = () => (G.s && G.s.trab && G.s.trab.estado === "rodando" ? G.s.trab : null);

  // ---------- conversa com o PC
  async function busca() {
    clearTimeout(timer);
    if (!document.body.classList.contains("gp") || document.hidden) return;
    const b = base();
    if (demo) G.s = G.s || window.GP_DEMO;
    else if (b) {
      try {
        const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 12000);
        const j = await fetch(b + "estado", { signal: ctl.signal, cache: "no-store" }).then((r) => r.json()); clearTimeout(to);
        if (j.ok) { const antes = G.s; G.s = j; G.falhas = 0; terminou(antes, j); } else G.falhas++;
      } catch (e) { G.falhas++; }
    }
    if (G.aba === "capa" && b && A()) {
      try { const j = await fetch(b + "thumb", { cache: "no-store" }).then((r) => r.json()); if (j.ok) { th = j; thFalha = 0; thMudou(); } else thFalha++; } catch (e) { thFalha++; }
    }
    pinta(); timer = setTimeout(busca, trab() || thOcupada() ? 1500 : 3000);
  }
  function terminou(a, d) {   // o PC acabou o que estava fazendo: diz o que deu
    const x = a && a.trab, y = d.trab;
    if (!x || !y || x.estado !== "rodando" || y.estado === "rodando") return;
    if (y.estado === "erro") return aviso(y.erro || "O PC não conseguiu", false);
    if (y.estado === "cancelado") return aviso("Cancelado");
    if (y.aviso) mostraTexto(y.tipo === "preparar" ? "Vídeo pronto pra revisar 🎬" : "Pronto", y.aviso);
    else aviso({ preparar: "Vídeo pronto pra revisar ✓", audio: "Áudio ajustado ✓", exportar: "Pronto ✓", sugerir: "Títulos prontos ✓" }[y.tipo] || "Feito ✓");
    if (y.tipo === "preparar") { G.aba = "editar"; marcaNav(); }
  }
  async function manda(acao, extra, ok) {
    if (demo) { aviso("Demonstração: aqui o PC faria isso"); return { ok: true }; }
    const b = base(); if (!b) { aviso("O PC não respondeu ainda", false); return null; }
    if (G.enviando) return null;
    G.enviando = true; document.querySelectorAll(".gp-b,.bt.ac").forEach((x) => (x.disabled = true));
    try {
      const j = await fetch(b + "cmd", { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ acao, ...extra }) }).then((r) => r.json());
      if (!j.ok) aviso(j.erro || "Não deu", false); else if (ok) aviso(ok);
      return j.ok ? j : null;
    } catch (e) { aviso("Sem resposta do PC. Confira a internet.", false); return null; }
    finally { G.enviando = false; partes = {}; document.querySelectorAll(".gp-b,.bt.ac").forEach((x) => (x.disabled = false)); busca(); }
  }
  function folha(tit, corpo) {
    const f = el(`<div class="folha"><div><h3>${esc(tit)}</h3></div></div>`), d = f.firstElementChild;
    d.append(corpo); const b = el(`<div class="acoes"><button class="bt fantasma">Fechar</button></div>`); d.append(b);
    b.firstElementChild.onclick = () => f.remove(); f.onclick = (e) => { if (e.target === f) f.remove(); };
    document.body.append(f); return f;
  }
  function mostraTexto(t, x) { folha(t, el(`<p style="margin:6px 0 4px;line-height:1.5">${esc(x)}</p>`)); }

  // ---------- desenha: cada parte só se refaz quando o que ela mostra mudou (o vídeo nunca é refeito no meio)
  function parte(id, dados, faz) {
    let c = partes[id];
    if (!c) { const no = document.getElementById("gp-" + id); if (!no) return; c = partes[id] = { no, sig: null }; }
    const sig = JSON.stringify(dados);
    const f = document.activeElement;
    if (c.sig === sig || (f && c.no.contains(f) && /^(TEXTAREA|INPUT)$/.test(f.tagName))) return;
    c.sig = sig; c.no.innerHTML = ""; faz(c.no);
  }
  function pinta() {
    if (!document.body.classList.contains("gp")) return;
    const t = $("#tela"), sem = !demo && !base(), lig = E ? E.ligado : false;
    $("#subt").innerHTML = G.s && G.falhas < 3 ? `<span class="ponto ok"></span>PC ligado · E2 CUT aberto` : `<span class="ponto ${lig ? "alerta" : "ruim"}"></span>${lig ? "Procurando o PC…" : "PC desligado ou E2 CUT fechado"}`;
    const quer = !G.s ? "nada" : G.aba;
    if (dentro !== quer) {
      if (dentro === "editar" && video) { tVoltar = video.currentTime; video.pause(); }
      soltaVideo(); t.innerHTML = ""; partes = {}; dentro = quer;
      const ids = { nada: ["nada"], gravacao: ["trab", "atual", "grav", "opc", "proj"], editar: ["trab", "video", "tl", "corpo"], capa: ["trab", "cTopo", "cImgs", "cAbas", "cPane"], youtube: ["trab", "estado", "capa", "titulo", "pub"] }[quer];
      ids.forEach((i) => t.append(el(`<div id="gp-${i}"></div>`)));
    }
    if (quer === "nada") return parte("nada", [sem, lig, est().gameplay, G.falhas > 2, !!E], (n) => n.append(
      !E ? el(`<div class="card" style="height:160px;opacity:.5"></div>`)
        : !lig ? vazio("💤", "O PC não respondeu", "Ligue o PC e abra o E2 CUT. Aqui atualiza sozinho.")
        : est().v && !est().gameplay ? vazio("⬆", "Atualize o E2 CUT no PC", "O Gameplay pelo celular precisa da versão nova do E2 CUT.")
        : vazio("📡", "Ligando direto no seu PC…", G.falhas > 2 ? "Está demorando. Confira a internet do PC; aqui continua tentando." : "Leva alguns segundos.")));
    if (!demo && G.s.api !== 2) return parte("trab", "velho", (n) => n.append(vazio("⬆", "Atualize o E2 CUT no PC", "Abra o E2 CUT, clique em Atualizar e volte aqui.")));
    pintaTrab();
    ({ gravacao: pintaGravacao, editar: pintaEditar, capa: pintaCapa, youtube: pintaYoutube })[quer]();
  }
  function pintaTrab() {
    const w = trab();
    parte("trab", w, (n) => {
      if (!w) return;
      const nome = { preparar: "Preparando o vídeo", audio: "Ajustando o áudio", exportar: "Exportando", sugerir: "Escrevendo os títulos" }[w.tipo] || "Trabalhando";
      const c = el(`<div class="card"><div style="display:flex;justify-content:space-between;gap:10px"><b>${nome}…</b><span class="peq">${Math.round(w.pct)}%</span></div>
        <div class="peq" style="margin-top:2px">${esc(w.etapa || "")}${w.falta > 5 ? " · faltam " + (w.falta >= 90 ? Math.round(w.falta / 60) + " min" : Math.round(w.falta) + " s") : ""}</div><div class="barra"><i style="width:${Math.max(2, w.pct)}%"></i></div>
        <div class="gp-l" style="margin-top:10px"><span class="peq cresce">Pode fechar o app: o PC continua.</span><button class="gp-b" style="flex:none">Cancelar</button></div></div>`);
      c.querySelector("button").onclick = () => { if (confirm("Cancelar o que o PC está fazendo?")) manda("cancelar", {}, "Cancelando…"); };
      n.append(c);
    });
  }

  // ---------- 1) gravação
  function pintaGravacao() {
    const a = A(), gr = est().gravacoes || (demo ? window.GP_DEMO.gravs : []);
    if (!opc && G.s.opcoes) opc = { ...G.s.opcoes };
    if (!escolhida && gr.length) escolhida = gr[0].video;
    parte("atual", [a && [a.nome, a.dur]], (n) => {
      if (!a) return;
      const c = el(`<div class="card"><div class="gp-l"><div class="cresce"><div class="peq">Aberta agora no PC</div><div class="nome">${esc(a.nome)}</div><div class="peq">${mmss(a.dur)}</div></div><button class="gp-b ok" style="flex:none">Continuar</button></div></div>`);
      c.querySelector("button").onclick = () => vai("editar"); n.append(c);
    });
    parte("grav", [gr.map((g) => [g.video, !!imgs[g.img]]), escolhida, verLista], (n) => {
      n.append(secao("Gravação", gr.length > 1 ? `<button>${verLista ? "Fechar" : "Trocar"}</button>` : ""));
      const bt = n.querySelector(".secao button"); if (bt) bt.onclick = () => { verLista = !verLista; pinta(); };
      const l = el(`<div class="lista"></div>`); n.append(l);
      if (!gr.length) return l.append(el(`<div class="item"><div class="peq">Nenhuma gravação na pasta Vídeos do PC ainda.</div></div>`));
      gr.filter((g) => verLista || g.video === escolhida).slice(0, 15).forEach((g) => {
        const src = imgs[g.img];
        const b = el(`<button class="item ${g.video === escolhida ? "on" : ""}"><div class="grav-capa" style="${src ? `background-image:url(${src})` : ""}">${src ? "" : "🎮"}</div><div class="cresce"><div class="nome dois">${esc(g.nome)}</div>
          <div class="peq">${new Date(g.t * 1000).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" }).replace(".", "")} · ${g.mb >= 1024 ? (g.mb / 1024).toFixed(1) + " GB" : g.mb + " MB"}</div></div></button>`);
        b.onclick = () => { escolhida = g.video; verLista = false; pinta(); }; l.append(b);
      });
    });
    parte("opc", [opc, !!trab(), escolhida, G.s.pode], (n) => {
      if (!opc) return;
      n.append(secao("O PC vai fazer"));
      const c = el(`<div class="card" style="padding-top:6px;padding-bottom:6px"></div>`);
      [["audio", "Áudio básico", "Voz de YouTube no microfone e Jogo de fundo no jogo"], ["musica", "Tirar música do jogo", "evita direitos autorais; demora mais"]].forEach(([k, r, d]) => {
        const l = el(`<div class="chave"><span>${r}<br><small class="peq">${d}</small></span><button class="sw ${opc[k] ? "on" : ""}" aria-label="${r}"></button></div>`); l.querySelector("button").onclick = () => { opc[k] = !opc[k]; pinta(); }; c.append(l); });
      n.append(c, el(`<div class="peq" style="margin:-2px 4px 10px">🌑 O começo e o fim suaves entram sempre, sozinhos.</div>`));
      if (opc.musica && !G.s.pode.musica) n.append(nota("Pra tirar música, baixe a IA de sons no PC (aba 🎙 Voz › Música)."));
      const b = el(`<button class="bt ac" style="width:100%;margin-top:8px">⚡ Preparar o vídeo</button>`); b.disabled = !!trab() || !escolhida;
      b.onclick = async () => {
        if (A() && !confirm(`O PC vai abrir esta gravação num projeto novo. O que está aberto agora (“${A().nome}”) fica salvo. Continuar?`)) return;
        if (await manda("preparar", { video: escolhida, ...opc })) window.scrollTo(0, 0);
      };
      n.append(b, el(`<div class="peq" style="text-align:center;margin-top:8px">Zoom, replay, efeitos e cortes no meio: use o E2 CUT no PC.</div>`));
    });
    parte("proj", [G.s.projetos, !!trab()], (n) => {
      const l = (G.s.projetos || []).filter((p) => !a || p.nome !== a.nome); if (!l.length) return;
      n.append(secao("Projetos do PC")); const li = el(`<div class="lista"></div>`); n.append(li);
      l.forEach((p) => { const b = el(`<button class="item"><div class="cresce"><div class="nome">${esc(p.nome)}</div><div class="peq">${mmss(p.dur)} · ${quando(p.quando * 1000)}</div></div>${IC.seta}</button>`);
        b.disabled = !!trab(); b.onclick = async () => { if (confirm(`Abrir “${p.nome}” no PC? O que está aberto agora fica salvo.`) && await manda("abrir_projeto", { id: p.id }, "Aberto no PC ✓")) vai("editar"); }; li.append(b); });
    });
  }

  // ---------- 2) editar: vídeo + linha do tempo + (etapas | mexer aqui)
  function soltaVideo() { if (hls) { hls.destroy(); hls = null; } if (video) { video.pause(); video.removeAttribute("src"); video.load(); } video = null; fonteM = ""; }
  const agora = () => (tVoltar != null ? tVoltar : video ? video.currentTime || 0 : 0);
  function espera(t) { const e = document.querySelector(".gp-video .espera"); if (e) { e.textContent = t || ""; e.style.display = t ? "" : "none"; } }
  async function carregaVideo() {
    const a = A(); if (!video || !a || demo || fonteM === a.m || trab() && trab().tipo === "preparar") return;
    const m = (fonteM = a.m), v = video, t = tVoltar != null ? tVoltar : v.currentTime || 0, tocava = !v.paused && !v.ended;
    if (t > 0.3) tVoltar = t;   // (a troca do vídeo zera o relógio: guarda onde ele estava)
    espera("Preparando a prévia…");
    try {
      const j = await fetch(base() + "previa", { cache: "no-store" }).then((r) => r.json());
      if (video !== v || fonteM !== m) return;
      if (!j.ok) { espera(j.erro || "A prévia não abriu"); setTimeout(() => { if (fonteM === m) fonteM = ""; }, 4000); return; }
      const url = base() + j.url, ir = Math.min(t, Math.max(0, j.dur - 0.5));
      const pronto = () => { if (ir > 0.3) v.currentTime = ir; tVoltar = null; if (tocava) v.play().catch(() => {}); espera(""); };
      v.addEventListener("loadedmetadata", pronto, { once: true });
      if (hls) { hls.destroy(); hls = null; }
      if (v.canPlayType("application/vnd.apple.mpegurl")) { v.src = url; v.load(); }
      else { await carregaHls(); if (video !== v || fonteM !== m) return; hls = new Hls({ startPosition: ir, maxBufferLength: 20, fragLoadingTimeOut: 60000 }); hls.loadSource(url); hls.attachMedia(v); }
    } catch (e) { if (fonteM === m) { espera("O vídeo não abriu. Tentando de novo…"); setTimeout(() => { if (fonteM === m) fonteM = ""; }, 4000); } }
  }
  function pintaEditar() {
    const a = A();
    if (!a) return parte("corpo", "sem", (n) => { const v = vazio("🎬", "Nenhum vídeo aberto", "Escolha uma gravação e toque em Preparar o vídeo."); const b = el(`<button class="bt ac" style="margin-top:14px">Escolher gravação</button>`); b.onclick = () => vai("gravacao"); v.append(b); n.append(v); });
    parte("video", "fixo", (n) => {
      const b = el(`<div class="gp-video"><video controls playsinline preload="auto"></video><div class="espera"></div></div>`); n.append(b); video = b.firstElementChild;
      espera(demo ? "Prévia (demonstração)" : "Preparando a prévia…");
      video.addEventListener("timeupdate", agulha); video.addEventListener("seeking", () => espera("Buscando esse ponto…")); video.addEventListener("waiting", () => espera("Carregando…"));
      ["seeked", "playing", "canplay"].forEach((x) => video.addEventListener(x, () => espera("")));
    });
    carregaVideo();
    parte("tl", [a.dur], (n) => {
      const tl = el(`<div class="gp-tl"><i style="left:0;width:100%;background:rgba(124,92,255,.35)"></i><i class="ag"></i></div>`), em = (e) => { const r = tl.getBoundingClientRect(); return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); };
      const mostra = (e) => { tl.querySelector(".ag").style.left = 100 * em(e) + "%"; const x = document.getElementById("gpTempo"); if (x) x.textContent = mmss(em(e) * a.dur); };
      tl.onpointerdown = (e) => { tl.setPointerCapture(e.pointerId); tl.arrasta = true; mostra(e); }; tl.onpointermove = (e) => { if (tl.arrasta) mostra(e); };
      tl.onpointerup = (e) => { tl.arrasta = false; const t = em(e) * a.dur; if (video && video.readyState) { tVoltar = null; video.currentTime = t; } else tVoltar = t; agulha(); }; tl.onpointercancel = () => { tl.arrasta = false; agulha(); };
      n.append(tl, el(`<div class="gp-tempo"><b id="gpTempo"></b><span>${mmss(a.dur)}</span></div>`)); agulha();
    });
    parte("corpo", [a.faixas, a.abaixa, a.musicas, a.nota, a.desfaz, a.refaz, !!trab()], (n) => {
      const w = !!trab(), F = Object.fromEntries(a.faixas.map((f) => [f.k, f]));
      if (a.nota) n.append(nota(a.nota, "info"));
      n.append(el(`<div class="rotulo">Áudio</div>`)); const c = el(`<div class="card" style="padding-top:8px;padding-bottom:8px"></div>`); n.append(c);
      [["voz", "🎤 Microfone", "🎙 Voz de YouTube"], ["jogo", "🎮 Jogo", "🎮 Jogo de fundo"]].forEach(([k, r, pre]) => {
        const f = F[k], l = el(`<div class="gp-fx"><div class="nome">${r}</div></div>`); c.append(l);
        if (f.vol == null) return l.append(el(`<div class="peq">Essa gravação não tem ${k === "voz" ? "o microfone" : "o som do jogo"} numa faixa separada.</div>`));
        const s = el(`<div class="seg"><button class="${f.pre ? "" : "on"}">Nenhuma</button><button class="${f.pre ? "on" : ""}">${pre}</button></div>`); [...s.children].forEach((b, i) => { b.disabled = w; b.onclick = () => { if (!!i !== f.pre) manda("predef", { faixa: k, on: !!i }, i && k === "voz" ? "" : "Mudado ✓"); }; });
        const v = el(`<div class="gp-vol"><span class="peq">Volume</span><button class="gp-b" aria-label="${r} mais baixo">−</button><b>${f.vol}%</b><button class="gp-b" aria-label="${r} mais alto">+</button></div>`), [m, p] = v.querySelectorAll(".gp-b");
        m.disabled = w || f.vol <= 0; p.disabled = w || f.vol >= 200; m.onclick = () => manda("volume", { quem: k, vol: Math.max(0, f.vol - 10) }); p.onclick = () => manda("volume", { quem: k, vol: Math.min(200, f.vol + 10) }); l.append(s, v);
        if (k === "jogo" && F.voz.vol != null) { l.append(el(`<div class="peq" style="padding:2px 0 6px">Abaixar o jogo quando eu falo</div>`)); const q = el(`<div class="seg"></div>`);
          [["", "Não"], ["leve", "Pouco"], ["medio", "Médio"], ["forte", "Muito"]].forEach(([x, rr]) => { const b = el(`<button class="${a.abaixa === x ? "on" : ""}">${rr}</button>`); b.disabled = w; b.onclick = () => manda("abaixa", { v: x }, "Ajustado ✓"); q.append(b); }); l.append(q); }
      });
      if (a.musicas) c.append(el(`<div class="peq" style="padding-top:8px">🎵 Música tirada em ${a.musicas} trecho${a.musicas > 1 ? "s" : ""}.</div>`));
      n.append(el(`<div class="card" style="padding:12px 16px"><b>🌑 Começo e fim suaves</b><div class="peq">Sempre ligados: o vídeo abre do preto e termina no preto, com o som junto.</div></div>`));
      const d = el(`<details class="gp-d"><summary>✂ Cortar o começo ou o final (opcional)</summary><div class="gp-l"><button class="gp-b">Começar aqui</button><button class="gp-b">Terminar aqui</button></div><div class="peq" style="margin:8px 2px">Ande no vídeo até o ponto e toque. O que ficar de fora sai do vídeo; a gravação não muda.</div></details>`), bs = d.querySelectorAll(".gp-b"); n.append(d);
      d.open = !!G.cortando; d.ontoggle = () => (G.cortando = d.open);
      [["comeco", (t) => `Tirar tudo antes de ${mmss(t)}?`, (t) => 0], ["fim", (t) => `Tirar tudo depois de ${mmss(t)}?`, (t) => Math.max(0, t - 4)]].forEach(([lado, txt, volta], i) => { const b = bs[i]; b.disabled = w; b.onclick = async () => { if (video) video.pause(); const t = agora(); if (confirm(txt(t)) && await manda("cortar", { lado, t }, "Feito ✓")) tVoltar = volta(t); }; });
      const u = el(`<div class="gp-l" style="margin:4px 0 12px"><button class="gp-b">↩ Desfazer</button><button class="gp-b">↪ Refazer</button></div>`); u.children[0].disabled = w || !a.desfaz; u.children[1].disabled = w || !a.refaz; u.children[0].onclick = () => manda("desfazer", {}, "Desfeito ✓"); u.children[1].onclick = () => manda("refazer", {}, "Refeito ✓"); n.append(u);
      const g = el(`<button class="bt ac" style="width:100%">Fazer a capa ›</button>`); g.onclick = () => vai("capa"); n.append(g);
    });
  }
  function agulha() {
    const a = A(); if (!a) return; const g = document.querySelector(".gp-tl"); if (g && g.arrasta) return; const t = agora();
    if (g) g.querySelector(".ag").style.left = (100 * t) / a.dur + "%"; const x = document.getElementById("gpTempo"); if (x) x.textContent = mmss(t);
  }

  // ---------- 3) YouTube
  function pintaYoutube() {
    const a = A(); if (!a) return parte("estado", "sem", (n) => n.append(vazio("🎬", "Nenhum vídeo aberto", "Escolha uma gravação na aba Gravação.")));
    const P = a.pub, env = G.s.envio, b = base();
    parte("estado", [a.exportado, env && [env.estado, env.link, env.aviso_thumb, env.erro], G.s.yt], (n) => {
      if (env && env.estado === "pronto" && env.link) { const c = el(`<div class="card"><b>No YouTube ✓</b><div class="peq" style="margin:4px 0 10px">${esc(env.aviso_thumb || "O vídeo subiu.")}</div><a class="gp-b" style="display:inline-block;text-decoration:none" target="_blank" rel="noopener">Abrir o vídeo</a></div>`); if (/^https:\/\/youtu\.be\/[\w-]+$/.test(env.link)) c.querySelector("a").href = env.link; n.append(c); }
      if (!G.s.yt.ligado) n.append(nota("O seu canal não está ligado no E2 CUT. No PC: Publicar › Ligar o canal. Dá pra exportar mesmo assim."));
    });
    parte("capa", [P.capa], (n) => {
      n.append(el(`<div class="rotulo">Capa</div>`), el(`<div class="gp-capa" style="${P.capa && b ? `background-image:url(${b}capa?k=${P.capa})` : ""}">${P.capa ? "" : "Sem capa escolhida"}</div>`));
      const l = el(`<button class="gp-b" style="width:100%;margin-top:8px">${P.capa ? "Trocar a capa" : "🖼 Fazer a capa"}</button>`); l.onclick = () => vai("capa"); n.append(l);
    });
    parte("titulo", [P.titulo, P.titulos, P.descricao, !!trab()], (n) => {
      n.append(el(`<div class="rotulo" style="display:flex;justify-content:space-between;align-items:center">Título<button class="gp-b" style="text-transform:none;letter-spacing:0">✨ Sugerir</button></div>`)); const s = n.querySelector("button"); s.disabled = !!trab(); s.onclick = () => manda("sugerir", {});
      const t = el(`<textarea class="campo" rows="2" maxlength="100" placeholder="Título do vídeo"></textarea>`); t.value = P.titulo; t.onblur = () => { if (t.value.trim() !== P.titulo) manda("textos", { titulo: t.value }, "Título salvo ✓"); }; n.append(t);
      P.titulos.filter((x) => x !== P.titulo).slice(0, 5).forEach((x) => { const b = el(`<button class="gp-b gp-tit">${esc(x)}</button>`); b.onclick = () => manda("textos", { titulo: x }, "Título trocado ✓"); n.append(b); });
      n.append(el(`<div class="rotulo">Descrição</div>`)); const d = el(`<textarea class="campo" rows="4" maxlength="4800" placeholder="Descrição do vídeo"></textarea>`); d.value = P.descricao; d.onblur = () => { if (d.value !== P.descricao) manda("textos", { descricao: d.value }, "Descrição salva ✓"); }; n.append(d);
    });
    parte("pub", [a.exportado, G.priv, G.ag, G.s.yt, !!trab(), P.titulo], (n) => {
      n.append(el(`<div class="rotulo">Como publicar</div>`)); const c = el(`<div class="chips quebra"></div>`), pr = G.priv || (G.priv = "private");
      [["private", "Privado"], ["unlisted", "Não listado"], ["agendar", "Agendar"], ["public", "Público"]].forEach(([k, r]) => { const b = el(`<button class="chip ${pr === k ? "on" : ""}">${r}</button>`); b.onclick = () => { G.priv = k; pinta(); }; c.append(b); }); n.append(c);
      if (pr === "agendar") { const i = el(`<input class="campo" type="datetime-local" style="margin-top:8px">`); i.value = G.ag || ""; i.onchange = () => (G.ag = i.value); n.append(i); }
      const nomeP = { private: "como PRIVADO (só você vê)", unlisted: "como NÃO LISTADO (só quem tem o link)", public: "como PÚBLICO (todo mundo vê)" };
      const e = el(`<button class="bt ac" style="width:100%;margin-top:14px">⬆ ${a.exportado ? "Enviar pro YouTube" : "Exportar e enviar"}</button>`); e.disabled = !!trab() || !G.s.yt.ligado;
      e.onclick = () => {
        if (!P.titulo) return aviso("Escreva o título primeiro", false);
        if (pr === "agendar" && !(G.ag && new Date(G.ag) > Date.now() + 9e5)) return aviso("Escolha um horário daqui a mais de 15 minutos", false);
        const como = pr === "agendar" ? `AGENDADO pra ${new Date(G.ag).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}` : nomeP[pr];
        if (confirm(`Enviar pro canal${G.s.yt.canal ? " " + G.s.yt.canal : ""} ${como}?\n\n“${P.titulo}”`)) manda("exportar", { enviar: true, privacidade: pr === "agendar" ? "private" : pr, agendar: pr === "agendar" ? new Date(G.ag).toISOString().replace("Z", "+00:00") : "" });
      };
      const s = el(`<button class="gp-b" style="width:100%;margin-top:8px">${a.exportado ? "Exportado no PC ✓" : "Só exportar no PC"}</button>`); s.disabled = !!trab() || a.exportado; s.onclick = () => manda("exportar", { enviar: false }); n.append(e, s);
    });
  }
  // ---------- 4) 🖼 capa: as ferramentas de thumbnail do PC
  const im = (i, g) => `${base()}img?i=${i}${g ? "&g=1" : ""}`;
  const flRoda = () => !!(th && th.flow && th.flow.estado === "rodando");
  const thOcupada = () => !!th && (flRoda() || (th.tj && th.tj.estado === "rodando") || (th.pers && th.pers.estado === "rodando") || (th.busca && th.busca.estado === "rodando"));
  function thMudou() {   // o que terminou no PC desde a última olhada
    const j = th.tj, f = th.flow;
    if (tjVisto === "rodando" && j && j.estado !== "rodando") aviso(j.estado === "erro" ? j.erro || "A IA não conseguiu" : j.tipo === "ideias" ? "Ideias prontas ✓" : "Prompt pronto ✓", j.estado !== "erro");
    if (flVisto === "rodando" && f && f.estado !== "rodando") aviso(f.estado === "pronto" ? "Imagens prontas ✓" : f.estado === "erro" ? "Não saiu: " + (f.erro || "") : "Cancelado", f.estado !== "erro");
    tjVisto = j && j.estado; flVisto = f && f.estado;
  }
  function progresso(txt, pct, cancela) {
    const c = el(`<div class="card" style="padding:12px 14px"><div style="display:flex;justify-content:space-between;gap:10px"><b>${esc(txt)}</b><span class="peq">${pct == null ? "" : Math.round(pct) + "%"}</span></div><div class="barra"><i style="width:${pct == null ? 35 : Math.max(3, pct)}%"></i></div></div>`);
    if (cancela) { const b = el(`<button class="gp-b" style="margin-top:9px">Cancelar</button>`); b.onclick = cancela; c.append(b); } return c;
  }
  function pintaCapa() {
    const a = A(); if (!a) return parte("cTopo", "sem", (n) => n.append(vazio("🎬", "Nenhum vídeo aberto", "Escolha uma gravação na aba Gravação.")));
    if (!th) return parte("cTopo", ["esp", thFalha > 2], (n) => n.append(vazio("🖼", thFalha > 2 ? "A capa não abriu ainda" : "Abrindo as ferramentas da capa…", thFalha > 2 ? "O PC está ocupado. Aqui continua tentando." : "Leva alguns segundos.")));
    const b = base(), f = th.flow, ps = th.pers;
    parte("cTopo", [th.capa, f, ps, th.tj], (n) => {
      n.append(el(`<div class="gp-capa" style="${th.capa ? `background-image:url(${b}capa?k=${th.capa})` : ""}">${th.capa ? "" : "Sem capa escolhida"}</div>`), el(`<div class="peq" style="margin:6px 2px 10px">${th.capa ? "É a capa que vai pro YouTube." : "Crie uma imagem ou use uma cena do vídeo."}</div>`));
      if (ps && ps.estado === "rodando") n.append(progresso(ps.etapa || "Olhando o vídeo…", ps.pct, () => manda("th_cancelar", {}, "Cancelando…"))); else if (ps && ps.estado === "erro") n.append(nota("Não deu pra analisar: " + (ps.erro || "")));
      if (th.tj && th.tj.estado === "rodando") n.append(progresso("A IA está escrevendo…", null));
      if (f && f.estado === "rodando") n.append(progresso("🎨 " + f.etapa + (f.falta ? ` · ~${f.falta} s` : ""), f.pct, () => manda("th_cancelar", {}, "Cancelando…"))); else if (f && f.estado === "erro") n.append(nota("A imagem não saiu: " + (f.erro || "")));
    });
    parte("cImgs", [th.imgs], (n) => {
      if (!th.imgs.length) return; n.append(el(`<div class="rotulo">Imagens feitas (toque pra ver grande)</div>`)); const g = el(`<div class="gp-gr"></div>`);
      th.imgs.forEach((x) => { const k = el(`<button class="${x.pub ? "on" : ""}" aria-label="Ver imagem" style="background-image:url(${im(x.i)})">${x.pub ? "<span>✓ capa</span>" : ""}</button>`); k.onclick = () => verImagem(x); g.append(k); }); n.append(g);
    });
    parte("cAbas", [thAba, th.refs.length], (n) => {
      const s = el(`<div class="seg" style="margin:16px 0 12px"></div>`); [["criar", "✨ Criar"], ["cenas", "🎞 Cenas" + (th.refs.length ? ` (${th.refs.length})` : "")], ["foto", "👤 Foto"], ["ajustes", "🎨 Ajustes"]].forEach(([k, r]) => { const x = el(`<button class="${thAba === k ? "on" : ""}">${r}</button>`); x.onclick = () => { thAba = k; pinta(); }; s.append(x); }); n.append(s);
    });
    ({ criar: paneCriar, cenas: paneCenas, foto: paneFoto, ajustes: paneAjustes })[thAba](b);
  }
  function paneCriar(b) {
    const oc = thOcupada();
    parte("cPane", ["criar", th.prompts, cenaPed, oc, th.pode, th.flow && [th.flow.pid, th.flow.estado], th.foto, th.refs.length], (n) => {
      if (!th.pode.robo) n.append(nota("Pra gerar imagem, deixe a janela do E2 CUT aberta no PC."));
      const c = el(`<div class="card"><div class="nome">Descreva a thumbnail</div><textarea class="campo" rows="3" maxlength="600" style="margin-top:8px" placeholder="Ex.: eu assustado no barco com o jacaré atrás"></textarea><div class="gp-l" style="margin-top:8px"></div><div class="gp-l" style="margin-top:8px"><button class="gp-b">👁 Ver o prompt antes</button><button class="bt ac" style="flex:1">✨ Gerar</button></div></div>`), tx = c.querySelector("textarea"), [lc, lb] = c.querySelectorAll(".gp-l"); n.append(c);
      tx.value = G.pedCapa || ""; tx.oninput = () => (G.pedCapa = tx.value);
      const k = el(`<button class="gp-b">${cenaPed == null ? "🎬 Escolher a cena do vídeo" : "🎬 Cena em " + mmss(cenaPed)}</button>`); k.onclick = () => escolheCena("Em cima de qual cena?", [["Usar esta cena", (t) => { cenaPed = t; pinta(); }]]); lc.append(k);
      if (cenaPed != null) { const x = el(`<button class="gp-b" style="flex:none" aria-label="Tirar a cena">✕</button>`); x.onclick = () => { cenaPed = null; pinta(); }; lc.append(x); }
      const pede = async (gerar) => { const v = tx.value.trim(); if (v.length < 4) return aviso("Descreva a thumbnail", false); tx.blur(); if (await manda("th_pedir", { texto: v, gerar, ...(cenaPed == null ? {} : { t: cenaPed }) }, gerar ? "O PC está criando ✓" : "Escrevendo o prompt…") && gerar) window.scrollTo({ top: 0, behavior: "smooth" }); };
      lb.children[0].disabled = oc; lb.children[1].disabled = oc || !th.pode.robo; lb.children[0].onclick = () => pede(false); lb.children[1].onclick = () => pede(true);
      const q = el(`<button class="gp-b" style="width:100%">🤖 Fazer tudo sozinho<br><small class="peq">acha os personagens, escreve as ideias e gera a imagem</small></button>`); q.disabled = oc || !th.pode.robo; q.onclick = () => { if (confirm("O PC vai olhar o vídeo inteiro, escrever as ideias e gerar uma imagem. Continuar?")) manda("th_pers", { tudo: true }, "Começou ✓"); }; n.append(q);
      n.append(el(`<div class="rotulo" style="display:flex;justify-content:space-between;align-items:center;min-height:42px">Ideias e prompts<button class="gp-b" style="text-transform:none;letter-spacing:0">✨ Escrever ideias</button></div>`)); const bi = n.lastChild.querySelector("button"); bi.disabled = oc; bi.onclick = () => manda("th_ideias", {}, "A IA está olhando o vídeo…");
      if (!th.prompts.length) n.append(el(`<div class="peq" style="padding:4px 2px 12px">Nenhuma ideia ainda. Descreva a sua ou peça pra IA escrever.</div>`));
      th.prompts.slice().reverse().forEach((x) => {
        const p = el(`<div class="card gp-pr"><div class="nome dois" style="-webkit-line-clamp:4">${x.cena ? "🎬 " : ""}${esc(x.ideia || "Ideia")}</div><details><summary>Ver e editar o prompt</summary><textarea class="campo" rows="8" maxlength="2000"></textarea></details><div class="gp-l"><button class="gp-b ok">🎨 Gerar</button><button class="gp-b">📋 Copiar</button><button class="gp-b" style="flex:none" aria-label="Tirar ideia">✕</button></div></div>`), ta = p.querySelector("textarea"), d = p.querySelector("details"), [g, co, ti] = p.querySelectorAll(".gp-b"); n.append(p);
        ta.value = x.prompt; d.open = !!(G.prAb || {})[x.id]; d.ontoggle = () => { (G.prAb = G.prAb || {})[x.id] = d.open; };
        const salva = async () => { if (ta.value.trim() === x.prompt) return true; const r = await manda("th_prompt", { id: x.id, texto: ta.value }, "Prompt salvo ✓"); if (r) x.prompt = ta.value.trim(); return !!r; };
        ta.onblur = () => setTimeout(() => { if (!G.enviando) salva(); }, 200);
        g.disabled = oc || !th.pode.robo; g.onclick = async () => { if (await salva() && await manda("th_gerar", { id: x.id }, "O PC está criando ✓")) window.scrollTo({ top: 0, behavior: "smooth" }); };
        co.onclick = () => navigator.clipboard.writeText(ta.value).then(() => aviso("Prompt copiado ✓")).catch(() => aviso("Não deu pra copiar", false)); ti.onclick = () => { if (confirm("Tirar esta ideia?")) manda("th_prompt", { id: x.id, apagar: true }, "Tirada ✓"); };
      });
    });
  }
  const PAPEIS = [["eu", "🙋 Sou eu"], ["cena", "🎬 Cena"], ["pers", "👥 Personagem"]];
  function poeRef(t) { const c = el(`<div style="display:grid;gap:8px;margin-top:10px"><div class="gp-capa" style="background-image:url(${base()}quadro?t=${t}&m=${th.m})"></div></div>`); let f;
    [["cena", "🎬 É a cena", "a thumbnail recria este quadro"], ["eu", "🙋 Sou eu", "fico no lugar deste personagem"], ["pers", "👥 É um personagem", "só o rosto dele, pra aparecer igual"]].forEach(([k, r, d]) => { const b = el(`<button class="gp-b" style="text-align:left">${r}<br><small class="peq">${d}</small></button>`); b.onclick = () => { f.remove(); manda("th_ref", { t, papel: k }, "Adicionada ✓"); }; c.append(b); }); f = folha("O que é esta cena?", c); }
  function paneCenas(b) {
    const oc = thOcupada();
    parte("cPane", ["cenas", th.refs, th.quadros, oc, th.busca, th.pode], (n) => {
      n.append(el(`<div class="peq" style="margin:0 2px 8px">Até 4 cenas vão junto com a sua foto. Diga o que cada uma é.</div>`));
      if (th.refs.length) { const c = el(`<div class="card" style="padding:4px 12px"></div>`); n.append(c);
        th.refs.forEach((r) => { const l = el(`<div class="gp-ref"><i style="background-image:url(${im(r.i)})"></i><div class="cresce"><div class="seg"></div><button class="gp-b" style="margin-top:7px;min-height:34px;padding:6px 11px">Tirar</button></div></div>`), s = l.querySelector(".seg"); c.append(l); l.querySelector("i").onclick = () => folha("Cena", el(`<div class="gp-capa" style="background-image:url(${im(r.i, 1)});background-size:contain;background-repeat:no-repeat;margin-top:8px"></div>`));
          PAPEIS.forEach(([k, rr]) => { const x = el(`<button class="${r.papel === k ? "on" : ""}">${rr}</button>`); x.onclick = () => { if (r.papel !== k) manda("th_ref", { i: r.i, papel: k }, "Marcado ✓"); }; s.append(x); }); l.querySelector(".gp-b").onclick = () => manda("th_ref", { i: r.i, tirar: true }, "Tirada ✓"); });
        n.append(el(`<div class="peq" style="margin:0 2px 10px">🙋 você fica no lugar dele · 🎬 recria o quadro · 👥 só o rosto dele. Mudou? Faça o prompt de novo.</div>`)); }
      const cheio = th.refs.length >= 4, l = el(`<div class="gp-l"><button class="gp-b">＋ Escolher no vídeo</button><button class="gp-b">🔎 Achar personagens</button></div>`); l.children[0].disabled = cheio; l.children[1].disabled = oc;
      l.children[0].onclick = () => escolheCena("Escolha a cena", [["Usar esta cena", poeRef]]); l.children[1].onclick = () => manda("th_pers", {}, "Procurando… pode levar uns minutos"); n.append(l);
      if (th.pode.busca) { n.append(el(`<div class="rotulo">Procurar um momento</div>`)); const p = el(`<div class="gp-ped"><textarea class="campo" rows="1" maxlength="200" placeholder="Ex.: o barco pulando"></textarea><button class="bt ac" aria-label="Procurar">🔎</button></div>`), tx = p.firstElementChild; tx.value = buscaTx; tx.oninput = () => (buscaTx = tx.value); p.lastElementChild.disabled = oc; p.lastElementChild.onclick = () => { tx.blur(); manda("th_buscar", { texto: buscaTx }, "Procurando…"); }; n.append(p);
        const q = th.busca; if (q && q.estado === "rodando") n.append(progresso(q.etapa || "Procurando…", q.pct, () => manda("th_buscar", { cancelar: true }, "Cancelando…"))); else if (q && q.erro) n.append(el(`<div class="peq" style="color:var(--ruim);margin-top:6px">${esc(q.erro)}</div>`)); else if (q && q.ts.length) { n.append(el(`<div class="peq" style="margin:8px 2px 6px">Achei pra “${esc(q.texto)}”:</div>`)); n.append(grade(q.ts, cheio)); } }
      n.append(el(`<div class="rotulo">Momentos do vídeo</div>`), grade(th.quadros, cheio));
    });
  }
  function grade(ts, cheio) { const g = el(`<div class="gp-gr"></div>`); ts.forEach((t) => { const x = el(`<button aria-label="Cena em ${mmss(t)}"><span>${mmss(t)}</span></button>`); vePertinho(x, `${base()}quadro?t=${t}&m=${th.m}`); x.onclick = () => (cheio ? aviso("São no máximo 4 cenas: tire uma", false) : poeRef(t)); g.append(x); }); return g; }
  const olho = "IntersectionObserver" in window ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.style.backgroundImage = `url(${e.target.dataset.u})`; olho.unobserve(e.target); } })) : null;   // só pede ao PC os quadros que aparecem na tela
  function vePertinho(x, u) { x.dataset.u = u; if (olho) olho.observe(x); else x.style.backgroundImage = `url(${u})`; }
  function paneFoto() {
    parte("cPane", ["foto", th.fotos, th.foto], (n) => {
      n.append(el(`<div class="peq" style="margin:0 2px 10px">Qual foto sua vai pro Google Flow. No automático, o PC escolhe pela expressão que o prompt pede.</div>`)); const g = el(`<div class="gp-gr q"></div>`), au = el(`<button class="${th.foto ? "" : "on"}">🤖<br>Automática</button>`); au.onclick = () => manda("th_foto", { i: "" }, "Automática ✓"); g.append(au);
      const EX = { surpreso: "😮 surpreso", serio: "😐 sério", rindo: "😄 rindo" };
      th.fotos.forEach((x) => { const k = el(`<button class="${th.foto === x.i ? "on" : ""}" aria-label="Usar esta foto" style="background-image:url(${im(x.i)})">${x.exp ? `<span>${EX[x.exp] || x.exp}</span>` : ""}</button>`); k.onclick = () => manda("th_foto", { i: x.i }, "Foto escolhida ✓"); g.append(k); }); n.append(g);
      if (!th.fotos.length) n.append(nota("Nenhuma foto sua no PC. No E2 CUT: Thumbnail › Ajustes › O seu rosto."));
    });
  }
  function paneAjustes(b) {
    parte("cPane", ["ajustes", th.comp_img, th.comp_k], (n) => {
      if (!th.comp_img) return n.append(vazio("🎨", "Escolha uma imagem primeiro", "Toque numa das imagens feitas e depois em Ajustar."));
      const pv = el(`<div class="gp-capa" style="background-image:url(${b}comp?k=${th.comp_k})"></div>`), c = el(`<div class="card" style="padding:6px 14px;margin-top:10px"></div>`); n.append(pv, c);
      const muda = (k, v) => manda("th_ajuste", { params: { [k]: v } });
      th.campos.forEach((d) => { const v = th.comp[d.id], l = el(`<div class="gp-aj"><label><span>${esc(d.nome)}</span></label></div>`), lb = l.firstElementChild; let i;
        if (d.tipo === "bool") { i = el(`<button class="sw ${v ? "on" : ""}" aria-label="${esc(d.nome)}"></button>`); i.onclick = () => muda(d.id, !v); lb.append(i); return c.append(l); }
        if (d.tipo === "num") { const o = el(`<b>${v}${d.un || ""}</b>`); i = el(`<input type="range" min="${d.min}" max="${d.max}" step="${d.passo || 1}">`); i.value = v; i.oninput = () => (o.textContent = i.value + (d.un || "")); i.onchange = () => { i.blur(); muda(d.id, +i.value); }; lb.append(o); }
        else if (d.tipo === "escolha") { i = el(`<select class="campo"></select>`); (d.opcoes || []).forEach((o) => { const x = document.createElement("option"); x.value = x.textContent = o; i.append(x); }); i.value = v; i.onchange = () => muda(d.id, i.value); }
        else if (d.tipo === "cor") { i = el(`<input type="color" value="${/^#[0-9a-f]{6}$/i.test(v) ? v : "#ffffff"}">`); i.onchange = () => muda(d.id, i.value); lb.append(i); return c.append(l); }
        else { i = el(`<input type="text" class="campo" maxlength="80">`); i.value = v || ""; i.onblur = () => { if (i.value !== (v || "")) muda(d.id, i.value); }; }
        l.append(i); c.append(l); });
      const f = el(`<div class="gp-l"><button class="gp-b">↺ Como veio</button><button class="bt ac" style="flex:1">✓ Usar como capa</button></div>`); f.children[0].onclick = () => manda("th_ajuste", { original: true }, "Sem ajustes ✓"); f.children[1].onclick = () => manda("th_usar_ajuste", {}, "É a capa do vídeo ✓"); n.append(f);
    });
  }
  function verImagem(x) {
    const c = el(`<div style="display:grid;gap:8px;margin-top:8px"><div class="gp-capa" style="background-image:url(${im(x.i, 1)})"></div><button class="bt ac">✓ Usar como capa</button><div class="gp-l"><button class="gp-b">🎨 Ajustar</button><button class="gp-b">Tirar da lista</button></div><div class="rotulo" style="margin-bottom:0">Pedir uma mudança nesta imagem</div><textarea class="campo" rows="2" maxlength="600" placeholder="Ex.: deixa mais escuro e tira o barco"></textarea><button class="gp-b">✨ Fazer a mudança</button></div>`), bs = c.querySelectorAll("button"), tx = c.querySelector("textarea"); let f;
    const faz = async (ac, ex, ok) => { f.remove(); return manda(ac, ex, ok); };
    bs[0].onclick = () => faz("th_imagem", { i: x.i, que: "usar" }, "É a capa do vídeo ✓"); bs[1].onclick = () => { thAba = "ajustes"; faz("th_imagem", { i: x.i, que: "ajustar" }); }; bs[2].onclick = () => { if (confirm("Tirar da lista? O arquivo continua no PC.")) faz("th_imagem", { i: x.i, que: "tirar" }, "Tirada ✓"); };
    bs[3].disabled = thOcupada() || !th.pode.robo; bs[3].onclick = () => { const v = tx.value.trim(); if (v.length < 4) return aviso("Escreva a mudança", false); thAba = "criar"; faz("th_pedir", { texto: v, i: x.i, gerar: true }, "O PC está criando ✓"); }; f = folha("Imagem", c);
  }
  function escolheCena(tit, botoes) {   // passa o vídeo com o dedo até o quadro certo
    const a = A(), b = base(), c = el(`<div><div class="gp-capa" style="margin-top:8px"></div><input type="range" min="0" max="2000" style="width:100%;margin:14px 0 4px"><div class="gp-l"><button class="gp-b">−1 s</button><b style="flex:1;text-align:center"></b><button class="gp-b">+1 s</button></div><div style="display:grid;gap:8px;margin-top:10px"></div></div>`);
    const [img, r, l, bx] = c.children, tx = l.children[1]; let f, to, t = Math.min(tVoltar || a.dur / 3, a.dur - 0.5);
    const mostra = (da) => { if (!da) r.value = Math.round((2000 * t) / (a.dur - 0.5)); tx.textContent = mmss(t); clearTimeout(to); to = setTimeout(() => { if (b) img.style.backgroundImage = `url(${b}quadro?t=${t.toFixed(1)}&m=${a.m})`; }, 250); };
    r.oninput = () => { t = (r.value / 2000) * (a.dur - 0.5); mostra(true); }; [[0, -1], [2, 1]].forEach(([i, d]) => (l.children[i].onclick = () => { t = Math.max(0, Math.min(a.dur - 0.5, t + d)); mostra(); }));
    botoes.concat(botoes.length === 1 ? [["🖼 Usar este quadro direto como capa", (x) => manda("th_quadro", { t: x }, "É a capa do vídeo ✓"), 1]] : []).forEach(([rr, fn, fraco]) => { const k = el(`<button class="${fraco ? "gp-b" : "bt ac"}" style="width:100%">${rr}</button>`); k.onclick = () => { tVoltar = t; f.remove(); fn(Math.round(t * 10) / 10); }; bx.append(k); }); f = folha(tit, c); mostra();
  }

  // ---------- trocar de modo e de aba
  function marcaNav() { document.querySelectorAll("#navGp button").forEach((b) => b.classList.toggle("on", b.dataset.gp === G.aba)); }
  function vai(aba) { G.aba = aba; marcaNav(); window.scrollTo(0, 0); pinta(); if (aba === "capa") busca(); }
  G.pinta = pinta;
  G.modo = (on) => {
    document.body.classList.toggle("gp", on); localStorage.setItem("cortes_modo", on ? "gp" : "cortes");
    document.querySelectorAll(".modo button").forEach((b, i) => b.classList.toggle("on", !!i === on));
    soltaVideo(); dentro = null; partes = {}; th = null; $("#tela").innerHTML = ""; marcaNav(); window.scrollTo(0, 0);
    if (on) busca(); else { clearTimeout(timer); window.pintaCortesDeNovo(); }
  };
  document.querySelectorAll("#navGp button").forEach((b) => (b.onclick = () => vai(b.dataset.gp)));
  document.querySelectorAll(".modo button").forEach((b, i) => (b.onclick = () => G.modo(!!i)));
  document.addEventListener("visibilitychange", () => { if (!document.hidden) busca(); });
  if ("serviceWorker" in navigator) navigator.serviceWorker.addEventListener("message", (e) => { const m = String((e.data && e.data.abrir) || "").match(/[?&]gameplay=(\w+)/); if (m) { G.aba = m[1] === "capa" ? "capa" : "editar"; G.modo(true); } });   // tocou no aviso com o app aberto
  if (new URLSearchParams(location.search).has("gameplay") || localStorage.getItem("cortes_modo") === "gp") { const q = new URLSearchParams(location.search).get("gameplay"); if (q) G.aba = q === "capa" ? "capa" : "editar"; G.modo(true); }
})();
