import {
  cards,
  crews,
  chapters,
  owner,
  start,
  resolve,
  ai,
  validate,
  zones,
} from "./game.js";
import * as sound from "./som.js";
const $ = (s) => document.querySelector(s),
  main = $("main"),
  dlg = $("dialog"),
  ls = localStorage;
const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
const colors = ["#f6fc56", "#ff508a", "#50f6fa", "#ff9844"],
  photos = [12, 15, 14, 13],
  art = [23, 6, 2, 7, 17, 8, 25, 16, 27, 19, 26, 3];
const btn = (op, t, cl = "", extra = "") =>
  '<button data-do="' +
  op +
  '" class="' +
  cl +
  '" ' +
  extra +
  ">" +
  t +
  "</button>";
const tag = (s) => "<small>" + s + "</small>",
  pic = (i, cl = "") =>
    '<img class="' + cl + '" src="img/' + i + '.webp" alt="">';
const portrait = (c) =>
  '<i class="avatar" style="--c:' + colors[c] + '">' + pic(photos[c]) + "</i>";
let page = "home",
  g,
  me = 0,
  room,
  hero = +(ls.pHero || 0),
  sel = -1,
  moves = [],
  boost = false,
  busy = false,
  timer,
  lastRound,
  level = +(ls.pUnlock || 0),
  focus = 4;
let code =
  new URLSearchParams(location.search).get("sala")?.toUpperCase() ||
  ls.pRoom ||
  "";
let notice,
  animating = false;
