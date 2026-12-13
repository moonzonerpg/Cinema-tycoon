import {
  places,
  storyStops,
  jobsMap,
  lengthFor,
  configure,
  progress,
} from "./cidade.js";
import {
  cards,
  kit,
  mods,
  modes,
  modeInfo,
  events,
  eventOf,
  hotValue,
  styles,
  presets,
  upgrade,
  families,
  crews,
  chapters,
  owner,
  start,
  resolve,
  ai,
  validate,
  zones,
} from "./game.js";
import {
  staff,
  jobs,
  gig,
  gigDesc,
  streetOptions,
  opName,
  projection,
  near,
  site,
  objective,
} from "./game.js";
import {
  objectives,
  tips,
  book,
  decision,
  tapes,
  reactions,
  echoes,
  streets,
  pairs,
  ending,
  interludes,
} from "./vozes.js";
import * as R from "./abismo.js";
import { origins } from "./game.js";
import {
  stock,
  looks,
  prepare,
  initProfile,
  award,
  unlock,
  missing,
  tasks,
  objectives2,
  upgrades,
} from "./colecao.js";
import * as sound from "./som.js";
const $ = (s) => document.querySelector(s),
  main = $("main"),
  dlg = $("dialog"),
  ls = localStorage;
const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
const colors = [
    "#f6fc56",
    "#ff508a",
    "#50f6fa",
    "#ff9844",
    "#bc94ff",
    "#94fa93",
    "#ffacd6",
    "#9bbaff",
  ],
  photos = [12, 15, 14, 13, 5, 41, 42, 44],
  art = [
    23,
    6,
    2,
    7,
    17,
    8,
    25,
    16,
    27,
    19,
    26,
    3,
    20,
    18,
    28,
    21,
    10,
    9,
    2,
    17,
    22,
    27,
    5,
    7,
    ...stock.slice(0, 12).map((it) => it.img),
  ];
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
  clearTimeout(clock);
  dlg.classList.remove("cinema", "comic");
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
    (page === "raid"
      ? btn("pack", "? Regras")
      : page === "raidSetup" || (page === "online" && raidMode)
        ? btn("divehelp", "? Regras")
        : btn("help", "? Regras")) +
    btn("sound", "♫  Áudio") +
    "</div></header>"
  );
}

const cfg = JSON.parse(ls.pArena || "null") || {
  bots: [1, 2],
  rounds: 8,
  diff: 1,
  mode: 0,
  events: true,
};
let slot = Number(ls.pSlot || 0),
  draft,
  filter = -1;
function selected() {
  return kit(JSON.parse(ls["pBuild" + slot] || "null"));
}
function buildBtn() {
  const b = selected(),
    label =
      presets.find(([, pool]) => pool.every((k) => b.pool.includes(k)))?.[0] ||
      "Autoral";
  return btn(
    "garage",
    "<span>Baralho " +
      (slot + 1) +
      " / " +
      label +
      "</span> · " +
      mods[b.mod][0] +
      " <em>Editar ›</em>",
    "buildBtn",
  );
}
function select(id, title, arr, v) {
  return (
    "<label>" +
    title +
    '<select id="' +
    id +
    '">' +
    arr
      .map(
        (n, i) =>
          '<option value="' +
          i +
          '" ' +
          (i === v ? "selected" : "") +
          ">" +
          n +
          "</option>",
      )
      .join("") +
    "</select></label>"
  );
}
function contract(p) {
  return p.contract ? p.contract.map((i) => zones[i]).join(" + ") : "";
}
function arena() {
  main.innerHTML =
    '<section class="shell">' +
    top() +
    '<div class="section lab">' +
    tag("SANDBOX / JOGO LIVRE") +
    "<h2>Monte a disputa</h2>" +
    (ls.pFree
      ? btn(
          "continue",
          "Continuar sandbox • Rodada " + JSON.parse(ls.pFree).turn + " ›",
          "primary",
        )
      : "") +
    '<div class="columns"><div><div class="poster" style="background-image:linear-gradient(transparent,#080c17),url(img/17.webp)"><h3>' +
    modes[cfg.mode] +
    " / " +
    cfg.rounds +
    " rodadas</h3></div><p>Some mais pontos até o fim. " +
    modeInfo[cfg.mode] +
    "</p>" +
    select("mode", "Regra da mesa", modes, cfg.mode) +
    '<div class="pair">' +
    select(
      "rounds",
      "Rodadas",
      [5, 8, 12, 16],
      [5, 8, 12, 16].indexOf(cfg.rounds),
    ) +
    select(
      "events",
      "Eventos",
      ["Sem eventos", "Aleatórios"],
      Number(cfg.events),
    ) +
    "</div>" +
    select(
      "contracts",
      "Contratos secretos",
      ["Desativados", "Ativos"],
      Number(cfg.contracts !== false),
    ) +
    choose() +
    buildBtn() +
    "</div><div>" +
    tag("RIVAIS / " + cfg.bots.length + " BOTS") +
    '<div class="pair">' +
    select("count", "Quantidade", [1, 2, 3, 4], cfg.bots.length - 1) +
    select("diff", "Dificuldade", ["Casual", "Tática", "Elite"], cfg.diff) +
    "</div>" +
    cfg.bots
      .map((s, i) => {
        const c = [0, 1, 2, 3, 4].filter((j) => j !== hero)[i];
        return (
          '<div class="row">' +
          portrait(c) +
          select("bot" + i, crews[c][0], styles, s) +
          "</div>"
        );
      })
      .join("") +
    "<p>Territoriais ocupam espaço. Caçadores tomam distritos rivais. Radialistas disputam o destaque. Estrategistas variam o baralho.</p>" +
    btn("practice", "Iniciar sandbox ›", "primary") +
    "</div></div></div></section>";
}
function garage() {
  let y = dlg.scrollTop;
  const full = draft.pool.length === 12,
    heavy = draft.pool.filter((k) => cards[k][1] === 3).length;
  dlg.classList.add("garage");
  modal(
    "Oficina de baralhos",
    '<div class="selector">' +
      [0, 1, 2]
        .map((i) =>
          btn("slot-" + i, "Baralho " + (i + 1), slot === i ? "active" : ""),
        )
        .join("") +
      "</div><p>Escolha um modelo ou troque cartas. Cada espaço salva um baralho. Salve antes de mudar de espaço.</p>" +
      '<div class="selector">' +
      presets.map(([t], i) => btn("preset-" + i, t)).join("") +
      "</div>" +
      select(
        "module",
        "Módulo inicial",
        mods.map((m) => m[0]),
        draft.mod,
      ) +
      "<p>" +
      mods[draft.mod][1] +
      "</p>" +
      '<div class="bar"><b>' +
      draft.pool.length +
      " / 12 cartas · " +
      heavy +
      " / 4 de custo 3</b>" +
      btn(
        "store",
        "Salvar e usar",
        "primary",
        full && heavy <= 4 ? "" : "disabled",
      ) +
      "</div>" +
      '<div class="selector">' +
      ["Todas", ...families]
        .map((t, i) => btn("filter-" + i, t, filter === i - 1 ? "active" : ""))
        .join("") +
      "</div>" +
      '<div class="inventory">' +
      cards
        .map(([n, c, f, t], k) =>
          (k >= 24 && !wallet.owned.includes(k - 24)) ||
          (filter !== -1 && filter !== f)
            ? ""
            : btn(
                "pick-" + k,
                pic(art[k], "cover") +
                  "<i>ϟ " +
                  c +
                  "</i>" +
                  tag(families[f] + (draft.pool.includes(k) ? " ✓" : "")) +
                  "<b>" +
                  n +
                  "</b><div>" +
                  t +
                  "</div>",
                "card " + (draft.pool.includes(k) ? "included" : ""),
              ),
        )
        .join("") +
      "</div>",
  );
  dlg.scrollTop = y;
}
function improve() {
  modal(
    g.story && g.turn === 3
      ? "Intervalo / " + chapters[g.level]?.[0]
      : "Instale um módulo",
    (g.story && g.turn === 3
      ? '<div class="interlude">' + strip(interludes[g.level]) + "</div>"
      : "") +
      "<p>Escolha um bônus para o restante da partida. Os rivais também receberam melhorias.</p>" +
      g.offer
        .map((id) =>
          btn(
            "learn-" + id,
            "<b>" + mods[id][0] + "</b><br>" + mods[id][1],
            "wide boost",
          ),
        )
        .join(""),
  );
}
function intel() {
  modal(
    "Rede da cidade",
    (g.people[me].pos == null
      ? ""
      : "<h3>Equipes de rua</h3>" +
        g.people
          .map(
            (p) =>
              "<p><b>" +
              esc(p.name) +
              "</b> • " +
              zones[p.pos] +
              " • " +
              p.coins +
              " ¢ • Fita " +
              p.tape +
              "/3<br>" +
              p.team.map((t) => staff[t][0]).join(" + ") +
              " • Antenas " +
              (p.towers.map((t) => zones[t]).join(", ") || "nenhuma") +
              "</p>",
          )
          .join("")) +
      (g.people[me].contract
        ? "<h3>Contrato secreto / +5</h3><p>Controle " +
          contract(g.people[me]) +
          " no fim da última rodada. Cada pessoa recebe um par secreto.</p>"
        : "") +
      "<h3>" +
      events[eventOf(g)][0] +
      "</h3><p>" +
      events[eventOf(g)][1] +
      " " +
      (g.level === 5
        ? "Linhas valem 5 pontos."
        : g.level === 4
          ? modeInfo[3]
          : modeInfo[g.mode || 0]) +
      "</p>" +
      (g.turn < g.max
        ? tag(
            "Depois / " +
              events[g.weather?.[g.turn] || 0][0] +
              " • " +
              zones[g.order[g.turn]],
          ) +
          "<p>" +
          events[g.weather?.[g.turn] || 0][1] +
          "</p>"
        : "") +
      g.people
        .map(
          (p, i) =>
            '<div class="row">' +
            portrait(p.c) +
            esc(p.name) +
            " • " +
            (styles[p.style] || crews[p.c][0]) +
            "</div>" +
            (p.mods || [])
              .map(
                (id) =>
                  "<p><b>" + mods[id][0] + "</b> · " + mods[id][1] + "</p>",
              )
              .join(""),
        )
        .join("") +
      "<h3>Seu baralho</h3><p>" +
      (g.people[me].pool || presets[0][1]).map((k) => cards[k][0]).join(" • ") +
      "</p>",
  );
}
function free() {
  reset();
  g = start([{ name: crews[hero][0], c: hero, build: selected() }], -2, cfg);
  page = "board";
  me = 0;
  save();
  draw();
}
function onConfig(e) {
  const { id, value } = e.target,
    v = Number(value);
  if (id === "module") {
    draft.mod = v;
    garage();
    return;
  }
  if (page !== "arena") return;
  if (id === "count")
    cfg.bots = Array.from({ length: v + 1 }, (_, i) => cfg.bots[i] ?? i);
  else if (id.startsWith("bot")) cfg.bots[+id.slice(3)] = v;
  else if (id === "contracts") cfg.contracts = !!v;
  else if (id === "events") cfg.events = !!v;
  else if (id === "rounds") cfg.rounds = [5, 8, 12, 16][v];
  else if (id === "diff" || id === "mode") cfg[id] = v;
  else return;
  ls.pArena = JSON.stringify(cfg);
  draw();
}
dlg.addEventListener("close", () => {
  if (!dlg.open && dlg.classList.contains("garage")) {
    dlg.classList.remove("garage");
    slot = Number(ls.pSlot || 0);
  }
});

