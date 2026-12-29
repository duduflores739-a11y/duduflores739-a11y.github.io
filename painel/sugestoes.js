// Feito por scripts\live_telefone\gera_sugestoes.py a partir do E2 STUDIO. Não mexa aqui.
window.E2_SUG = (() => {
  "use strict";
  const APELIDOS_JOGO = [
    [/grand theft auto|^gta/i, ["GTA6", "GTAVI", "GTA", "GrandTheftAuto", "GTARP", "Rockstar"]],
    [/warzone/i, ["Warzone", "CallofDuty", "COD", "CODWarzone", "BattleRoyale", "FPS"]],
    [/call of duty|black ops|modern warfare/i, ["CallofDuty", "COD", "BlackOps", "FPS", "Multiplayer"]],
    [/fortnite/i, ["Fortnite", "FortniteBR", "BattleRoyale", "EpicGames", "Zerobuild"]],
    [/minecraft/i, ["Minecraft", "MinecraftBR", "Survival", "Mojang", "Mine"]],
    [/valorant/i, ["Valorant", "ValorantBR", "Ranked", "RiotGames", "FPS"]],
    [/counter-strike|^cs ?2|^csgo/i, ["CS2", "CounterStrike", "CSGO", "FPS", "Ranked"]],
    [/league of legends/i, ["LoL", "LeagueofLegends", "LoLBR", "Ranked", "RiotGames"]],
    [/free fire/i, ["FreeFire", "FF", "FreeFireBR", "BattleRoyale", "Mobile"]],
    [/ea sports fc|^fc ?2\d|fifa/i, ["EAFC", "FIFA", "Futebol", "UltimateTeam", "FUT"]],
    [/roblox/i, ["Roblox", "RobloxBR", "Obby"]],
    [/red dead/i, ["RDR2", "RedDead", "RedDeadRedemption", "Rockstar", "Faroeste"]],
    [/just chatting|bate-?papo/i, ["JustChatting", "BatePapo", "Conversa", "Chat"]],
  ];
  const TAGS_GERAIS = ["Português", "PTBR", "Brasil", "AoVivo", "gameplay", "live", "gamer", "Jogando"];
  const limpaTag = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9]/g, "").slice(0, 25);
  function tagsDoJogo(nome) {
    const out = [], poe = (t) => { const v = /^Portugu/.test(t) ? t : limpaTag(t); if (v && out.length < 10 && !out.some((x) => x.toLowerCase() === v.toLowerCase())) out.push(v); };
    for (const [re, ts] of APELIDOS_JOGO) if (re.test(nome)) { ts.forEach(poe); break; }   // só o mais específico (Warzone antes de Call of Duty)
    poe(nome);
    for (const parte of String(nome).split(/[:\-–|()]/)) if (parte.trim().split(/\s+/).length >= 1) poe(parte);
    TAGS_GERAIS.forEach(poe);
    return out;
  }
  // ✨ sugestão de TÍTULO pelo jogo: [teste do nome, nome curto, frases do jogo]. Junta com modelos gerais; cada clique sorteia outras.
  const FRASES_JOGO = [
    [/grand theft auto|^gta/i, "GTA 6", ["explorando Leonida", "caos em Vice City", "zerando a história", "do zero ao milionário", "fugindo da polícia"]],
    [/warzone/i, "Warzone", ["rumo ao top 1", "caçando vitória", "só kill", "squad no talo", "Resurgence até ganhar"]],
    [/call of duty|black ops|modern warfare/i, "COD", ["multiplayer no talo", "zerando a campanha", "rumo à nuke", "só headshot"]],
    [/fortnite/i, "Fortnite", ["rumo à vitória royale", "zero build", "subindo no ranqueado", "construindo e amassando"]],
    [/minecraft/i, "Minecraft", ["survival do zero", "construindo a base", "rumo ao Ender Dragon", "hardcore: 1 vida só"]],
    [/valorant/i, "Valorant", ["subindo de elo", "ranked até o Radiante", "só clutch", "aim treinado"]],
    [/counter-strike|^cs ?2|^csgo/i, "CS2", ["premier até subir", "só clutch", "rumo ao Global", "AWP na mão"]],
    [/league of legends/i, "LoL", ["subindo de elo", "solo queue", "carregando o time", "rumo ao Diamante"]],
    [/free fire/i, "Free Fire", ["rumo ao Booyah", "subindo pro Mestre", "capa atrás de capa", "rush total"]],
    [/ea sports fc|^fc ?2\d|fifa/i, "EA FC", ["Ultimate Team", "Division Rivals", "abrindo pacotes", "rumo à elite"]],
    [/roblox/i, "Roblox", ["jogando com os inscritos", "os mapas mais difíceis", "obby impossível"]],
    [/red dead/i, "RDR2", ["vida de cowboy", "zerando a história", "caçando lendários"]],
    [/just chatting|bate-?papo/i, "Bate-papo", ["conversando com a galera", "respondendo o chat", "papo e novidades"]],
  ];
  function titulosDoJogo(nome) {
    let curto = nome, frases = ["zerando a história", "com a galera", "jogando com os inscritos", "até tarde", "primeira vez jogando"];
    for (const [re, c, f] of FRASES_JOGO) if (re.test(nome)) { curto = c; frases = f; break; }
    const fr = frases[Math.floor(Math.random() * frases.length)], fr2 = frases[Math.floor(Math.random() * frases.length)];
    const modelos = [`AO VIVO | ${curto} 🔴`, `${curto}: ${fr} 🔥`, `🔴 ${curto} — ${fr2}`, `${curto} com a galera · ${fr}`, `Jogando ${curto} com os inscritos 🎮`,
      `${curto} AO VIVO · ${fr2}`, `Hoje tem ${curto}! ${fr} 🔥`, `${curto} até ${["zerar", "ganhar", "amanhecer", "dar certo"][Math.floor(Math.random() * 4)]} 😤`];
    const out = []; while (out.length < 5 && modelos.length) { const i = Math.floor(Math.random() * modelos.length); const t = modelos.splice(i, 1)[0]; if (!out.includes(t)) out.push(t); }
    return out;
  }
  const REDES_URL = { instagram: "https://instagram.com/{c}", tiktok: "https://tiktok.com/@{c}", twitch: "https://twitch.tv/{c}", kick: "https://kick.com/{c}",
      youtube: "https://youtube.com/@{c}", x: "https://x.com/{c}", threads: "https://threads.net/@{c}", facebook: "https://facebook.com/{c}" };
  const REDES_NOME = { instagram: "Instagram", tiktok: "TikTok", youtube: "YouTube", twitch: "Twitch", kick: "Kick", gamerfy: "Gamerfy", x: "X", discord: "Discord", facebook: "Facebook", whatsapp: "WhatsApp", pix: "Pix", threads: "Threads", site: "Site" };
  const nomeCurto = (n) => (FRASES_JOGO.find(([re]) => re.test(n)) || [0, n])[1];
  function descPronta(titulo, tags, redes) {
    const l = [String(titulo || "").trim(), ""], rs = String(redes || "").split(",").map((x) => { const i = x.indexOf(":"); return i > 0 ? [x.slice(0, i).trim(), x.slice(i + 1).trim()] : null; }).filter((x) => x && x[1]);
    const lin = rs.map(([p, c]) => /^https?:\/\//.test(c) ? `${REDES_NOME[p] || p}: ${c}` : REDES_URL[p] ? `${REDES_NOME[p] || p}: ${REDES_URL[p].replace("{c}", c.replace(/^@/, ""))}` : "").filter(Boolean);
    if (lin.length) l.push("📲 Me segue nas redes:", ...lin, ""); l.push("💬 Comenta aí no chat e deixa o like!");
    if (tags.length) l.push("", tags.slice(0, 5).map((t) => "#" + limpaTag(t)).join(" ")); return l.join("\n").trim();
  }
  return { tagsDoJogo, titulosDoJogo, nomeCurto, descPronta };
})();