function toast(s) {
  clearTimeout(notice);
  $("output").textContent = s;
  notice = setTimeout(() => ($("output").textContent = ""), 3200);
}
function modal(title, s) {
  dlg.innerHTML =
    "<header><h2>" +
    title +
    "</h2>" +
    btn("close", "×", "close") +
    "</header>" +
    s;
  dlg.showModal();
  dlg.scrollTop = 0;
}
function top() {
  return (
    "<header>" +
    btn("home", '<b class="brand">/// PULSO</b>') +
    '<div class="tools">' +
    btn("help", "?  Regras") +
    btn("sound", "♫  Áudio") +
    "</div></header>"
  );
}
function home() {
  room = g = null;
  me = 0;
  clearInterval(timer);
  main.innerHTML =
    '<section class="home">' +
    top() +
    "<article>" +
    tag("SÃO PAULO &nbsp; / &nbsp; BRASIL &nbsp; + &nbsp; 2091") +
    "<h1>PULSO</h1><h3>Guerra de frequências</h3><p>Nove distritos. Uma rede clandestina.<br>Quem controla o sinal controla a cidade.</p><nav>" +
    (ls.pSave ? btn("load", "Continuar campanha ›", "primary") : "") +
    btn(
      "story",
      "<span>01</span> Campanha solo <em>›</em>",
      ls.pSave ? "" : "primary",
    ) +
    btn("online", "<span>02</span> Versus online <em>›</em>") +
    "</nav></article><footer>" +
    tag("23°33′ S &nbsp; / &nbsp; 46°38′ O") +
    btn("art", "Personalizar fotos") +
    btn("credits", "Créditos") +
    "</footer></section>";
}
function choose() {
  return (
    '<div class="agents">' +
    crews
      .map(([n], i) =>
        btn(
          "agent-" + i,
          portrait(i) + n,
          i === hero ? "chosen" : "",
          'style="--c:' + colors[i] + '"',
        ),
      )
      .join("") +
    "</div><p><b>" +
    crews[hero][1] +
    "</b> • " +
    crews[hero][2] +
    "</p>"
  );
}
function story() {
  let c = chapters[level];
  main.innerHTML =
    '<section class="shell">' +
    top() +
    '<div class="section">' +
    tag("CAMPANHA SOLO / ARCO 01") +
    '<h2>Vozes da madrugada</h2><div class="story"><aside>' +
    chapters
      .map(([t], i) =>
        btn(
          "level-" + i,
          "0" +
            (i + 1) +
            " &nbsp; " +
            t +
            (i > +(ls.pUnlock || 0) ? " ⊘" : ls["pass" + i] ? " ✓" : ""),
          level === i ? "active" : "",
          i > +(ls.pUnlock || 0) ? "disabled" : "",
        ),
      )
      .join("") +
    '</aside><section><div class="poster" style="background-image:linear-gradient(transparent,#080c17),url(img/' +
    [16, 25, 2, 7, 26, 3][level] +
    '.webp)"><h2>' +
    c[0] +
    "</h2></div><p>" +
    c[1] +
    "</p>" +
    tag(c[3] + " RODADAS / " + c[4] + " RIVAIS") +
    "<p>" +
    c[2] +
    "</p>" +
    choose() +
    btn("begin", "Iniciar missão ›", "primary") +
    "</section></div></div></section>";
}
function online() {
  main.innerHTML =
    '<section class="shell">' +
    top() +
    '<div class="section narrow">' +
    tag("REDE PRIVADA / 2 A 4 PESSOAS") +
    '<h2>Versus online</h2><label>Apelido<input maxlength="16" id="name" placeholder="Seu nome" value="' +
    esc(ls.pName || "") +
    '"></label>' +
    choose() +
    "<p>Se o agente já estiver em jogo, você recebe outro livre.</p>" +
    btn("create", "Criar sala privada +", "primary") +
    '<hr><label>Código do convite<input maxlength="10" id="code" value="' +
    esc(code) +
    '"></label>' +
    btn("join", "Entrar ou reconectar ›", "wide") +
    "</div></section>";
}
function lobby() {
  main.innerHTML =
    '<section class="shell">' +
    top() +
    '<div class="section narrow">' +
    tag("CANAL PRIVADO / " + room.members.length + " DE 4") +
    "<h2>" +
    code +
    "</h2>" +
    btn("copy", "Copiar convite ›", "wide") +
    room.members
      .map(
        ({ name, c }, j) =>
          '<div class="row">' +
          portrait(c) +
          "<div>" +
          esc(name) +
          (j === me ? " (você)" : "") +
          "<br>" +
          tag(crews[c][0] + (j === 0 ? " / anfitrião" : "")) +
          "</div>" +
          (!me && j ? btn("remove-" + j, "Retirar") : "") +
          "</div>",
      )
      .join("") +
    (!me
      ? btn(
          "start",
          "Começar disputa",
          "primary",
          room.members.length < 2 ? "disabled" : "",
        )
      : "Aguardando o anfitrião…") +
    "</div></section>";
}
function reset() {
  moves = [];
  boost = false;
  sel = -1;
  focus = 4;
}
async function net(op, extra = {}) {
  if (animating) return;
  if (busy) {
    if (op !== "state" && busy === "state") {
      let prev = page;
      setTimeout(() => {
        if (prev === page) net(op, extra);
      }, 180);
    }
    return;
  }
  busy = op;
  let old = page,
    channel = code;
  try {
    const res = await fetch("/api/pulso", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ op, code, key: ls["k" + code], ...extra }),
      signal: AbortSignal.timeout(8500),
    });
    const r = await res.json();
    if (page !== old || channel !== code) return;
    if (r.error) {
      if (op === "state" && !room) {
        delete ls["k" + code];
      }
      if (op === "state" && room) {
        clearInterval(timer);
        room = null;
        page = "online";
        draw();
      }
      throw Error(r.error);
    }
    if (room && r.rev === room.rev) return;
    code = r.code;
    ls.pRoom = code;
    ls["k" + code] = r.key;
    let past = g;
    room = r;
    me = r.i;
    g = r.game;
    page = g ? "board" : "lobby";
    if (!past || !g || g.turn !== past.turn || g.end || past.end) {
      reset();
      dlg.close();
    }
    if (!past || !g || past.end) lastRound = null;
    if (g?.people[me].plan) {
      moves = g.people[me].plan.moves.slice();
      boost = g.people[me].plan.boost;
    }
    draw();
    if (g && past && !past.end && g.logs.length > past.logs.length) reveal();
    else if (g?.end) end();
    clearInterval(timer);
    timer = setInterval(() => {
      if (!document.hidden) net("state");
    }, 2200);
  } catch (e) {
    toast(e.message || "Conexão instável. Tente de novo.");
    sound.sound("bad");
  } finally {
    busy = false;
  }
}
function draw() {
  ({ home, story, online, lobby, board })[page]();
  apply();
}
function power() {
  let p = g.people[me];
  return (
    p.power +
    (boost && p.c === 3 ? 3 : 0) -
    moves.reduce((a, [k]) => a + cards[k][1], 0)
  );
}
function district(row, z) {
  let j = owner(row),
    c = j < 0 ? "#66869a" : colors[g.people[j].c],
    hot = g.order[g.turn - 1] === z;
  return btn(
    "tile-" + z,
    pic([3, 26, 2, 16, 25, 7, 1, 17, 27][z]) +
      '<div class="tilehead">' +
      (hot ? "<b>◆ +2</b>" : "0" + (z + 1)) +
      "<span>" +
      moves.map((m, i) => (m[1] === z ? " ①②"[i + 1] : "")).join("") +
      "</span></div><strong>" +
      zones[z] +
      '</strong><div class="values">' +
      row
        .map(
          (v, i) =>
            '<b style="--ink:' +
            colors[g.people[i].c] +
            '" class="' +
            (j === i ? "lead" : "") +
            '">' +
            v +
            "</b>",
        )
        .join("") +
      "</div>",
    "tile " +
      (hot ? "hot " : "") +
      (focus === z ? "focus " : "") +
      (sel >= 0 ? "aim" : ""),
    'style="--c:' + c + '"',
  );
}
function board() {
  const scroll = $(".hand")?.scrollLeft || 0;
  const p = g.people[me],
    lock = p.plan || g.end,
    v = g.order[g.turn - 1];
  main.innerHTML =
    '<section class="game">' +
    top() +
    '<div class="status">' +
    tag(
      room
        ? "SALA / " + code
        : "0" + (g.level + 1) + " / " + chapters[g.level][0],
    ) +
    "<b>RODADA " +
    g.turn +
    " / " +
    g.max +
    "</b>" +
    btn("log", "Histórico ›") +
    '</div><div class="table"><aside><h3>Placar</h3><div class="ranking">' +
    g.people
      .map(
        (q, i) =>
          '<div class="row" style="--c:' +
          colors[q.c] +
          '">' +
          portrait(q.c) +
          "<div><b>" +
          esc(q.name) +
          "</b><br>" +
          tag((i === me ? "VOCÊ" : crews[q.c][0]) + (q.plan ? " ✓" : "")) +
          "</div><strong>" +
          q.score +
          "</strong></div>",
      )
      .join("") +
    '</div><div class="mission">' +
    tag("OBJETIVO") +
    "<p>" +
    (room ? "Some mais pontos até o fim da rodada 8." : chapters[g.level][2]) +
    "</p>" +
    tag("DESTAQUE") +
    "<p>" +
    zones[v] +
    " vale +2" +
    (g.turn < g.max ? "<br>Próximo • " + zones[g.order[g.turn]] : "") +
    '</p></div></aside><section><div class="map">' +
    g.grid.map(district).join("") +
    '</div><div class="hint">' +
    (g.end
      ? "Disputa encerrada"
      : lock
        ? "Sinal enviado • aguardando rivais…"
        : sel >= 0
          ? "Escolha o distrito para " + cards[sel][0]
          : moves.length === 2
            ? "Plano pronto. Confirme ou desfaça."
            : "Escolha uma carta e depois um distrito.") +
    '</div></section><aside class="plan"><h3>Seu plano <span>ϟ ' +
    power() +
    "</span></h3>" +
    [0, 1]
      .map((i) =>
        btn(
          "undo-" + i,
          moves[i]
            ? i +
                1 +
                " · " +
                cards[moves[i][0]][0] +
                " → " +
                zones[moves[i][1]] +
                " ×"
            : i + 1 + " / Aguardando carta",
          "slot",
          !moves[i] || lock ? "disabled" : "",
        ),
      )
      .join("") +
    btn(
      "boost",
      "<b>" +
        (boost ? "✓ " : "◇ ") +
        crews[p.c][1] +
        "</b> · " +
        (p.used ? "usado" : "1 uso") +
        "<br>" +
        crews[p.c][2],
      "boost " + (boost ? "active" : ""),
      lock || p.used ? "disabled" : "",
    ) +
    (g.end
      ? btn("end", "Resultado", "primary")
      : p.plan
        ? btn("cancel", "Editar plano", "wide")
        : btn(
            "send",
            "Transmitir ›",
            "primary",
            moves.length === 2 && power() >= 0 ? "" : "disabled",
          )) +
    '</aside></div><div class="hand">' +
    p.hand
      .map((k) =>
        btn(
          "card-" + k,
          pic(art[k], "cover") +
            "<i>ϟ " +
            cards[k][1] +
            "</i><b>" +
            cards[k][0] +
            "</b><div>" +
            cards[k][3] +
            "</div>",
          "card " + (sel === k ? "selected" : ""),
          lock ||
            moves.some((m) => m[0] === k) ||
            cards[k][1] > power() ||
            moves.length === 2
            ? "disabled"
            : "",
        ),
      )
      .join("") +
    "</div></section>";
  $(".hand").scrollLeft = scroll;
}
function report(l) {
  return (
    "<h3>Rodada " +
    l.turn +
    " • " +
    zones[l.hot] +
    "</h3>" +
    l.details
      .map(
        (d, i) =>
          '<div class="row">' +
          portrait(g.people[i].c) +
          "<div><b>" +
          esc(g.people[i].name) +
          (d.boost ? " ◇" : "") +
          "</b><br>" +
          d.moves.map(([k, z]) => cards[k][0] + " → " + zones[z]).join("<br>") +
          "<br>" +
          tag(d.owned + " distritos / " + d.bonus + " linhas") +
          "</div><strong>+" +
          d.gain +
          "</strong></div>",
      )
      .join("")
  );
}
async function reveal() {
  animating = true;
  const round = g.logs[0],
    tiles = [...document.querySelectorAll(".tile")],
    hint = $(".hint");
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    for (let i = 0; i < 2; i++) {
      sound.sound("hit");
      hint.textContent =
        "Ordem " +
        (i + 1) +
        " / " +
        round.details
          .map(
            (d, j) => crews[g.people[j].c][0] + " • " + cards[d.moves[i][0]][0],
          )
          .join("  /  ");
      round.details.forEach((d, j) => {
        const [k, z] = d.moves[i],
          node = document.createElement("span");
        node.className = "echo";
        node.style.setProperty("--p", colors[g.people[j].c]);
        node.style.top = 8 + 20 * j + "%";
        node.textContent = crews[g.people[j].c][0] + " / " + cards[k][0];
        tiles[z].append(node);
        setTimeout(() => node.remove(), 850);
      });
      await new Promise((r) => setTimeout(r, 900));
    }
  }
  animating = false;
  draw();
  sound.sound("ready");
  modal(
    "Sinais revelados",
    report(g.logs[0]) +
      btn(
        g.end ? "end" : "close",
        g.end ? "Ver resultado" : "Próxima rodada →",
        "primary",
      ),
  );
}
function end() {
  const won = room ? g.end.includes(me) : g.win;
  if (won) sound.sound("win");
  modal(
    won ? (g.end.length > 1 ? "Vitória dividida" : "Vitória") : "Sinal perdido",
    "<p>Liderança • " +
      g.end.map((i) => esc(g.people[i].name)).join(" + ") +
      "</p>" +
      (!room ? "<p>" + chapters[g.level][2] + "</p>" : "") +
      (won && !room && g.level === 5
        ? "<p>Ao amanhecer, milhões de nomes voltam à rede. Nos telhados, os rádios tocam a mesma música. Pela primeira vez, a cidade se lembra.</p>"
        : "") +
      (room
        ? me
          ? "Aguardando revanche do anfitrião…"
          : btn("again", "Revanche", "primary")
        : btn(
            won && g.level < 5 ? "next" : "retry",
            won && g.level < 5 ? "Próxima missão" : "Rejogar missão",
            "primary",
          )) +
      btn("home", "Menu principal", "wide"),
  );
}
function save() {
  if (g.win) {
    ls["pass" + g.level] = 1;
    ls.pUnlock = Math.max(+(ls.pUnlock || 0), Math.min(5, g.level + 1));
  }
  if (g.end) ls.removeItem("pSave");
  else ls.pSave = JSON.stringify(g);
}
function solo() {
  reset();
  g = start([{ name: crews[hero][0], c: hero }], level);
  me = 0;
  page = "board";
  save();
  draw();
}
function send() {
  if (moves.length !== 2 || power() < 0) return;
  const a = { moves, boost, turn: g.turn };
  if (room) return net("plan", a);
  validate(g, 0, a);
  for (let i = 1; i < g.people.length; i++) ai(g, i);
  resolve(g);
  save();
  reset();
  draw();
  reveal();
}