let raidMode = location.search.includes("abismo"),
  raidIds = [],
  vote = false,
  shopTab = "all",
  spinning = false;
const profileKey = "pulsoProgresso1";
function readProfile() {
  let p = ls[profileKey];
  if (p) return JSON.parse(p);
  const passed = chapters.map((_, i) => !!ls["pass" + i]);
  let rec = initProfile(passed.filter(Boolean).length);
  rec.cleared = passed;
  ls[profileKey] = JSON.stringify(rec);
  return rec;
}
let wallet = readProfile();
function persist() {
  ls[profileKey] = JSON.stringify(wallet);
}
function palette() {
  let color = looks[wallet.theme];
  document.body.style.setProperty("--y", color?.[1] || "#f6ff43");
  if (!ls.pBanner) {
    if (color)
      document.body.style.setProperty(
        "--wall",
        "url(img/" + color[2] + ".webp)",
      );
    else document.body.style.removeProperty("--wall");
  }
}
function paid() {
  if (!g?.end) return "";
  wallet = readProfile();
  const r = award(wallet, g, me);
  if (!r) return "";
  persist();
  return (
    '<div class="brief"><b>Recompensas</b>+' +
    r.points +
    " pontos · " +
    r.tickets +
    " giros · " +
    r.stars +
    " melhorias</div>"
  );
}
function bank() {
  return (
    '<b class="cash">' +
    wallet.balance +
    " PTS &nbsp; / &nbsp; " +
    wallet.tickets +
    " giros</b>"
  );
}
function shop() {
  const left = missing(wallet),
    ready = left.length && (wallet.tickets || wallet.balance >= 60);
  main.innerHTML =
    '<section class="shell">' +
    top() +
    '<section class="section market"><div class="row">' +
    tag("MERCADO / " + wallet.owned.length + " DE " + stock.length) +
    bank() +
    '</div><div class="marketHead"><div class="disc"><div id="wheel"></div><b>///</b></div><div><h2>Roleta de rua</h2><p>' +
    (left.length
      ? "Cada giro entrega algo que você ainda não tem. Compras também saem da roleta."
      : "Coleção completa. Cada novo giro vira 60 pontos.") +
    "</p>" +
    btn(
      "spin",
      left.length
        ? wallet.tickets
          ? "Usar 1 giro"
          : "Girar por 60 pontos"
        : "Tudo desbloqueado",
      "primary",
      ready ? "" : "disabled",
    ) +
    '<p>Vitória no tabuleiro • 65 pontos e 1 giro. Abismo completo • 2 giros e pontos por etapa. Não há compras com dinheiro real. Seu progresso fica neste navegador.</p></div></div><div class="selector">' +
    ["Tudo", "Carta", "Agente", "Tema", "Item de campanha", "Meus itens"]
      .map((t, i) => btn("tab-" + i, t, shopTab === i ? "active" : ""))
      .join("") +
    '</div><div class="inventory">' +
    stock
      .map((it, i) => {
        const own = wallet.owned.includes(i),
          toggle = i >= 14 && own,
          active =
            i >= 17
              ? wallet.gadget === i - 17
              : i >= 14 && wallet.theme === i - 14;
        if (
          (shopTab === 5 && !own) ||
          (shopTab > 0 &&
            shopTab < 5 &&
            ["", "Carta", "Agente", "Tema", "Item de campanha"][shopTab] !==
              it.type)
        )
          return "";
        return (
          '<article class="product">' +
          pic(it.img, "cover") +
          tag(it.type + (i < 12 ? " • ϟ " + cards[i + 24][1] : "")) +
          "<h3>" +
          it.name +
          "</h3><p>" +
          it.text +
          "</p>" +
          btn(
            (toggle ? "equip-" : "buy-") + i,
            own
              ? toggle
                ? active
                  ? "Remover"
                  : "Equipar"
                : "Desbloqueado"
              : "Comprar • " + it.cost + " pts",
            "wide",
            toggle || (!own && wallet.balance >= it.cost) ? "" : "disabled",
          ) +
          "</article>"
        );
      })
      .join("") +
    "</div></section></section>";
}
async function spin() {
  if (spinning) return;
  wallet = readProfile();
  try {
    const i = unlock(wallet);
    persist();
    spinning = true;
    const disc = $("#wheel");
    if (disc) {
      sound.sound("hit");
      await disc
        .animate(
          [
            { transform: "rotate(0)" },
            { transform: "rotate(" + (1440 + i * 17) + "deg)" },
          ],
          {
            duration: matchMedia("(prefers-reduced-motion:reduce)").matches
              ? 1
              : 1850,
            easing: "cubic-bezier(.17,.72,.11,1)",
          },
        )
        .finished.catch(() => {});
    }
    if (page === "shop") {
      shop();
      sound.sound("win");
      itemResult(i);
    }
  } catch (e) {
    toast(e.message);
  } finally {
    spinning = false;
  }
}
function itemResult(i) {
  let it = stock[i];
  modal(
    "Desbloqueado",
    pic(it.img, "rewardPic") +
      "<h2>" +
      it.name +
      "</h2><p>" +
      it.text +
      "</p>" +
      tag(
        i < 12
          ? "Disponível na Oficina de baralhos"
          : i < 14
            ? "Disponível na escolha de agente"
            : "Equipe no Mercado",
      ) +
      btn("close", "Continuar", "primary"),
  );
}
function side(l, live = false) {
  const progress = live ? tasks(g) : [];
  return (
    '<div class="side">' +
    tag("Desafios opcionais · 30 pts e 1 melhoria cada") +
    objectives2[l]
      .map(
        (t, i) =>
          "<div>" +
          (wallet.tasks.includes(l * 3 + i)
            ? "✓ Recebida · "
            : progress[i]
              ? "✓ Feita · "
              : "○ ") +
          t +
          "</div>",
      )
      .join("") +
    "</div>"
  );
}
function perks() {
  modal(
    "Base da rádio",
    tag(wallet.stars + " pontos de melhoria") +
      "<p>Vença capítulos e cumpra missões secundárias. Cada objetivo premia uma vez. Os bônus valem nas próximas partidas da campanha.</p>" +
      upgrades
        .map(([name, t], i) =>
          btn(
            "perk-" + i,
            "<b>" +
              name +
              " • " +
              wallet.levels[i] +
              "/" +
              (i < 2 ? 3 : 2) +
              "</b><br>" +
              t,
            "wide",
            wallet.levels[i] >= (i < 2 ? 3 : 2) || !wallet.stars
              ? "disabled"
              : "",
          ),
        )
        .join("") +
      (wallet.levels.reduce((a, b) => a + b, 0) === 10 && wallet.stars
        ? btn("trade", "Trocar melhoria excedente por 30 pontos", "wide")
        : "") +
      btn("close", "Voltar", "primary"),
  );
}
function raidSetup() {
  main.innerHTML =
    '<section class="shell">' +
    top() +
    '<div class="section narrow">' +
    tag("ROGUELIKE DE CARTAS / 1 A 4") +
    "<h2>Abismo</h2><p>Vença cinco encontros com uma vida compartilhada. Escolha suas cartas em ordem. O escudo dura um turno. Se o inimigo cair, ele não revida.</p>" +
    choose() +
    "<p>Um baralho de nove cartas por agente. As cartas do tabuleiro ficam na Oficina.</p>" +
    (ls.pDive ? btn("diveback", "Continuar solo ›", "primary") : "") +
    btn("dive", "Nova expedição solo", "wide") +
    btn("partner", "Jogar online ›", "primary") +
    "</div></section>";
}
function raidCard(k, i, loot = false, off = false) {
  const [name, c, a, b, h, img, t] = R.spells[k],
    rank = raidIds.indexOf(i);
  return btn(
    (loot ? "loot-" : "spell-") + (loot ? k : i),
    pic(img, "cover") +
      "<i>ϟ " +
      c +
      "</i>" +
      tag(
        !loot && rank >= 0
          ? "Ordem " + (rank + 1)
          : [
              a ? a + " impacto" : "",
              b ? b + " escudo" : "",
              h ? h + " cura" : "",
            ]
              .filter(Boolean)
              .join(" · "),
      ) +
      "<b>" +
      name +
      "</b><div>" +
      (t ||
        [
          a ? "Causa " + a + " de impacto." : "",
          b ? "Bloqueia " + b + "." : "",
          h ? "Recupera " + h + " de vida." : "",
        ].join(" ")) +
      "</div>",
    "card " + (!loot && rank >= 0 ? "selected" : ""),
    off ? "disabled" : "",
  );
}
function diveBoard() {
  const prevScroll = $(".abyss .hand")?.scrollLeft || 0;
  const p = g.people[me],
    t = R.threat(g),
    stats = R.power(g, p, raidIds),
    left = R.mana(p) - stats.cost,
    lock = p.plan,
    enemy = R.foes[g.enemy],
    last = g.history[0];
  const heading =
    '<section class="game abyss">' +
    top() +
    '<div class="status">' +
    tag("Abismo / " + (room ? code : "Solo")) +
    "<b>Encontro " +
    g.stage +
    "/5 · Turno " +
    g.beat +
    "</b>" +
    btn("pack", "Baralho ›") +
    '</div><div class="path">' +
    g.route
      .map(
        (id, i) =>
          '<span class="' +
          (g.stage === i + 1 ? "current" : "") +
          '">' +
          (i + 1) +
          " " +
          R.foes[id][0] +
          "</span>",
      )
      .join("") +
    "</div>";
  const team =
    '<div class="party">' +
    g.people
      .map((q) => "<span>" + esc(q.name) + (q.plan ? " ✓" : " …") + "</span>")
      .join("") +
    "</div>";
  const summary = last
    ? '<details class="last"><summary>Última ação • ' +
      last.hit +
      " de impacto · " +
      last.hurt +
      " sofrido · " +
      last.healed +
      " de cura" +
      (last.regen ? " · rival recuperou " + last.regen : "") +
      "</summary>" +
      last.results
        .map(
          (r, i) =>
            "<p>" +
            esc(g.people[i].name) +
            " · " +
            r.cards.map((k) => R.spells[k][0]).join(" + ") +
            " • " +
            r.atk +
            " impacto / " +
            r.guard +
            " escudo / " +
            r.heal +
            " cura</p>",
        )
        .join("") +
      "</details>"
    : "";
  let body = "";
  if (g.end)
    body =
      '<div class="section narrow"><h2>' +
      (g.win ? "Abismo superado" : "Fim da expedição") +
      "</h2><p>" +
      (g.stage - Number(!g.win)) +
      " de 5 encontros concluídos · " +
      g.risk +
      " rotas de elite.</p>" +
      summary +
      paid() +
      (room
        ? me
          ? "Aguardando nova expedição do anfitrião."
          : btn("again", "Recomeçar em grupo", "primary")
        : btn("dive", "Nova expedição", "primary")) +
      btn("home", "Menu", "wide") +
      "</div>";
  else if (g.phase === "loot") {
    body =
      '<section class="section"><h2>Escolha o próximo caminho</h2>' +
      team +
      "<p>Vida " +
      g.hp +
      "/" +
      g.cap +
      ' • Todos recuperam 2 de vida por pessoa ao avançar. A maioria decide a rota. Empates seguem pela segura.</p><div class="choices">' +
      btn(
        "safe",
        "Rota segura",
        !vote ? "active" : "",
        lock ? "disabled" : "",
      ) +
      btn(
        "elite",
        "Elite • +6 vida por pessoa, +2 de ataque por pessoa, +15 pts se vencer",
        vote ? "active" : "",
        lock ? "disabled" : "",
      ) +
      '</div><p>Escolha uma recompensa individual para confirmar seu voto.</p><div class="prizes">' +
      p.offers
        .slice(0, 3)
        .map((k) => raidCard(k, k, true, lock))
        .join("") +
      "</div>" +
      p.offers
        .slice(3)
        .map((k) =>
          btn(
            "loot-" + k,
            k === 30
              ? "Restaurar 8 de vida da equipe"
              : k === 31
                ? "Remover uma carta básica do baralho"
                : R.relics[k - 24].join(" • "),
            "wide",
            lock || (k === 31 && p.pack.length <= 6) ? "disabled" : "",
          ),
        )
        .join("") +
      (lock ? btn("cancel", "Mudar escolha", "wide") : "") +
      "</section>";
  } else {
    const bar = (name, h, m) =>
      '<div class="meter">' +
      name +
      " • " +
      h +
      " / " +
      m +
      '<div><i style="width:' +
      (100 * h) / m +
      '%"></i></div></div>';
    body =
      '<article class="boss" style="background-image:linear-gradient(90deg,#071020 12%,#07102099 70%,transparent),url(img/' +
      enemy[1] +
      '.webp)">' +
      tag(g.elite ? "Rota elite" : "Rota normal") +
      "<h2>" +
      enemy[0] +
      "</h2>" +
      bar("Integridade", g.life, g.total) +
      "<h3>Próximo ataque • " +
      t.hit * g.people.length +
      " &nbsp; Defesa • " +
      t.armor +
      "</h3><p>" +
      enemy[3] +
      '</p></article><div class="raidTeam">' +
      bar("Vida do grupo", g.hp, g.cap) +
      team +
      "</div>" +
      summary +
      '<div class="status power">' +
      tag("Energia " + left + "/" + R.mana(p)) +
      "<span>Seu plano • " +
      stats.atk +
      " impacto / " +
      stats.guard +
      " escudo / " +
      stats.heal +
      " cura</span>" +
      (lock
        ? btn("cancel", "Editar plano")
        : btn(
            "cast",
            "Confirmar cartas ›",
            "primary",
            raidIds.length ? "" : "disabled",
          )) +
      '</div><div class="hand">' +
      p.hand
        .map((k, i) =>
          raidCard(
            k,
            i,
            false,
            lock || (!raidIds.includes(i) && R.spells[k][1] > left),
          ),
        )
        .join("") +
      '</div><p class="hint">' +
      (lock
        ? "Aguardando o grupo."
        : "Toque nas cartas na ordem de uso. A mão inteira é renovada a cada turno.") +
      "</p>";
  }
  main.innerHTML = heading + body + "</section>";
  if ($(".abyss .hand")) $(".abyss .hand").scrollLeft = prevScroll;
}
function launchDive() {
  me = 0;
  room = null;
  g = R.run([{ name: crews[hero][0], c: hero }]);
  page = "raid";
  raidIds = [];
  vote = false;
  ls.pDive = JSON.stringify(g);
  draw();
}
function doDive(d) {
  const data = { ...d, turn: g.turn };
  if (room) return net("plan", data);
  R.submit(g, 0, data);
  raidIds = [];
  vote = false;
  if (g.end) ls.removeItem("pDive");
  else ls.pDive = JSON.stringify(g);
  sound.sound(g.win ? "win" : "hit");
  draw();
}

