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
  .gp-tit { display:block; width:100%; text-align:left; margin-top:6px; }
  .chips.quebra .chip { min-height:42px; } #gp-titulo, #gp-pub { margin-top:16px; } #gp-titulo .rotulo { min-height:42px; }`;
  document.head.append(st);

  const VAZIO = { s: null, aba: "gravacao", falhas: 0, enviando: false };
  const G = window.GP = Object.assign({}, VAZIO);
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
    pinta(); timer = setTimeout(busca, trab() ? 1500 : 3000);
  }
  function terminou(a, d) {   // o PC acabou o que estava fazendo: diz o que deu
    const x = a && a.trab, y = d.trab;
    if (!x || !y || x.estado !== "rodando" || y.estado === "rodando") return;
    if (y.estado === "erro") return aviso(y.erro || "O PC não conseguiu", false);
    if (y.estado === "cancelado") return aviso("Cancelado");
    if (y.aviso) mostraTexto(y.tipo === "preparar" ? "Vídeo pronto pra revisar 🎬" : "Pronto", y.aviso);
    else aviso({ preparar: "Vídeo pronto pra revisar ✓", audio: "Áudio ajustado ✓", exportar: "Pronto ✓", sugerir: "Títulos prontos ✓", capa: "A capa está sendo criada" }[y.tipo] || "Feito ✓");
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
      const ids = { nada: ["nada"], gravacao: ["trab", "atual", "grav", "opc", "proj"], editar: ["trab", "video", "tl", "corpo"], youtube: ["trab", "estado", "capa", "titulo", "pub"] }[quer];
      ids.forEach((i) => t.append(el(`<div id="gp-${i}"></div>`)));
    }
    if (quer === "nada") return parte("nada", [sem, lig, est().gameplay, G.falhas > 2, !!E], (n) => n.append(
      !E ? el(`<div class="card" style="height:160px;opacity:.5"></div>`)
        : !lig ? vazio("💤", "O PC não respondeu", "Ligue o PC e abra o E2 CUT. Aqui atualiza sozinho.")
        : est().v && !est().gameplay ? vazio("⬆", "Atualize o E2 CUT no PC", "O Gameplay pelo celular precisa da versão nova do E2 CUT.")
        : vazio("📡", "Ligando direto no seu PC…", G.falhas > 2 ? "Está demorando. Confira a internet do PC; aqui continua tentando." : "Leva alguns segundos.")));
    pintaTrab();
    ({ gravacao: pintaGravacao, editar: pintaEditar, youtube: pintaYoutube })[quer]();
  }
  function pintaTrab() {
    const w = trab();
    parte("trab", w, (n) => {
      if (!w) return;
      const nome = { preparar: "Preparando o vídeo", audio: "Ajustando o áudio", exportar: "Exportando", sugerir: "Escrevendo os títulos", capa: "Criando a capa" }[w.tipo] || "Trabalhando";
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
      [["audio", "Ajustar o áudio", "Voz de YouTube, jogo mais baixo quando você fala"], ["suave", "Começo e fim suaves", "sai do preto e termina no preto"], ["musica", "Tirar música do jogo", "evita direitos autorais; demora mais"]].forEach(([k, r, d]) => {
        const l = el(`<div class="chave"><span>${r}<br><small class="peq">${d}</small></span><button class="sw ${opc[k] ? "on" : ""}" aria-label="${r}"></button></div>`); l.querySelector("button").onclick = () => { opc[k] = !opc[k]; pinta(); }; c.append(l); });
      n.append(c);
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
    parte("corpo", [a.audio, a.voz, a.jogo, a.abaixa, a.suave, a.musicas, a.nota, a.desfaz, a.refaz, !!trab()], (n) => {
      const w = !!trab();
      if (a.nota) n.append(nota(a.nota, "info"));
      n.append(el(`<div class="rotulo">Áudio</div>`)); const c = el(`<div class="card" style="padding-top:6px;padding-bottom:8px"></div>`); n.append(c);
      const ch = (r, on, f) => { const l = el(`<div class="chave"><span>${r}</span><button class="sw ${on ? "on" : ""}" aria-label="${r}"></button></div>`), b = l.querySelector("button"); b.disabled = w; b.onclick = f; return l; };
      c.append(ch("Áudio ajustado pro YouTube", a.audio, () => manda("audio", { on: !a.audio }, a.audio ? "Ajuste tirado ✓" : "")));
      [["voz", "Minha voz", a.voz], ["jogo", "Som do jogo", a.jogo]].forEach(([q, r, v]) => { if (v == null) return;
        const l = el(`<div class="gp-vol"><span>${r}</span><button class="gp-b" aria-label="${r} mais baixo">−</button><b>${v}%</b><button class="gp-b" aria-label="${r} mais alto">+</button></div>`), [m, p] = l.querySelectorAll(".gp-b");
        m.disabled = w || v <= 0; p.disabled = w || v >= 200; m.onclick = () => manda("volume", { quem: q, vol: Math.max(0, v - 10) }); p.onclick = () => manda("volume", { quem: q, vol: Math.min(200, v + 10) }); c.append(l); });
      if (a.voz != null && a.jogo != null) { c.append(el(`<div class="peq" style="padding:6px 0">Abaixar o jogo quando eu falo</div>`)); const s = el(`<div class="seg"></div>`);
        [["", "Não"], ["leve", "Pouco"], ["medio", "Médio"], ["forte", "Muito"]].forEach(([k, r]) => { const b = el(`<button class="${a.abaixa === k ? "on" : ""}">${r}</button>`); b.disabled = w; b.onclick = () => manda("abaixa", { v: k }, "Ajustado ✓"); s.append(b); }); c.append(s); }
      if (a.musicas) c.append(el(`<div class="peq" style="padding-top:8px">🎵 Música tirada em ${a.musicas} trecho${a.musicas > 1 ? "s" : ""}.</div>`));
      n.append(el(`<div class="rotulo">Começo e fim</div>`)); const d = el(`<div class="card" style="padding-top:6px"></div>`); n.append(d);
      d.append(ch("🌑 Começo e fim suaves", a.suave, () => manda("suave", { on: !a.suave }, a.suave ? "Desligado ✓" : "Ligado ✓")));
      const l = el(`<div class="gp-l" style="margin-top:6px"><button class="gp-b">Começar aqui</button><button class="gp-b">Terminar aqui</button></div>`); d.append(l, el(`<div class="peq" style="margin-top:8px">Ande no vídeo até o ponto e toque. O que ficar de fora sai do vídeo; a gravação não muda.</div>`));
      [["comeco", (t) => `Tirar tudo antes de ${mmss(t)}?`, (t) => 0], ["fim", (t) => `Tirar tudo depois de ${mmss(t)}?`, (t) => Math.max(0, t - 4)]].forEach(([lado, txt, volta], i) => { const b = l.children[i]; b.disabled = w; b.onclick = async () => { if (video) video.pause(); const t = agora(); if (confirm(txt(t)) && await manda("cortar", { lado, t }, "Feito ✓")) tVoltar = volta(t); }; });
      const u = el(`<div class="gp-l" style="margin:4px 0 12px"><button class="gp-b">↩ Desfazer</button><button class="gp-b">↪ Refazer</button></div>`); u.children[0].disabled = w || !a.desfaz; u.children[1].disabled = w || !a.refaz; u.children[0].onclick = () => manda("desfazer", {}, "Desfeito ✓"); u.children[1].onclick = () => manda("refazer", {}, "Refeito ✓"); n.append(u);
      const g = el(`<button class="bt ac" style="width:100%">Capa e publicar ›</button>`); g.onclick = () => vai("youtube"); n.append(g);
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
    parte("capa", [P.capa, a.capas_ia, G.s.flow, !!trab()], (n) => {
      n.append(el(`<div class="rotulo">Capa</div>`), el(`<div class="gp-capa" style="${P.capa && b ? `background-image:url(${b}capa?k=${P.capa})` : ""}">${P.capa ? "" : "Sem capa escolhida"}</div>`));
      const l = el(`<div class="gp-l" style="margin-top:8px"><button class="gp-b">Usar uma cena</button><button class="gp-b">✨ Criar capa</button></div>`); l.children[0].onclick = escolheCena; l.children[1].onclick = criaCapa; l.children[0].disabled = l.children[1].disabled = !!trab(); n.append(l);
      const f = G.s.flow; if (f && f.estado === "rodando") n.append(el(`<div class="peq" style="margin-top:8px">✨ ${esc(f.etapa)} (${f.pct}%)</div>`)); else if (f && f.estado === "erro") n.append(el(`<div class="peq" style="margin-top:8px;color:var(--ruim)">A capa não saiu: ${esc(f.erro || "")}</div>`));
      if ((a.capas_ia || []).length) { const c = el(`<div class="gp-capas"></div>`); a.capas_ia.forEach((x) => { const i = el(`<button aria-label="Usar esta imagem"></button>`); if (b) i.style.backgroundImage = `url(${b}capa?nome=${encodeURIComponent(x)})`; i.onclick = () => manda("capa_usar", { nome: x }, "Capa escolhida ✓"); c.append(i); }); n.append(c); }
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
  function escolheCena() {
    const a = A(), b = base(), c = el(`<div><div class="gp-capa" style="margin-top:8px"></div><input type="range" min="0" max="1000" style="width:100%;margin:14px 0 4px"><div class="peq" style="text-align:center"></div><button class="bt ac" style="width:100%;margin-top:10px">Usar esta cena</button></div>`);
    const [img, r, tx, bt] = c.children; r.value = Math.round((1000 * (tVoltar || a.dur / 3)) / a.dur); let f, to;
    const t = () => (r.value / 1000) * (a.dur - 0.5), mostra = () => { tx.textContent = mmss(t()); clearTimeout(to); to = setTimeout(() => { if (b) img.style.backgroundImage = `url(${b}quadro?t=${t().toFixed(1)}&m=${a.m})`; }, 250); };
    r.oninput = mostra; bt.onclick = () => { f.remove(); manda("capa_quadro", { t: t() }, "Capa escolhida ✓"); }; f = folha("Escolha a cena da capa", c); mostra();
  }
  function criaCapa() {
    if (!G.s.pode.robo) return aviso("Deixe a janela do E2 CUT aberta no PC pra criar a capa", false);
    const c = el(`<div><p class="peq">Descreva a capa. O PC cria no Google Flow, na sua conta e com a sua foto.</p><textarea class="campo" rows="3" maxlength="400" placeholder="Ex.: eu assustado no barco com o jacaré atrás"></textarea><button class="bt ac" style="width:100%;margin-top:10px">✨ Criar</button></div>`); let f;
    c.lastElementChild.onclick = () => { const v = c.children[1].value.trim(); if (v.length < 4) return aviso("Descreva a capa", false); f.remove(); manda("capa_ia", { texto: v }); }; f = folha("Criar capa", c);
  }

  // ---------- trocar de modo e de aba
  function marcaNav() { document.querySelectorAll("#navGp button").forEach((b) => b.classList.toggle("on", b.dataset.gp === G.aba)); }
  function vai(aba) { G.aba = aba; marcaNav(); window.scrollTo(0, 0); pinta(); }
  G.pinta = pinta;
  G.modo = (on) => {
    document.body.classList.toggle("gp", on); localStorage.setItem("cortes_modo", on ? "gp" : "cortes");
    document.querySelectorAll(".modo button").forEach((b, i) => b.classList.toggle("on", !!i === on));
    soltaVideo(); dentro = null; partes = {}; $("#tela").innerHTML = ""; marcaNav(); window.scrollTo(0, 0);
    if (on) busca(); else { clearTimeout(timer); window.pintaCortesDeNovo(); }
  };
  document.querySelectorAll("#navGp button").forEach((b) => (b.onclick = () => vai(b.dataset.gp)));
  document.querySelectorAll(".modo button").forEach((b, i) => (b.onclick = () => G.modo(!!i)));
  document.addEventListener("visibilitychange", () => { if (!document.hidden) busca(); });
  if ("serviceWorker" in navigator) navigator.serviceWorker.addEventListener("message", (e) => { if (e.data && /[?&]gameplay=/.test(String(e.data.abrir || ""))) { G.aba = "editar"; G.modo(true); } });   // tocou no aviso com o app aberto
  if (new URLSearchParams(location.search).has("gameplay") || localStorage.getItem("cortes_modo") === "gp") { if (new URLSearchParams(location.search).has("gameplay")) G.aba = "editar"; G.modo(true); }
})();