function help() {
  modal(
    "Como jogar",
    "<h3>01 / Planeje em segredo</h3><p>Escolha duas cartas diferentes, uma por vez. Toque na carta e depois na foto do distrito. Pode usar as duas no mesmo lugar. Toque na ordem para desfazer. Transmita quando estiver pronto.</p><h3>02 / Dispute o sinal</h3><p>Cada número é a influência de alguém, na ordem e cor do placar. O maior número controla o distrito. Empate deixa o lugar neutro. A influência permanece, até 12 por pessoa. Vizinhos só contam na horizontal e vertical.</p><h3>03 / Pontue toda rodada</h3><p>Cada distrito controlado rende 1 ponto. O destaque rende mais 2. Cada linha ou coluna completa soma mais 3, salvo regra da missão. Quem somar mais pontos vence. Empates dividem a vitória.</p><h3>04 / Use seu agente</h3><p>A habilidade especial é opcional e só vale uma vez na partida. As cartas consideram o mapa no início da rodada. Ganhos e perdas se somam antes dos limites. Firewall bloqueia todas as perdas daquele alvo.</p><p>Receba 5 de energia por rodada e guarde sobras até o limite de 7 no total. Cartas usadas dão espaço a duas novas. Na campanha, o jogo salva neste navegador a cada rodada.</p>" +
      btn("close", "Entendi", "primary"),
  );
}
function audioMenu() {
  modal(
    "Áudio",
    btn("music", "Trilha • " + (sound.music ? "ligada" : "desligada"), "wide") +
      btn("fx", "Efeitos • " + (sound.fx ? "ligados" : "desligados"), "wide"),
  );
}
function photoMenu() {
  modal(
    "Fotos locais",
    '<p>Escolha imagens que você pode usar. Elas ficam neste dispositivo. Para as cartas, selecione até 12 arquivos na ordem do baralho.</p><label>Capa<input type="file" accept="image/*" id="banner"></label><label>Cartas<input type="file" accept="image/*" multiple id="custom"></label>' +
      btn("restore", "Restaurar fotos originais", "wide"),
  );
}
function apply() {
  if (ls.pBanner)
    document.body.style.setProperty("--wall", "url(" + ls.pBanner + ")");
  document.querySelectorAll(".hand button").forEach((b) => {
    let k = b.dataset.do.split("-")[1];
    if (ls["pc" + k]) b.querySelector("img").src = ls["pc" + k];
  });
}
document.onchange = async (e) => {
  if (!["banner", "custom"].includes(e.target.id)) return;
  try {
    let i = 0;
    for (const f of [...e.target.files].slice(0, 12)) {
      const bitmap = await createImageBitmap(f),
        c = document.createElement("canvas");
      c.width = Math.min(bitmap.width, e.target.id === "banner" ? 1440 : 500);
      c.height = Math.min(
        1200,
        Math.round((c.width * bitmap.height) / bitmap.width),
      );
      c.getContext("2d").drawImage(bitmap, 0, 0, c.width, c.height);
      bitmap.close();
      ls[e.target.id === "banner" ? "pBanner" : "pc" + i++] = c.toDataURL(
        "image/jpeg",
        0.8,
      );
    }
    apply();
    dlg.close();
    toast("Fotos atualizadas.");
  } catch {
    dlg.close();
    toast("Falha ao salvar. Use imagens menores.");
  }
};
document.onclick = async (e) => {
  let b = e.target.closest("button");
  if (!b || b.disabled || animating) return;
  sound.audio();
  sound.sound();
  const [op, id] = b.dataset.do.split("-"),
    n = +id;
  if (
    [
      "home",
      "close",
      "begin",
      "retry",
      "next",
      "again",
      "resume",
      "end",
    ].includes(op)
  )
    dlg.close();
  switch (op) {
    case "sound":
      return audioMenu();
    case "music":
    case "fx":
      sound.toggle(op);
      return audioMenu();
    case "help":
      return help();
    case "art":
      return photoMenu();
    case "restore":
      ls.removeItem("pBanner");
      document.body.style.removeProperty("--wall");
      cards.forEach((_, i) => ls.removeItem("pc" + i));
      dlg.close();
      return;
    case "credits":
      return modal(
        "Créditos",
        '<p>Pulso • São Paulo 2091<br>Trilha original sintetizada no navegador.</p><p>Fotografias do <a href="photos.txt" target="_blank">Unsplash</a>. Retratos ilustrativos de personagens fictícios. Tipografia <a href="OFL.txt" target="_blank">Barlow Condensed</a>.</p>',
      );
    case "home":
      if (page === "board" && room && !g.end)
        return modal(
          "Sair da mesa?",
          "<p>A partida aguarda seu retorno. Reconecte pelo mesmo navegador e código.</p>" +
            btn("exit", "Voltar ao menu", "primary"),
        );
    case "exit":
      dlg.close();
      history.replaceState(null, "", location.pathname);
      reset();
      page = "home";
      break;
    case "story":
      page = "story";
      break;
    case "online":
      page = "online";
      break;
    case "load":
      reset();
      g = JSON.parse(ls.pSave);
      level = g.level;
      hero = g.people[0].c;
      me = 0;
      page = "board";
      break;
    case "agent":
      if ($("#name")) {
        ls.pName = $("#name").value;
        code = $("#code").value;
      }
      ls.pHero = hero = n;
      break;
    case "level":
      level = n;
      break;
    case "begin":
      if (ls.pSave)
        return modal(
          "Substituir partida?",
          "<p>As missões desbloqueadas ficam disponíveis.</p>" +
            btn("resume", "Começar do zero", "primary"),
        );
    case "resume":
    case "retry":
      return solo();
    case "next":
      level = g.level + 1;
      page = "story";
      break;
    case "create":
    case "join":
      ls.pName = $("#name").value.trim();
      code = $("#code").value.trim().toUpperCase();
      return net(op === "join" && ls["k" + code] ? "state" : op, {
        name: ls.pName,
        c: hero,
      });
    case "start":
    case "again":
    case "cancel":
    case "remove":
      return net(op, { turn: g?.turn, id: n });
    case "copy": {
      const url = location.origin + location.pathname + "?sala=" + code;
      try {
        await navigator.clipboard.writeText(url);
        toast("Convite copiado!");
      } catch {
        modal("Convite", '<input readonly value="' + url + '">');
      }
      return;
    }
    case "boost":
      boost = !boost;
      break;
    case "card":
      sel = sel === n ? -1 : n;
      break;
    case "undo":
      moves.splice(n, 1);
      sel = -1;
      break;
    case "tile":
      focus = n;
      if (sel >= 0 && !g.people[me].plan) {
        moves.push([sel, n]);
        sel = -1;
        sound.sound("hit");
      } else
        return modal(
          zones[n],
          g.people
            .map(
              (p, i) =>
                '<div class="row">' +
                portrait(p.c) +
                esc(p.name) +
                "<strong>" +
                g.grid[n][i] +
                "</strong></div>",
            )
            .join("") + "<p>Selecione uma carta antes de marcar o alvo.</p>",
        );
      break;
    case "send":
      return send();
    case "log":
      return modal(
        "Histórico",
        g.logs.map(report).join("") ||
          "Os planos aparecem após a primeira rodada.",
      );
    case "end":
      return end();
  }
  draw();
};
if (location.search.includes("sala=")) page = "online";
draw();
apply();