let lesson = 0;
const guide = [
  [
    "street",
    "Você é Lua, em amarelo. Use Rua para levar a equipe ao serviço marcado com $.",
  ],
  [
    "act-5",
    "Escolha Sé. A viagem custa 2 créditos e soma 2 de influência na chegada.",
  ],
  [
    "card-0",
    "Agora selecione Incursão. Ela gasta 2 de energia e dá +3 de influência.",
  ],
  [
    "tile-4",
    "Toque na Sé para jogar a carta. Quem tiver o maior número controla o distrito.",
  ],
  [
    "card-1",
    "Selecione Firewall. Sua segunda carta custa só 1 de energia e protege um distrito.",
  ],
  [
    "tile-1",
    "Marque Santana. O símbolo ★ indica que o lugar vale pontos extras nesta rodada.",
  ],
  [
    "preview",
    "Confira a Previsão. Ela mostra o efeito das suas escolhas sem as ações rivais.",
  ],
  [
    "close",
    "Veja como a equipe e a carta se somam na Sé. Volte ao plano para confirmar.",
  ],
  [
    "send",
    "Transmita as duas ordens. As decisões do adversário são reveladas ao mesmo tempo.",
  ],
];
function teach() {
  g = start([
    { name: "Lua", c: 0 },
    { name: "Cromo", c: 1 },
  ]);
  g.lesson = true;
  g.grid = zones.map(() => [0, 0]);
  g.grid[0][0] = 2;
  g.grid[8][1] = 2;
  g.people.forEach((p, i) => {
    p.pos = i ? 8 : 0;
    p.hand = [0, 1, 2, 3, 4];
    p.deck = [5, 6, 7];
    p.mods = [];
    p.contract = null;
  });
  g.order[0] = 1;
  g.jobs[0] = 4;
  g.gigs[0] = 0;
  lesson = 0;
  page = "board";
  me = 0;
  reset();
  draw();
}
function highlight() {
  if (!g?.lesson || lesson >= guide.length) return;
  const [key, t] = guide[lesson],
    container = dlg.open ? dlg : main;
  document
    .querySelectorAll(".guided")
    .forEach((x) => x.classList.remove("guided"));
  document.querySelectorAll(".coach").forEach((x) => x.remove());
  const b = container.querySelector('[data-do="' + key + '"]');
  if (!b) return;
  b.classList.add("guided");
  container.insertAdjacentHTML(
    "afterbegin",
    '<div class="coach"><b>Tutorial ' +
      (lesson + 1) +
      " / 9</b> " +
      t +
      "</div>",
  );
  requestAnimationFrame(() =>
    b.scrollIntoView({
      block: "center",
      inline: "center",
      behavior: "instant",
    }),
  );
}
function finishTeach() {
  document.querySelectorAll(".coach").forEach((x) => x.remove());
  validate(g, 0, { moves, boost: false, turn: 1, street: action });
  validate(g, 1, {
    moves: [
      [0, 4],
      [1, 8],
    ],
    boost: false,
    turn: 1,
    street: 0,
  });
  resolve(g);
  reset();
  draw();
  wallet = readProfile();
  const first = !wallet.trained;
  if (first) {
    wallet.trained = true;
    wallet.tickets++;
    wallet.balance += 40;
    persist();
  }
  modal(
    "Tutorial completo",
    "<p>A Sé ficou em 5 a 3. Você recebeu 2 pela chegada da equipe e 3 pela Incursão. O rival também usou Incursão, mas ficou com 3.</p><p>Você dominou uma linha e fez o serviço. Fora do treino, use Histórico para conferir essas contas e Rede para ver os efeitos ativos.</p>" +
      (first ? '<div class="brief">+40 pontos e um giro grátis!</div>' : "") +
      btn("shop", "Abrir mercado", "primary") +
      btn("home", "Menu", "wide"),
  );
}
dlg.addEventListener("cancel", (e) => {
  if (g?.lesson && lesson < 9) e.preventDefault();
});
dlg.addEventListener("close", () => {
  if (
    g?.lesson &&
    lesson === 9 &&
    !dlg.open &&
    page === "board" &&
    g.logs.length
  ) {
    page = "home";
    draw();
  }
});

function home() {
  wallet = readProfile();
  palette();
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
    btn("arena", "<span>02</span> Sandbox <em>›</em>") +
    btn("garage", "<span>03</span> Oficina de baralhos <em>›</em>") +
    btn("online", "<span>04</span> Versus online <em>›</em>") +
    btn("abyss", "<span>05</span> Abismo <em>›</em>") +
    btn("shop", "<span>06</span> Mercado <em>›</em>") +
    "</nav><div class=quick>" +
    btn("tutorial", "Tutorial guiado") +
    bank() +
    "</div></article><footer>" +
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
        i >= 6 && !wallet.owned.includes(i + 6)
          ? ""
          : btn(
              "agent-" + i,
              portrait(i) + n,
              i === hero ? "chosen" : "",
              'style="--c:' + colors[i] + '"',
            ),
      )
      .join("") +
    "</div><p><b>" +
    (page === "raidSetup" || (page === "online" && raidMode)
      ? crews[hero][0]
      : crews[hero][1]) +
    "</b> • " +
    (page === "raidSetup" || (page === "online" && raidMode)
      ? "Carta de assinatura • " + R.spells[R.signatures[hero]][0]
      : crews[hero][2] + " " + origins[hero]) +
    "</p>"
  );
}
let hood = Number(ls.pBairro ?? storyStops[level]),
  locationView = "map";
const done = (k) => wallet.trips?.includes(k);
function metro() {
  const lines = [
    [0, 1, 2, 5, 8],
    [0, 3, 6, 7, 8],
    [1, 4, 7],
    [3, 4, 5],
    [6, 4, 2],
  ];
  const tracks = lines
    .map(
      (route, i) =>
        '<polyline points="' +
        route.map((k) => places[k][0] * 8 + "," + places[k][1] * 5).join(" ") +
        '" stroke="' +
        ["#f4ff57", "#43efff", "#ff5079", "#b5a7ff", "#2f94d7"][i] +
        '"/>',
    )
    .join("");
  return (
    '<div class="atlas"><svg viewBox="0 0 800 500" preserveAspectRatio="none" aria-hidden="true"><defs><pattern id="quad" width="68" height="50" patternTransform="rotate(-23)" patternUnits="userSpaceOnUse"><path fill="none" stroke="#6587a3" stroke-width="1" d="M1 1H67V49H1Z M23 0V50M43 0V50M0 24H68"/></pattern></defs><rect width="800" height="500" fill="url(#quad)" opacity=".33"/><path d="M-10 142Q100 205 255 178T520 157T840 88 M255 178Q335 300 98 505" fill="none" stroke="#124569" stroke-width="19"/><g fill="none" stroke-width="3" opacity=".8">' +
    tracks +
    "</g></svg>" +
    places
      .map(([x, y, img], i) => {
        let complete = done(i * 2) && done(i * 2 + 1),
          active = ls["pTrip" + 2 * i] || ls["pTrip" + (2 * i + 1)];
        return btn(
          "hood-" + i,
          pic(img) +
            "<b>" +
            zones[i] +
            "</b><i>" +
            (!ls.pass5 && i === storyStops[Number(ls.pUnlock || 0)]
              ? "★ "
              : "") +
            (active
              ? "▷"
              : complete
                ? "✓"
                : done(i * 2) || done(i * 2 + 1)
                  ? "◆1"
                  : "◆2") +
            "</i>",
          "marker " + (i === hood ? "here " : "") + (complete ? "cleared" : ""),
          'style="left:' + x + "%;top:" + y + '%"',
        );
      })
      .join("") +
    "</div>"
  );
}
function story() {
  const k = hood * 2,
    seen = ls["seen" + hood],
    [, , photo, place, clue] = places[hood],
    current = +(ls.pUnlock || 0),
    saved = ls.pSave && JSON.parse(ls.pSave).level;
  const count = chapters.filter((_, i) => ls["pass" + i]).length;
  const row = (id) =>
    btn(
      "gig-" + id,
      "<b>" +
        jobsMap[id][0] +
        "</b><span>" +
        (ls["pTrip" + id]
          ? "▷ Retomar"
          : done(id)
            ? "✓ Concluída"
            : lengthFor(id) + " rodadas ›") +
        "</span>",
      "gig " + (done(id) ? "got" : ""),
    );
  const local = chapters
    .map(([name], i) =>
      storyStops[i] !== hood
        ? ""
        : btn(
            "chapter-" + i,
            "★ 0" +
              (i + 1) +
              " · " +
              name +
              (i > current
                ? " • Bloqueada"
                : saved === i
                  ? " • Retomar"
                  : ls["pass" + i]
                    ? " ✓"
                    : " ›"),
            "wide mainJob",
            i > current ? "disabled" : "",
          ),
    )
    .join("");
  let info =
    '<div class="poster" style="background-image:linear-gradient(transparent,#060c16),url(img/' +
    photo +
    '.webp)"><h2>' +
    zones[hood] +
    "</h2></div>" +
    (local ? '<h3 class="gold">★ História principal</h3>' + local : "") +
    '<h3 class="aqua">◆ Missões secundárias · ' +
    [k, k + 1].filter(done).length +
    "/2</h3>" +
    row(k) +
    (seen
      ? row(k + 1)
      : "<p>" +
        clue +
        "</p>" +
        btn("explore", "Explorar • " + place + " ›", "wide find")) +
    '<p class="reward">' +
    (done(k) && done(k + 1)
      ? "✓ Bairro concluído · Bônus recebido"
      : "Complete as duas para ganhar um giro.") +
    "</p>" +
    btn(
      "searchtape",
      (ls["ladoB" + hood] ? "✓ Rever fita" : "Buscar fita") +
        " • " +
        tapes[hood][1],
      "wide",
    );
  if (locationView === "main")
    info =
      tag("★ Principal 0" + (level + 1) + " / 06 • " + zones[hood]) +
      "<h2>" +
      chapters[level][0] +
      "</h2><p>" +
      book[level][0][0][2] +
      '</p><div class="brief"><b>Objetivo</b>' +
      objectives[level] +
      "</div>" +
      (saved === level
        ? btn("load", "Retomar capítulo ›", "primary") +
          btn("begin", "Recomeçar capítulo", "wide")
        : btn(
            "begin",
            ls["pass" + level] ? "Rejogar capítulo ›" : "Iniciar capítulo ›",
            "primary",
          )) +
      (ls["pass" + level]
        ? btn("archive-" + level, "Rever cenas", "wide")
        : "") +
      btn("backmap", "Voltar ao bairro", "wide") +
      "<details><summary>Desafios opcionais</summary>" +
      side(level) +
      "</details>";
  main.innerHTML =
    '<section class="shell">' +
    top() +
    '<div class="world"><div class="headline"><h2>Vozes da madrugada</h2>' +
    btn("base", "Base da rádio • " + wallet.stars) +
    btn("journal", "Diário e cenas ›") +
    '</div><div class="routes">' +
    btn(
      "chapter-" + current,
      "<span>★ Principal · " +
        count +
        "/6</span><strong>" +
        (ls.pass5
          ? "✓ História concluída"
          : chapters[current][0] + " • " + zones[storyStops[current]]) +
        " ›</strong>",
      "pathgold",
    ) +
    btn(
      "journal",
      "<span>◆ Secundárias · " +
        (wallet.trips?.length || 0) +
        "/18</span><strong>" +
        pairs(wallet.trips) +
        "/9 bairros concluídos ›</strong>",
      "pathblue",
    ) +
    '</div><div class="worldCols"><div><div class="maplead">' +
    tag("Selecione um distrito") +
    "<span>São Paulo  /  2091</span></div>" +
    metro() +
    '<div class="maplead"><span>★ Principal &nbsp; ◆ Secundárias restantes</span><span>▷ Em curso &nbsp; ✓ Feito</span></div>' +
    (ls.pSave
      ? btn("load", "Retomar • " + chapters[saved][0] + " ›", "primary")
      : "") +
    '<div class="ribbon">' +
    chapters
      .map(([title], i) =>
        btn(
          "chapter-" + i,
          (ls["pass" + i] ? "✓ " : "0" + (i + 1) + " ") + title,
          ls["pass" + i] ? "complete" : i === current ? "mainJob" : "",
          i > current ? "disabled" : "",
        ),
      )
      .join("") +
    '</div></div><section class="district" id="local">' +
    info +
    "<details><summary>Equipe • " +
    crews[hero][0] +
    " / Trocar</summary>" +
    choose() +
    buildBtn() +
    "</details></section></div></div></section>";
}

function jump() {
  draw();
  if (matchMedia("(max-width:780px)").matches)
    $("#local").scrollIntoView({ block: "start" });
}
function cityBack(z) {
  dlg.close();
  reset();
  g = null;
  me = 0;
  wallet = readProfile();
  locationView = "map";
  ls.pBairro = hood = z;
  page = "story";
  draw();
  window.scrollTo(0, 0);
}
function journal() {
  modal(
    "Diário da cidade",
    btn("collection", "Lado B • " + foundTapes() + "/9 fitas", "wide") +
      '<h3 class="gold">★ História principal</h3>' +
      chapters
        .map(
          ([name], i) =>
            btn(
              "chapter-" + i,
              (ls["pass" + i] ? "✓ " : "0" + (i + 1) + " ") +
                name +
                (i > +(ls.pUnlock || 0) ? " • Bloqueada" : " ›"),
              "wide",
              i > +(ls.pUnlock || 0) ? "disabled" : "",
            ) +
            (ls["pass" + i]
              ? btn("archive-" + i, "▷ Rever cenas • " + name, "wide find")
              : ""),
        )
        .join("") +
      '<h3 class="aqua">◆ Missões secundárias</h3><p>Explore cada bairro para revelar uma segunda missão. Conclua os dois serviços em três bairros e entregue as chaves aos moradores no último capítulo para ver um final especial.</p>' +
      tag("Bairros concluídos • " + pairs(wallet.trips) + " / 3 necessários") +
      places
        .map(
          ([, , , place], z) =>
            "<h3>" +
            zones[z] +
            "</h3>" +
            [z * 2, z * 2 + 1]
              .map((id) =>
                btn(
                  "visit-" + id,
                  ls["pTrip" + id]
                    ? "▷ Continuar • " + jobsMap[id][0]
                    : done(id)
                      ? "✓ " + jobsMap[id][0]
                      : id % 2 && !ls["seen" + z]
                        ? "Explorar • " + place
                        : jobsMap[id][0] + " ›",
                  "wide",
                ),
              )
              .join(""),
        )
        .join(""),
  );
}
function gigInfo(id) {
  const [title, line, goal, finish] = jobsMap[id],
    zone = Math.floor(id / 2);
  modal(
    title,
    tag(
      "◆ Secundária • " +
        zones[zone] +
        " • " +
        lengthFor(id) +
        " rodadas • " +
        (id % 2 ? "2 rivais" : "1 rival"),
    ) +
      "<p>" +
      line +
      '</p><div class="brief">' +
      goal +
      "</div><p>" +
      (done(id)
        ? finish + " • Repetição sem prêmio."
        : "Primeira vitória • 40 pontos e 1 melhoria. Complete o bairro para ganhar um giro.") +
      "</p><p>Equipe • " +
      crews[
        ls["pTrip" + id] ? JSON.parse(ls["pTrip" + id]).people[0].c : hero
      ][0] +
      ". O objetivo vale mais que o placar.</p>" +
      btn(
        "trip-" + id,
        ls["pTrip" + id]
          ? "Continuar serviço ›"
          : done(id)
            ? "Jogar de novo ›"
            : "Aceitar serviço ›",
        "primary",
      ),
  );
}
function launchTrip(id) {
  dlg.close();
  reset();
  me = 0;
  page = "board";
  hood = Math.floor(id / 2);
  ls.pBairro = hood;
  if (ls["pTrip" + id]) g = JSON.parse(ls["pTrip" + id]);
  else {
    g = configure(
      start(
        [{ name: crews[hero][0], c: hero, build: selected() }],
        id % 2 ? 2 : 0,
      ),
      id,
    );
    prepare(wallet, g);
    save();
  }
  draw();
  window.scrollTo(0, 0);
  if (g.offer) improve();
}
function tripLabel() {
  const [value, total] = progress(g);
  return jobsMap[g.trip][2] + " • " + Math.min(total, value) + "/" + total;
}

function online() {
  main.innerHTML =
    '<section class="shell">' +
    top() +
    '<div class="section narrow">' +
    tag("REDE PRIVADA / 2 A 4 PESSOAS") +
    (raidMode ? "<h2>Abismo cooperativo</h2>" : "<h2>Versus online</h2>") +
    '<label>Apelido<input maxlength="16" id="name" placeholder="Seu nome" value="' +
    esc(ls.pName || "") +
    '"></label>' +
    choose() +
    (raidMode ? "" : buildBtn()) +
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
    tag(
      (room.abyss ? "ABISMO COOPERATIVO / " : "CANAL PRIVADO / ") +
        room.members.length +
        " DE 4",
    ) +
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

let action = 0;
function strip(panels) {
  return (
    '<div class="strip">' +
    panels
      .map(
        ([image, who, line], i) =>
          '<figure class="frame ' +
          ([31, 33, 34, 36, 37].includes(image) ? "person " : "") +
          "f" +
          i +
          '">' +
          pic(image) +
          "<figcaption>" +
          who +
          "</figcaption><blockquote>" +
          line +
          "</blockquote></figure>",
      )
      .join("") +
    "</div>"
  );
}
let reel, clock;
function screen(title, frames, cta, finish) {
  reel = { title, frames, cta, finish, auto: false };
  frameAt(0);
}
function frameAt(i) {
  clearTimeout(clock);
  const r = reel;
  if (i >= r.frames.length) return r.finish();
  r.i = i;
  const [img, speaker, text] = r.frames[i],
    last = i === r.frames.length - 1;
  if (!i || speaker.startsWith("91,3")) sound.sound("knock");
  modal(
    r.title,
    '<section class="shot ' +
      ([31, 33, 34, 36, 37].includes(img) ? "face" : "") +
      '">' +
      pic(img) +
      '<div class="scan"></div><article aria-live="polite">' +
      tag(speaker) +
      "<p>" +
      text +
      '</p></article></section><div class="cuts">' +
      r.frames
        .map((_, k) => '<i class="' + (k <= i ? "lit" : "") + '"></i>')
        .join("") +
      '</div><div class="transport">' +
      btn(
        "prevframe",
        "‹ " + (i + 1) + "/" + r.frames.length,
        "",
        i ? "" : "disabled",
      ) +
      btn("autoplay", r.auto ? "Pausar" : "Automático") +
      (!last ? btn("skipscene", "Pular cena") : "") +
      btn("forward", last ? r.cta : "Avançar ›", "advance") +
      "</div>",
  );
  dlg.classList.add("cinema");
  if (r.auto && !last)
    clock = setTimeout(
      () => {
        if (dlg.open && dlg.querySelector(".shot")) frameAt(i + 1);
      },
      Math.max(5400, text.length * 69),
    );
}
function comic() {
  const l = g.level,
    mid = g.turn > 1,
    frames = [...book[l][mid ? 2 : 0]];
  if (!mid && l && g.story.path.length)
    frames.unshift([
      places[storyStops[l]][2],
      "Antes  /  " + chapters[l - 1][0],
      echoes[l - 1][g.story.path.at(-1)],
    ]);
  if (mid)
    frames.unshift([
      8,
      "Na sua transmissão",
      "Você escolheu “" +
        book[l][1][g.story.path.at(-1)] +
        "”. " +
        reactions[l][g.story.path.at(-1)],
    ]);
  screen("★ Principal  /  " + chapters[l][0], frames, "Decidir ›", choice);
}
function replay(l) {
  const path = JSON.parse(ls["route" + l] || "[]"),
    ch = book[l];
  const record = JSON.parse(ls["credits" + l] || "null") || ending(l, path, []);
  const frames = [
    ...ch[0],
    ...(path.length >= 2
      ? [[8, ch[1][path.at(-2)], reactions[l][path.at(-2)]]]
      : []),
    ...interludes[l],
    ...ch[2],
    ...(path.length ? [[8, "Decisão registrada", ch[3][path.at(-1)]]] : []),
    ...record,
  ];
  screen("Arquivo  /  " + chapters[l][0], frames, "Voltar ao diário", journal);
}
function discover() {
  const [place, verb, photo, line] = streets[hood];
  modal(
    zones[hood] + " / Exploração",
    '<div class="poster" style="background-image:linear-gradient(transparent,#060c16),url(img/' +
      photo +
      '.webp)"><h2>' +
      place +
      "</h2></div><p>" +
      places[hood][4] +
      "</p>" +
      btn("investigate", verb + " ›", "primary") +
      btn("close", "Voltar ao distrito", "wide"),
  );
}
function investigate() {
  const [place, , photo, line] = streets[hood],
    id = hood * 2 + 1;
  ls["seen" + hood] = 1;
  draw();
  screen(
    "◆ Secundária descoberta",
    [
      [photo, place, line],
      [places[hood][2], jobsMap[id][0], jobsMap[id][1]],
    ],
    "Ver missão ›",
    () => gigInfo(id),
  );
}
function stamp() {
  const primary = !!g.story;
  return (
    '<div class="stamp ' +
    (g.win ? "passed" : "") +
    '">' +
    tag(
      primary
        ? "★ Principal • 0" + (g.level + 1) + " / 06"
        : "◆ Secundária • " + zones[Math.floor(g.trip / 2)],
    ) +
    "<h2>" +
    (g.win
      ? primary && g.level === 5
        ? "✓ Campanha concluída"
        : "✓ Missão concluída"
      : "Missão incompleta") +
    "</h2><strong>" +
    (primary ? chapters[g.level][0] : jobsMap[g.trip][0]) +
    "</strong></div>"
  );
}
function storyResult() {
  const l = g.level,
    final = l === 5,
    win = g.win;
  const frames = win
    ? JSON.parse(ls["credits" + l] || "null") ||
      ending(l, g.story.path, wallet.trips)
    : [[1, "Sinal interrompido", book[l][5]]];
  const summary = () =>
    modal(
      win ? "Transmissão encerrada" : "Tente outra vez",
      stamp() +
        paid() +
        "<p>" +
        (win
          ? final
            ? frames[1][1] + " • " + frames.at(-1)[2]
            : "Liberada • " +
              chapters[l + 1][0] +
              " em " +
              zones[storyStops[l + 1]]
          : tips[l]) +
        "</p>" +
        (win
          ? final
            ? btn("city", "Continuar explorando ›", "primary")
            : btn("next", "Próximo capítulo ›", "primary")
          : btn("retry", "Tentar novamente ›", "primary")) +
        (!final || !win ? btn("city", "Explorar a cidade", "wide") : "") +
        btn("screenend", "Rever cena", "wide") +
        side(l, true) +
        btn("home", "Menu principal", "wide"),
    );
  screen(
    win
      ? final
        ? "✓ Campanha concluída"
        : "✓ Principal concluída"
      : "Missão incompleta",
    frames,
    "Resultado ›",
    summary,
  );
}

const foundTapes = () => tapes.filter((_, i) => ls["ladoB" + i]).length;
function searchTape() {
  const [img, place, a, b] = tapes[hood];
  if (ls["ladoB" + hood]) return playTape(hood);
  modal(
    place,
    '<div class="poster" style="background-image:url(img/' +
      img +
      '.webp)"></div><p>A professora Lídia deixou uma gravação aqui. Procure um objeto ligado ao céu, à fotografia ou ao pai dela.</p>' +
      [a, b].map((name, i) => btn("checktape-" + i, name, "wide")).join("") +
      '<p id="response" role="status"></p>',
  );
}
function playTape(i) {
  const [img, place, , , line] = tapes[i];
  screen(
    "Lado B  /  Fita 0" + (i + 1),
    [[img, place, line]],
    foundTapes() === 9 ? "Ouvir tudo ›" : "Ver coleção",
    collection,
  );
}
function collection() {
  const frames = tapes
    .filter((_, i) => ls["ladoB" + i])
    .map(([img, place, , , line]) => [img, place, line]);
  if (frames.length === 9)
    return screen("Lídia  /  Um domingo de céu", frames, "Voltar ao mapa", () =>
      dlg.close(),
    );
  modal(
    "Lado B • " + frames.length + " / 9",
    "<p>Encontre as nove fitas para acompanhar a história de Lídia na ordem original.</p>" +
      tapes
        .map(([, place], i) =>
          btn(
            "listen-" + i,
            (ls["ladoB" + i] ? "✓ Ouvir" : "Procurar") +
              " • " +
              zones[i] +
              " / " +
              place,
            "wide",
          ),
        )
        .join(""),
  );
}

function choice() {
  const l = g.level,
    mid = g.turn > 1,
    p = g.people[0],
    ch = book[l],
    left = g.story.path.at(-1) === 0;
  const outcomes = mid
    ? [
        p.towers.includes(p.pos) || p.towers.length >= 2
          ? "+3 créditos"
          : "Antena em " + zones[p.pos],
        "Reative a habilidade, receba 2 créditos e complete a energia",
      ]
    : [
        "Recrute " +
          staff[[0, 2, 4, 3, 1, 0][l]][0] +
          " • " +
          staff[[0, 2, 4, 3, 1, 0][l]][3],
        "+5 créditos para escolher investimentos",
      ];
  const past = g.story.path.length
    ? mid
      ? "Sua escolha • " + ch[1][left ? 0 : 1]
      : left
        ? "A rede de bairro cede a bateria • +2 de energia inicial."
        : "A central financia a operação • +2 créditos iniciais."
    : "São Paulo / 2091";

  modal(
    "0" + (l + 1) + " / " + chapters[l][0],
    tag(past) +
      btn("comic", "Rever cena", "wide") +
      '<div class="brief"><b>' +
      objectives[l] +
      "</b> " +
      tips[l] +
      '</div><div class="choices">' +
      ch[mid ? 3 : 1]
        .map((t, i) => btn("decide-" + i, "<b>" + t + "</b>" + outcomes[i]))
        .join("") +
      "</div>",
  );
  dlg.classList.add("comic");
}

dlg.addEventListener("close", () => {
  if (!dlg.open) {
    clearTimeout(clock);
    dlg.classList.remove("comic", "street", "cinema");
  }
});
function jobLabel() {
  return g.taken
    ? "Serviço concluído"
    : jobs[gig(g)] +
        " • " +
        zones[site(g)] +
        " · " +
        Math.min(g.max - g.turn + 1, g.turn % 2 ? 2 : 1) +
        " rod.";
}
function street() {
  const p = g.people[me],
    ops = streetOptions(g, me),
    locked = p.plan || g.end;
  function option(k) {
    let [name, cost, note, blocked] = ops[k];
    return btn(
      "act-" + k,
      (k >= 13 ? portraitStaff(k - 13) : "") +
        "<b>" +
        name +
        " · " +
        (cost ? cost + " ¢" : "grátis") +
        "</b>" +
        (k > 0 && k < 10 ? "" : note) +
        (k >= 13 && p.team.includes(k) ? " • Na equipe" : ""),
      action === k ? "active" : "",
      blocked || locked || cost > p.coins ? "disabled" : "",
    );
  }
  dlg.classList.add("street");
  modal(
    "Rua / " + zones[p.pos] + " · " + p.coins + " ¢",
    "<p>Escolha uma operação junto com suas duas cartas. Ela só acontece ao transmitir. Todos recebem 1 ¢ no fim da rodada.</p>" +
      '<div class="brief"><b>$ ' +
      jobLabel() +
      "</b> Leve a equipe até o serviço e domine o distrito na mesma rodada para receber " +
      gigDesc(g) +
      ". Cada oferta só paga uma vez.</div>" +
      '<h3>Deslocar • +2 de influência na chegada</h3><div class="dest">' +
      zones
        .map((z, i) =>
          i === p.pos ? "<b>Você • " + z + "</b>" : option(i + 1),
        )
        .join("") +
      "</div>" +
      "<h3>Base / Fita " +
      p.tape +
      ' de 3</h3><div class="choices">' +
      [0, 10, 11, 12].map(option).join("") +
      "</div><p>Grave no local da equipe. Uma, duas ou três gravações rendem 2, 5 ou 9 pontos ao sacar. Se tentar gravar e perder o distrito, a fita some.</p>" +
      "<h3>Recrutar • " +
      p.team.length +
      ' / 2</h3><p>O efeito já vale nesta rodada e dura até o fim da partida.</p><div class="choices">' +
      staff.map((_, j) => option(13 + j)).join("") +
      "</div>",
  );
}
function portraitStaff(k) {
  return pic(staff[k][2], "hire");
}
function markers(z) {
  if (g.people[me].pos == null) return "";
  return (
    '<div class="pins">' +
    (!g.taken && site(g) === z ? "<b>$</b>" : "") +
    g.people
      .map(
        (p, i) =>
          '<span style="color:' +
          colors[p.c] +
          '">' +
          (p.pos === z ? "●" : "") +
          (p.towers.includes(z) ? "▲" : "") +
          "</span>",
      )
      .join("") +
    "</div>"
  );
}
function streetBar(p) {
  if (p.pos == null) return "";
  return (
    '<section class="streetBar">' +
    btn(
      "street",
      "Rua • " + p.coins + " ¢ &nbsp; / &nbsp; " + opName(g, me, action) + " ›",
    ) +
    "<span>● " +
    zones[p.pos] +
    " &nbsp; ▲ " +
    p.towers.length +
    " &nbsp; Fita " +
    p.tape +
    "/3</span>" +
    btn("street", "$ " + jobLabel()) +
    btn(
      "preview",
      "Previsão ›",
      "",
      moves.length === 2 && !g.end ? "" : "disabled",
    ) +
    "</section>" +
    (g.trip != null
      ? '<div class="task">' +
        "◆ Secundária • " +
        tripLabel() +
        " " +
        btn("city", "Mapa") +
        "</div>"
      : g.story
        ? '<div class="task">' +
          btn("city", "Mapa") +
          "★ Principal • " +
          objective(g) +
          " " +
          btn("tip", "Dica") +
          btn("side", "Extras do capítulo") +
          "</div>"
        : "")
  );
}
const playerName = (i) => (i === -1 ? "Livre" : esc(g.people[i].name));
function preview() {
  if (moves.length !== 2) return;
  const { rows, s, e } = projection(g, me, { moves, boost, op: action });
  modal(
    "Previsão • +" + s.gain + " pontos",
    "<p>Simulação só das suas ações. As ordens rivais, proteções e disputas podem mudar o resultado.</p>" +
      tag(opName(g, me, action)) +
      "<p>" +
      s.owned +
      " distritos · rotas +" +
      s.route +
      " · destaque +" +
      s.spotlight +
      " · extras +" +
      s.extra +
      " · rua +" +
      s.street +
      " · contrato +" +
      s.contract +
      "</p>" +
      rows
        .map((r, z) =>
          r.some((v, i) => v !== g.grid[z][i]) || e.safe[z]
            ? '<div class="row"><b>' +
              zones[z] +
              "</b> Seu sinal " +
              g.grid[z][me] +
              " → " +
              r[me] +
              (e.safe[z] ? " • protegido" : "") +
              "<br>Controle previsto • " +
              playerName(owner(r)) +
              "</div>"
            : "",
        )
        .join("") +
      btn("close", "Voltar ao plano", "primary"),
  );
}
function audit(l) {
  if (!l.before) return "";
  const changes = l.controls
    .map((j, z) => {
      const old = owner(l.before[z]);
      let lines = l.before[z]
        .map((n, i) => {
          const [plus, safe, , , sac] = l.signals[i],
            after = l.after[z][i];
          let factors = [];
          if (plus[z]) factors.push("+" + plus[z] + " da equipe");
          if (sac >= 0 && near(sac).includes(z)) factors.push("−1 Supernova");
          l.signals.forEach((q, k) => {
            const hit = q[2][z] + (q[3] === z ? Math.ceil(n / 2) : 0);
            if (i !== k && hit)
              factors.push(
                (safe[z] ? "bloqueou " : "−") + hit + " de " + playerName(k),
              );
          });
          return factors.length
            ? '<p><b style="color:' +
                colors[g.people[i].c] +
                '">' +
                playerName(i) +
                " • " +
                n +
                " → " +
                after +
                "</b><br>" +
                factors.join(" · ") +
                "</p>"
            : "";
        })
        .join("");
      return lines
        ? "<details><summary>" +
            zones[z] +
            " · " +
            (old === j
              ? "manteve " + playerName(j)
              : playerName(old) + " → " + playerName(j)) +
            " (" +
            l.after[z].join(" / ") +
            ")</summary>" +
            lines +
            "</details>"
        : "";
    })
    .join("");
  return (
    '<div class="audit">' +
    tag("Controle na pontuação • toque para ver o cálculo") +
    changes +
    (l.turn < g.max &&
    !(g.end && g.turn === l.turn) &&
    (g.mode === 3 || g.level === 4)
      ? "<p>" + zones[l.hot] + " perdeu o sinal após pontuar.</p>"
      : "") +
    (l.turn < g.max && !(g.end && g.turn === l.turn) && l.event === 4
      ? "<p>Temporal • −1 de cada sinal depois de pontuar.</p>"
      : "") +
    "</div>"
  );
}

function reset() {
  action = 0;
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
    raidMode = !!r.abyss;
    page = g ? (g.abyss ? "raid" : "board") : "lobby";
    if (g?.abyss) {
      if (!past || past.id !== g.id || past.turn !== g.turn) {
        raidIds = [];
        vote = false;
        dlg.close();
        sound.sound(g.win ? "win" : "hit");
      }
      let locked = g.people[me].plan;
      if (locked) {
        raidIds = locked.ids || [];
        vote = !!locked.elite;
      }
      draw();
      clearInterval(timer);
      timer = setInterval(() => {
        if (!document.hidden) net("state");
      }, 1800);
      return;
    }
    if (!past || !g || g.turn !== past.turn || g.end || past.end) {
      reset();
      dlg.close();
    }
    if (!past || !g || past.end) lastRound = null;
    if (g?.people[me].plan) {
      moves = g.people[me].plan.moves.slice();
      boost = g.people[me].plan.boost;
      action = g.people[me].plan.op ?? 0;
    }
    draw();
    if (g?.end) paid();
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
  ({
    home,
    arena,
    story,
    online,
    lobby,
    board,
    shop,
    raidSetup,
    raid: diveBoard,
  })[page]();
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
      (hot ? "<b>★ +" + hotValue(g) + "</b>" : "0" + (z + 1)) +
      (g.people[me].contract?.includes(z) ? '<i class="flag">◆</i>' : "") +
      "<span>" +
      moves.map((m, i) => (m[1] === z ? " ①②"[i + 1] : "")).join("") +
      "</span></div>" +
      markers(z) +
      "<strong>" +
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
        : g.level === -2
          ? "Sandbox / " + modes[g.mode]
          : g.lesson
            ? "Treino"
            : g.trip != null
              ? jobsMap[g.trip][0]
              : "0" + (g.level + 1) + " / " + chapters[g.level]?.[0],
    ) +
    "<b>RODADA " +
    g.turn +
    " / " +
    g.max +
    "</b>" +
    btn("log", "Histórico ›") +
    btn("intel", "Rede ›") +
    "</div>" +
    btn(
      "intel",
      "<b>" +
        events[eventOf(g)][0] +
        "</b> • " +
        events[eventOf(g)][1] +
        " <span> / " +
        (p.mods || []).map((i) => mods[i][0]).join(" + ") +
        "</span>" +
        (p.contract
          ? "<strong>◆ Contrato final +5 • " + contract(p) + "</strong>"
          : ""),
      "event",
    ) +
    streetBar(p) +
    '<div class="table"><aside><h3>Placar</h3><div class="ranking">' +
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
    tag(
      g.story ? "★ PRINCIPAL" : g.trip != null ? "◆ SECUNDÁRIA" : "OBJETIVO",
    ) +
    "<p>" +
    (g.trip != null
      ? tripLabel()
      : g.level === -2
        ? modeInfo[g.mode]
        : room
          ? "Some mais pontos até o fim da rodada 8."
          : g.story
            ? tips[g.level]
            : g.lesson
              ? "Complete as instruções em amarelo."
              : chapters[g.level]?.[2]) +
    "</p>" +
    tag("DESTAQUE") +
    "<p>" +
    zones[v] +
    " vale +" +
    hotValue(g) +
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
    (g.story?.pending
      ? btn("comic", "Continuar história", "primary")
      : g.offer
        ? btn("upgrade", "Escolher módulo", "primary")
        : g.end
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
            "</i>" +
            tag(families[cards[k][2]]) +
            "<b>" +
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
    (l.details[me].action
      ? '<div class="brief"><b>Você ganhou ' +
        l.details[me].gain +
        " pontos.</b> " +
        l.details[me].owned +
        " por território, " +
        l.details[me].route +
        " por rotas, " +
        l.details[me].spotlight +
        " por destaque, " +
        l.details[me].street +
        " na rua, " +
        l.details[me].extra +
        " extras e " +
        l.details[me].contract +
        " de contrato.</div>"
      : "") +
    audit(l) +
    l.details
      .map(
        (d, i) =>
          '<div class="row">' +
          portrait(g.people[i].c) +
          "<div><b>" +
          esc(g.people[i].name) +
          (d.boost ? " ◇" : "") +
          "</b><br>" +
          (d.action
            ? "<b>" +
              d.action +
              "</b> · +" +
              d.earned +
              " ¢ / −" +
              d.price +
              " ¢" +
              (d.job ? " · serviço +" + d.service : "") +
              (d.cash ? " · fita +" + d.cash : "") +
              (d.radio ? " · locutor +1" : "") +
              "<br>"
            : "") +
          d.moves.map(([k, z]) => cards[k][0] + " → " + zones[z]).join("<br>") +
          "<br>" +
          tag(
            d.owned +
              " distritos • " +
              d.bonus +
              " linhas" +
              (d.route !== undefined
                ? " (+" +
                  d.route +
                  ") • destaque +" +
                  d.spotlight +
                  " • extras +" +
                  d.extra +
                  (d.contract ? " • contrato +5" : "")
                : ""),
          ) +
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
        node.style.top = 3 + 19 * j + "%";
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
  if (g.end && (g.story || g.trip != null)) {
    sound.sound(g.win ? "win" : "bad");
    return modal(
      "Fim da rodada",
      stamp() +
        btn(
          "end",
          g.story ? "Assistir desfecho ›" : "Ver recompensas ›",
          "primary",
        ) +
        "<details><summary>Detalhes da rodada</summary>" +
        report(g.logs[0]) +
        "</details>",
    );
  }
  modal(
    "Sinais revelados",
    report(g.logs[0]) +
      btn(
        g.story?.pending
          ? "comic"
          : g.offer
            ? "upgrade"
            : g.end
              ? "end"
              : "close",
        g.story?.pending
          ? "Continuar história ›"
          : g.offer
            ? "Escolher módulo ›"
            : g.end
              ? "Ver resultado"
              : "Próxima rodada ›",
        "primary",
      ),
  );
}
function end() {
  if (g.story) return storyResult();
  if (g.trip != null) {
    const id = g.trip;
    if (g.win) sound.sound("win");
    return modal(
      g.win ? "Serviço concluído" : "Serviço incompleto",
      stamp() +
        paid() +
        "<p>" +
        (g.win ? jobsMap[id][3] : tripLabel()) +
        "</p>" +
        (g.win && done(id ^ 1)
          ? "<p>✓ Bairro concluído • " + zones[Math.floor(id / 2)] + "</p>"
          : g.win
            ? btn("pairedjob", "Explorar a outra missão ›", "wide")
            : "") +
        btn("city", "Voltar ao mapa", "primary") +
        btn("trip-" + id, "Rejogar", "wide"),
    );
  }
  const won = room ? g.end.includes(me) : g.win;
  if (won) sound.sound("win");
  modal(
    won ? (g.end.length > 1 ? "Vitória dividida" : "Vitória") : "Sinal perdido",
    paid() +
      "<p>Liderança • " +
      g.end.map((i) => esc(g.people[i].name)).join(" + ") +
      "</p>" +
      (g.people[me].contract
        ? "<h3>Contratos finais</h3>" +
          g.people
            .map(
              (p, i) =>
                "<p>" +
                esc(p.name) +
                " • " +
                contract(p) +
                " <b>+" +
                g.logs[0].details[i].contract +
                "</b></p>",
            )
            .join("")
        : "") +
      (!g.story && g.level >= 0
        ? "<p>" + chapters[g.level]?.[2] + "</p>"
        : "") +
      (won && !room && !g.story && g.level === 5
        ? "<p>Ao amanhecer, milhões de nomes voltam à rede. Nos telhados, os rádios tocam a mesma música. Pela primeira vez, a cidade se lembra.</p>"
        : "") +
      (g.level === -2
        ? btn("fresh", "Revanche", "primary") +
          btn("arena", "Configurar sandbox", "wide")
        : room
          ? me
            ? "Aguardando revanche do anfitrião…"
            : btn("again", "Revanche", "primary")
          : btn(
              won && g.level < 5 ? "next" : "retry",
              won && g.level < 5 ? "Próxima missão" : "Rejogar missão",
              "primary",
            )) +
      (g.story ? btn("city", "Explorar a cidade", "wide") : "") +
      btn("home", "Menu principal", "wide"),
  );
}
function save() {
  if (g.end) paid();
  if (g.trip != null) {
    if (g.end) ls.removeItem("pTrip" + g.trip);
    else ls["pTrip" + g.trip] = JSON.stringify(g);
    return;
  }
  if (g.level === -2) {
    if (g.end) ls.removeItem("pFree");
    else ls.pFree = JSON.stringify(g);
    return;
  }
  if (g.win) {
    if (g.story) {
      ls["route" + g.level] = JSON.stringify(g.story.path);
      ls["credits" + g.level] = JSON.stringify(
        ending(g.level, g.story.path, wallet.trips),
      );
    }
    ls["pass" + g.level] = 1;
    ls.pUnlock = Math.max(+(ls.pUnlock || 0), Math.min(5, g.level + 1));
  }
  if (g.end) ls.removeItem("pSave");
  else ls.pSave = JSON.stringify(g);
}
function solo() {
  reset();
  g = start([{ name: crews[hero][0], c: hero, build: selected() }], level);
  me = 0;
  page = "board";
  g.story = {
    path: JSON.parse(ls["route" + (level - 1)] || "[]"),
    pending: true,
  };
  if (g.story.path.length) {
    if (g.story.path.at(-1) === 0) g.people[0].power = 7;
    else g.people[0].coins += 2;
  }
  if (level < 5) g.people.forEach((p) => (p.contract = null));
  if (level === 2) g.mode = 1;
  if (level === 3) g.people[0].tape = 1;
  prepare(wallet, g);
  save();
  draw();
  comic();
}
function send() {
  if (g.lesson) return finishTeach();
  if (g.story?.pending) return comic();
  if (g.offer) return improve();
  if (moves.length !== 2 || power() < 0) return;
  const a = { moves, boost, turn: g.turn, street: action };
  if (room) return net("plan", a);
  validate(g, 0, a);
  for (let i = 1; i < g.people.length; i++) ai(g, i);
  resolve(g);
  if (g.story && g.turn === 4 && !g.end) g.story.pending = true;
  save();
  reset();
  draw();
  reveal();
}

function help() {
  modal(
    "Como jogar",
    "<h3>Comece aqui</h3><p>1. Confira o objetivo e o evento. 2. Escolha uma operação em Rua ou mantenha Fazer caixa. 3. Toque em uma carta, depois no distrito. Repita com outra carta. 4. Veja a Previsão e transmita.</p><p>● Equipe · ▲ Antena · $ Serviço · ★ Destaque · ◆ Contrato pessoal. Cada cor corresponde ao placar. Mover a equipe acrescenta 2 ao destino. O maior sinal controla o local, até o limite de 12. Empate deixa o distrito livre.</p><p>As quatro primeiras missões terminam a partir da rodada 4 se o objetivo já tiver sido atingido. Na campanha, as cinco primeiras missões têm objetivos próprios, mesmo se um rival fizer mais pontos. No capítulo final, no versus e no sandbox, vença no placar. Abra o histórico e toque em um distrito para conferir as contas.</p><h3>01 / Planeje em segredo</h3><p>Escolha duas cartas diferentes, uma por vez. Toque na carta e depois na foto do distrito. Pode usar as duas no mesmo lugar. Toque na ordem para desfazer. Transmita quando estiver pronto.</p><h3>02 / Dispute o sinal</h3><p>Cada número é a influência de alguém, na ordem e cor do placar. O maior número controla o distrito. Empate deixa o lugar neutro. A influência permanece, até 12 por pessoa. Vizinhos só contam na horizontal e vertical.</p><h3>03 / Pontue toda rodada</h3><p>Cada distrito controlado rende 1 ponto. O destaque rende mais 2. Cada linha ou coluna completa soma mais 3, salvo regra da missão. Quem somar mais pontos vence. Empates dividem a vitória.</p><h3>04 / Use seu agente</h3><p>A habilidade especial é opcional e só vale uma vez na partida. As cartas consideram o mapa no início da rodada. Ganhos e perdas se somam antes dos limites. Firewall bloqueia as perdas causadas por rivais naquele alvo. Eventos e módulos alteram essas regras. Os dois losangos amarelos do contrato indicam os distritos que você deve dominar no fim para ganhar 5 pontos. Toque em Rede para consultar os efeitos. Na campanha e no sandbox você escolhe um módulo depois das rodadas 2, 5 e 9 se houver uma próxima rodada. No versus vale só o módulo inicial.</p><p>Receba 5 de energia por rodada e guarde sobras até o limite de 7 no total. Cartas usadas dão espaço a duas novas. Na campanha, o jogo salva neste navegador a cada rodada.</p>" +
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
    '<p>Escolha imagens que você pode usar. Elas ficam neste dispositivo. Para as cartas, selecione até 36 arquivos na ordem do baralho.</p><label>Capa<input type="file" accept="image/*" id="banner"></label><label>Cartas<input type="file" accept="image/*" multiple id="custom"></label>' +
      btn("restore", "Restaurar fotos originais", "wide"),
  );
}
function apply() {
  if (ls.pBanner)
    document.body.style.setProperty("--wall", "url(" + ls.pBanner + ")");
  document.querySelectorAll(".hand button[data-do^=card]").forEach((b) => {
    let k = b.dataset.do.split("-")[1];
    if (ls["pc" + k]) b.querySelector("img").src = ls["pc" + k];
  });
}
document.onchange = async (e) => {
  if (!["banner", "custom"].includes(e.target.id)) return onConfig(e);
  try {
    let i = 0;
    for (const f of [...e.target.files].slice(0, 36)) {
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
  if (!b || b.disabled || animating || spinning) return;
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
  if (g?.lesson && lesson < guide.length && op !== "home") {
    if (b.dataset.do !== guide[lesson][0]) {
      highlight();
      return;
    }
    lesson++;
    queueMicrotask(highlight);
  }
  switch (op) {
    case "divehelp":
      return modal(
        "Abismo",
        "<p>Cada jogador começa com nove cartas, incluindo a assinatura do agente. Use até três de energia por turno. Cartas de custo zero não consomem energia.</p><p>O impacto de todos se soma contra o inimigo. O escudo de todos protege uma única barra de vida. Se o grupo sobreviver aos cinco encontros, a vitória é coletiva.</p><p>A cada vitória parcial, vote na próxima rota e escolha uma recompensa. Só o baralho da expedição é reiniciado quando ela acaba.</p>",
      );
    case "tutorial":
      return teach();
    case "shop":
      dlg.close();
      if (g?.lesson) {
        reset();
        g = null;
      }
      page = "shop";
      shopTab = 0;
      wallet = readProfile();
      break;
    case "tab":
      shopTab = n;
      break;
    case "spin":
      return spin();
    case "buy":
      return modal(
        stock[n].name,
        "<p>" +
          stock[n].text +
          "</p>" +
          btn(
            "purchase-" + n,
            "Comprar por " + stock[n].cost + " pontos",
            "primary",
          ),
      );
    case "purchase":
      wallet = readProfile();
      try {
        unlock(wallet, n);
        persist();
        shop();
        itemResult(n);
        sound.sound("win");
      } catch (e) {
        dlg.close();
        toast(e.message);
      }
      return;
    case "equip": {
      wallet = readProfile();
      const key = n >= 17 ? "gadget" : "theme",
        index = n >= 17 ? n - 17 : n - 14;
      wallet[key] = wallet[key] === index ? -1 : index;
      persist();
      palette();
      break;
    }
    case "trade":
      if (wallet.stars && wallet.levels.reduce((a, b) => a + b, 0) === 10) {
        wallet.stars--;
        wallet.balance += 30;
        persist();
        draw();
        perks();
      }
      return;
    case "base":
      return perks();
    case "perk":
      if (wallet.stars > 0 && wallet.levels[n] < (n < 2 ? 3 : 2)) {
        wallet.stars--;
        wallet.levels[n]++;
        persist();
        draw();
        perks();
      }
      return;
    case "side":
      return modal(
        "Desafios opcionais",
        side(g.level, true) +
          "<p>Conclua a partida para receber recompensas, mesmo se perder a missão principal.</p>",
      );
    case "abyss":
      raidMode = true;
      page = "raidSetup";
      break;

    case "partner":
      raidMode = true;
      page = "online";
      break;
    case "dive":
      if (ls.pDive && !g?.end)
        return modal(
          "Nova expedição?",
          "<p>A expedição solo atual será substituída.</p>" +
            btn("diveyes", "Recomeçar", "primary"),
        );
    case "diveyes":
      dlg.close();
      return launchDive();
    case "diveback":
      g = JSON.parse(ls.pDive);
      me = 0;
      raidIds = [];
      page = "raid";
      vote = false;
      break;
    case "pack": {
      const p = g.people[me];
      return modal(
        "Expedição",
        "<p>Escolha cartas até o limite de energia. Impacto reduz a vida do inimigo, escudos protegem o grupo e a cura acontece antes do ataque. Se derrotar o inimigo ele não revida. Entre encontros, vote na rota e escolha uma recompensa. A derrota encerra o baralho desta expedição.</p><h3>Relíquias</h3><p>" +
          (p.perks.map((k) => R.relics[k].join(" • ")).join("<br>") ||
            "Nenhuma ainda") +
          "</p><h3>Baralho • " +
          p.pack.length +
          "</h3><p>" +
          p.pack.map((k) => R.spells[k][0]).join(" · ") +
          "</p>",
      );
    }
    case "spell":
      if (raidIds.includes(n)) raidIds.splice(raidIds.indexOf(n), 1);
      else raidIds.push(n);
      break;
    case "cast":
      return doDive({ ids: raidIds });
    case "elite":
      vote = true;
      break;
    case "safe":
      vote = false;
      break;
    case "loot":
      return doDive({ pick: n, elite: vote });

    case "act":
      if (g.people[me].plan || g.end) return;
      action = n;
      dlg.close();
      break;
    case "tip":
      return modal(
        "Objetivo",
        "<p>" + objective(g) + "</p><p>" + tips[g.level] + "</p>",
      );
    case "street":
      return street();
    case "preview":
      return preview();
    case "searchtape":
      return searchTape();
    case "collection":
      return collection();
    case "listen":
      if (ls["ladoB" + n]) return playTape(n);
      dlg.close();
      ls.pBairro = hood = n;
      locationView = "map";
      jump();
      return searchTape();
    case "checktape":
      if (n !== [0, 1, 1, 0, 1, 0, 1, 0, 1][hood]) {
        b.disabled = true;
        $("#response").textContent = "Só estática. Tente o outro objeto.";
        return;
      }
      ls["ladoB" + hood] = 1;
      draw();
      return playTape(hood);
    case "pairedjob": {
      const id = g.trip ^ 1;
      cityBack(Math.floor(id / 2));
      if (id % 2 && !ls["seen" + hood]) return discover();
      return gigInfo(id);
    }
    case "screenend":
      return storyResult();
    case "archive":
      return replay(n);
    case "forward":
      return frameAt(reel.i + 1);
    case "prevframe":
      return frameAt(reel.i - 1);
    case "skipscene":
      clearTimeout(clock);
      return reel.finish();
    case "autoplay":
      reel.auto = !reel.auto;
      return frameAt(reel.i);
    case "investigate":
      return investigate();
    case "comic":
      return comic();
    case "decide":
      if (!g.story?.pending) return;
      decision(g, n);
      dlg.close();
      save();
      reset();
      draw();
      return;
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
      if ((page === "board" || page === "raid") && room && !g.end)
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
    case "garage":
      if ($("#name")) {
        ls.pName = $("#name").value;
        code = $("#code").value;
      }
      draft = selected();
      filter = -1;
      dlg.scrollTop = 0;
      return garage();
    case "slot":
      slot = n;
      draft = selected();
      return garage();
    case "preset":
      draft = kit({ pool: presets[n][1], mod: presets[n][2] });
      filter = -1;
      return garage();
    case "filter":
      filter = n - 1;
      return garage();
    case "pick":
      if (draft.pool.includes(n)) draft.pool.splice(draft.pool.indexOf(n), 1);
      else if (draft.pool.length < 12) draft.pool.push(n);
      else {
        dlg.querySelector(".bar b").textContent =
          "Remova uma carta antes de incluir outra.";
        return;
      }
      return garage();
    case "store":
      ls["pBuild" + slot] = JSON.stringify(kit(draft));
      ls.pSlot = slot;
      dlg.close();
      toast("Baralho " + (slot + 1) + " equipado");
      break;
    case "arena":
      dlg.close();
      page = "arena";
      break;
    case "practice":
      if (ls.pFree)
        return modal(
          "Substituir sandbox?",
          "<p>Seu progresso na campanha fica preservado.</p>" +
            btn("fresh", "Nova disputa", "primary"),
        );
    case "fresh":
      dlg.close();
      return free();
    case "continue":
      reset();
      me = 0;
      g = JSON.parse(ls.pFree);
      hero = g.people[0].c;
      page = "board";
      draw();
      if (g.offer) improve();
      return;
    case "intel":
      return intel();
    case "upgrade":
      return improve();
    case "learn":
      upgrade(g, n);
      dlg.close();
      save();
      sound.sound("ready");
      break;
    case "story":
      return cityBack(hood);
    case "city":
      return cityBack(
        g.trip != null ? Math.floor(g.trip / 2) : storyStops[g.level],
      );
    case "backmap":
      locationView = "map";
      return jump();
    case "chapter":
      dlg.close();
      level = n;
      ls.pBairro = hood = storyStops[n];
      locationView = "main";
      return jump();
    case "hood":
      ls.pBairro = hood = n;
      locationView = "map";
      return jump();
    case "journal":
      return journal();
    case "visit":
      dlg.close();
      ls.pBairro = hood = Math.floor(n / 2);
      locationView = "map";
      jump();
      if (n % 2 && !ls["seen" + hood]) return discover();
      return gigInfo(n);
    case "explore":
      return discover();
    case "gig":
      return gigInfo(n);
    case "trip":
      return launchTrip(n);
    case "online":
      raidMode = false;
      page = "online";
      break;
    case "load":
      reset();
      g = JSON.parse(ls.pSave);
      level = g.level;
      if (g.story?.pending) comic();
      else if (g.offer) improve();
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
      cityBack(storyStops[level]);
      locationView = "main";
      return jump();
    case "create":
    case "join":
      ls.pName = $("#name").value.trim();
      code = $("#code").value.trim().toUpperCase();
      return net(op === "join" && ls["k" + code] ? "state" : op, {
        name: ls.pName,
        c: hero,
        abyss: raidMode,
        build: selected(),
      });
    case "start":
    case "again":
    case "cancel":
    case "remove":
      return net(op, { turn: g?.turn, id: n });
    case "copy": {
      const url =
        location.origin +
        location.pathname +
        "?sala=" +
        code +
        (room.abyss ? "&abismo=1" : "");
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
            .join("") +
            (g.people[me].pos == null
              ? ""
              : "<p>" +
                g.people
                  .filter((p) => p.pos === n)
                  .map((p) => "● " + esc(p.name))
                  .concat(
                    g.people
                      .filter((p) => p.towers.includes(n))
                      .map((p) => "▲ " + esc(p.name)),
                  )
                  .join(" · ") +
                "</p>" +
                btn("street", "Abrir operações de rua", "wide")) +
            "<p>Selecione uma carta antes de marcar o alvo.</p>",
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
palette();
if (location.search.includes("sala=")) page = "online";
draw();
apply();
