import { historyGames, schedule, companies } from "./chronicle.js";
import * as S from "./strategy.js";
import * as R from "./rules.js";
import { show, avatar, bind, camera, tool, colors } from "./office.js";
const main = document.querySelector("main"),
  modal = document.querySelector("dialog"),
  toast = document.querySelector("output");
const esc = (v) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
const num = (n) => Math.round(n).toLocaleString("pt-BR");
const cash = (n) => "US$ " + num(n);
const btn = (op, title, id = "", cls = "") =>
  `<button type="button" data-op="${op}" data-id="${id}" class="${cls}">${title}</button>`;
const primary = (op, title, id) => btn(op, title, id, "primary");
const card = (content) => '<div class="card stack">' + content + "</div>";
const row = (content) => '<div class="row">' + content + "</div>";
const stack = (content) => '<div class="stack">' + content + "</div>";
const panel = (title, content) =>
  '<section class="panel stack"><h2>' +
  title +
  "</h2>" +
  content +
  "</section>";
const label = (title, content) => "<label>" + title + content + "</label>";
const field = (title, key, value = "", extra = 'maxlength="32"') =>
  label(title, `<input required name="${key}" value="${esc(value)}" ${extra}>`);
const number = (title, key, value, min, max) =>
  field(title, key, value, `type="number" min="${min}" max="${max}"`);
const select = (title, key, list, value = 0) =>
  label(
    title,
    `<select name="${key}">${list.map((x, i) => `<option value="${i}" ${i === value ? "selected" : ""}>${esc(x)}</option>`).join("")}</select>`,
  );

let room,
  session,
  w,
  p,
  busy = false,
  speed = 0,
  timer,
  current = "team",
  mode;
let saves = JSON.parse(localStorage.horizonteSaves || "[]");
const invite = new URLSearchParams(location.search).get("sala") || "";
function tell(msg) {
  if (modal.open) {
    modal.querySelector(".error").textContent = msg;
    return;
  }
  toast.textContent = msg;
  toast.hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => (toast.hidden = true), 4000);
}

async function request(action, data = {}, target = session) {
  if (busy) return;
  busy = true;
  try {
    const code = target?.code;
    const res = await fetch(
      action === "create" ? "/api/create" : "/api/room/" + code + "/" + action,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          secret: target?.secret,
          games: true,
          campus: true,
          requestId: crypto.randomUUID(),
        }),
      },
    );
    const next = await res.json();
    if (!res.ok) throw Error(next.error);
    if (
      action === "state" &&
      session &&
      (!room || session.code !== target.code)
    )
      return;
    if (
      action === "state" &&
      room?.revision === next.revision &&
      room?.id === next.id
    )
      return;
    if (action !== "state" || !room) modal.close();
    if (action === "leave") {
      saves = saves.filter((a) => a.code !== code);
      localStorage.horizonteSaves = JSON.stringify(saves);
      menu();
      return;
    }
    room = next;
    w = next.sim;
    p = w?.me;
    session = {
      code: next.code || code,
      secret: next.secret,
      name: next.players.find((a) => a.id === next.id).name,
    };
    saves = [session, ...saves.filter((a) => a.code !== session.code)];
    localStorage.horizonteSaves = JSON.stringify(saves);
    render();
    if (
      action === "play" &&
      [
        "hire",
        "fire",
        "train",
        "pace",
        "study",
        "license",
        "print",
        "patch",
        "analyze",
        "pass",
        "console",
        "price",
        "loan",
        "expand",
      ].includes(data.op)
    )
      openPage(current);
    if (["choice", "switchTeam", "qa", "ad"].includes(data.op))
      openPage("create");
    if (data.op === "claim") openPage("career");
    if (data.op === "challenge") dialog("Disputa marcada", timeline());
    if (["sale", "localize", "port", "dlc"].includes(data.op)) dossier(data.id);
    if (data.op === "step" && p.project?.decision !== undefined && speed) {
      speed = 0;
      openPage("create");
    }
    if (data.op === "ship") {
      speed = 0;
      openPage("catalog");
    }
    if (data.op === "build" || data.op === "assign") selectTool(null);
    if (data.op === "step" && p.project?.done) {
      speed = 0;
      render();
    }
  } catch (err) {
    speed = 0;
    tell(err.message);
  } finally {
    busy = false;
  }
}
const play = (op, data = {}) => request("play", { op, week: w.week, ...data });

const paths = {
  career:
    "M7 3h10v6a5 5 0 0 1-10 0zM7 5H3v3q0 4 5 4m9-7h4v3q0 4-5 4m-4 2v6m-5 1h10",
  build: "M3 21h18M5 21V9l7-6 7 6v12M9 21v-7h6v7",
  furniture: "M5 12V4h14v8M3 12h18v5H3zM5 17v4m14-4v4",
  team: "M9 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M2 21v-3q7-8 14 0v3M16 5q6 3 0 7m2 3q4 1 4 6",
  create:
    "M7 6h10q3 0 4 6l1 6q-1 4-7-2H9q-6 6-7 2l1-6q1-6 4-6M6 11h4M8 9v4m7-2h.1m2.9-2h.1",
  lab: "M9 3h6m-5 0v7L4 20q-1 1 1 1h14q2 0 1-1l-6-10V3m-6 12h8",
  market: "M3 21h18M5 17v-4m6 4V9m6 8V5M4 9l6-5 3 1 6-3",
  finance: "M3 5h18v14H3zM3 9h18m-5 5h2",
  catalog: "M4 3h16v18H4zM8 3v18m4-13h4m-4 4h4",
  industry: "M3 21V8l6 4V7l6 5V3h5l1 18H3m4-5h1m4 0h1m4 0h1",
  play: "M6 3v18l14-9z",
  plus: "M12 4v16M4 12h16",
  help: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20M9 9q0-5 5-3 4 3-2 6v2m0 3v.3",
};
function icon(key) {
  return (
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    paths[key] +
    '"/></svg>'
  );
}
const pages = {
  build: "Construir",
  furniture: "Mobiliar",
  team: "Equipe",
  create: "Projetos",
  lab: "Pesquisa",
  catalog: "Jogos",
  market: "Mercado",
  industry: "Indústria",
  finance: "Finanças",
  career: "Carreira",
};
const grid = (html) => '<div class="grid">' + html + "</div>";
const badge = (t) => '<span class="badge">' + t + "</span>";
const check = (key, id, name, on = false) =>
  `<label class="check"><input type="checkbox" name="${key}" value="${id}" ${on ? "checked" : ""}>${name}</label>`;
const photo = (i) =>
  `<img src="/images/portrait-${R.faces[i]}.jpg" alt="${R.names[i]}">`;
function dialog(title, body, op = "", submit = "Confirmar") {
  speed = 0;
  modal.innerHTML = stack(
    '<div class="between heading"><h2>' +
      title +
      "</h2>" +
      btn("close", "Fechar ×") +
      '</div><form data-op="' +
      op +
      '">' +
      body +
      '<div class="error" role="alert"></div>' +
      (op ? '<button class="primary">' + submit + "</button>" : "") +
      "</form>",
  );
  modal.showModal();
  modal.scrollTop = 0;
  modal
    .querySelectorAll("canvas.face")
    .forEach((el) =>
      avatar(
        el.getContext("2d"),
        w.players[+el.dataset.player].founder,
        28,
        53,
      ),
    );
}
modal.onclose = () => {
  if (p) render();
};
let startYear = 1995;
function chooseYear() {
  const y = main.querySelector("#startYear");
  startYear = Number(y.value);
  const games = historyGames.filter((g) => g.year === startYear);
  document.querySelector("#era").innerHTML =
    '<div class="between"><div><small>Escolha sua época</small><h2>' +
    startYear +
    '</h2></div><div class="covers">' +
    games.slice(0, 3).map(cover).join("") +
    "</div><p>" +
    games
      .slice(0, 3)
      .map((g) => esc(g.title))
      .join(" · ") +
    "</p>";
}
function menu() {
  session = room = w = p = null;
  speed = 0;
  mode = null;
  document.querySelector("#map").classList.remove("build");
  tool(null);
  camera(0);
  show();
  main.innerHTML =
    '<div class="start"><section class="intro"><div class="brand"></div><small>Edição histórica · 1985 a 2026</small><h1>Estúdio<br><span>Horizonte</span></h1>' +
    primary("solo", icon("plus") + " Nova carreira") +
    (saves.length ? btn("resume", icon("play") + " Continuar") : "") +
    btn("online", icon("team") + " Jogar online") +
    btn("archive", icon("catalog") + " Arquivo histórico") +
    btn("help", icon("help") + " Como jogar") +
    row(
      '<a href="/empire">Pixel Empire</a> · <a href="/cinema">Cinema Tycoon</a>',
    ) +
    '</section></div><section class="menuSeason stack"><div class="stack" id="era"></div><input aria-label="Ano de início" id="startYear" type="range" min="1985" max="2026" value="' +
    startYear +
    '"><div class="between"><small>1985</small>' +
    btn("solo", "Começar neste ano", "", "orange") +
    "<small>2026</small></div></section>";
  main.querySelector("#startYear").oninput = chooseYear;
  chooseYear();
}
const symbols = ["★", "◆", "✿", "▲", "◉", "☀"];
function setup(op) {
  const join = op === "join";
  dialog(
    "Crie seu personagem",
    `<section class="founder"><div class="preview"><canvas id="portrait" width="148" height="194"></canvas><b id="seal"></b></div>${grid(field("Seu nome", "person", "", 'maxlength="24"') + field("Nome da empresa", "name") + select("Penteado", "style", ["Curto", "Longo", "Coque", "Raspado", "Boné"]) + select("Cabelo", "hair", ["Preto", "Castanho", "Loiro", "Grisalho", "Violeta"]) + select("Pele", "skin", ["Marfim", "Mel", "Dourada", "Canela", "Cacau", "Ébano"], 1) + select("Camiseta", "shirt", ["Petróleo", "Coral", "Índigo", "Mostarda", "Floresta", "Rosa"]))}</section>` +
      grid(
        select("Profissão", "job", R.jobs) +
          select("Talento", "trait", R.traits) +
          select("Símbolo", "emblem", symbols) +
          select("Cor da marca", "color", [
            "Petróleo",
            "Coral",
            "Índigo",
            "Mostarda",
            "Floresta",
            "Rosa",
          ]),
      ) +
      (join
        ? field(
            "Código de convite",
            "code",
            invite,
            'minlength="12" maxlength="12"',
          )
        : grid(
            select("Ano inicial", "year", R.years, startYear - 1985) +
              select("Dificuldade", "difficulty", [
                "Normal • 165 mil",
                "Tranquila • 350 mil",
                "Desafio • 85 mil",
              ]),
          )) +
      select(
        "Estratégia do estúdio",
        "identity",
        S.identities.map((a) => a[0]),
      ) +
      '<div id="pathInfo" class="muted"></div>' +
      (join ? "" : '<div class="season-preview" id="season"></div>') +
      select("Primeira sede", "empty", [
        "Escritório mobiliado • custo descontado do caixa",
        "Terreno vazio • construir do zero",
      ]) +
      "<p>Você começa com nível 7 na profissão escolhida. Trabalhar na sua área rende mais.</p>",
    op,
    join ? "Entrar" : op === "solo" ? "Fundar empresa" : "Abrir sala",
  );
  const form = modal.querySelector("form");
  form.oninput = () => {
    const a = read(form),
      ctx = document.querySelector("#portrait").getContext("2d");
    ctx.clearRect(0, 0, 148, 194);
    avatar(ctx, a, 74, 178, 3.5);
    const seal = document.querySelector("#seal");
    seal.textContent = symbols[a.emblem] + " " + (a.name || "Empresa");
    seal.style.color = colors[a.color];
    document.querySelector("#pathInfo").textContent =
      S.identities[a.identity][1];
    if (!join)
      document.querySelector("#season").innerHTML =
        "<small>Na disputa em " +
        R.years[a.year] +
        "</small><p>" +
        historyGames
          .filter((g) => g.year === R.years[a.year])
          .map((g) => esc(g.title))
          .join(" · ") +
        "</p>";
  };
  form.oninput();
}
function read(form) {
  const data = new FormData(form),
    d = {};
  for (const [k, v] of data)
    d[k] = ["name", "title", "person", "code"].includes(k) ? v : Number(v);
  for (const k of ["features", "targets"]) d[k] = data.getAll(k).map(Number);
  d.focus = R.sliders.map((_, i) => d["f" + i]);
  return d;
}
function lobby() {
  return (
    '<div class="panel stack center"><small>Sala privada • ' +
    room.players.length +
    "/4</small><h2>" +
    session.code +
    "</h2>" +
    btn("copy", "Copiar convite") +
    "<p>Convide todos antes de confirmar. A partida começa quando todos estiverem prontos.</p>" +
    room.players
      .map((a) => card(esc(a.name) + (a.ready ? " • Pronto" : " • Aguardando")))
      .join("") +
    primary(
      "ready",
      room.players.find((a) => a.id === room.id).ready
        ? "Desmarcar"
        : "Estou pronto",
    ) +
    btn("leave", "Sair da sala") +
    "</div>"
  );
}
function progress(g) {
  return (
    '<progress max="' + g.total + '" value="' + g.progress + '"></progress>'
  );
}
function tasks() {
  const available = S.goals(p).filter(
    (v, i) => v >= S.missions[i][2] && !p.claimed.includes(i),
  ).length;
  return (
    (p.project?.decision != null
      ? btn("create", "Reunião pendente", "", "orange")
      : "") +
    studioTasks() +
    (available
      ? btn("career", available + " recompensa(s) disponível(is)", "", "orange")
      : "") +
    (p.second
      ? btn(
          "switchTeam",
          "Equipe " + (p.studioSlot ? "A" : "B") + " · " + esc(p.second.title),
        )
      : "")
  );
}
function studioTasks() {
  const g = p.project;
  if (g)
    return (
      "<small>" +
      (g.done
        ? "Produção concluída"
        : g.kind === "game"
          ? g.progress / g.total < 0.25
            ? "Prototipagem"
            : g.progress / g.total < 0.8
              ? "Produção"
              : "Finalização"
          : g.kind === "engine"
            ? "Engine"
            : "Serviço") +
      "</small><h3>" +
      esc(g.title) +
      " · " +
      Math.floor((g.progress / g.total) * 100) +
      "%</h3>" +
      progress(g) +
      (g.kind === "game"
        ? "<p>" +
          g.bugs +
          " bugs · " +
          Math.round(g.hype) +
          "% de expectativa</p>"
        : "") +
      primary("create", g.done ? "Preparar lançamento" : "Gerenciar")
    );
  if (!p.rooms.some((r) => r.type === 0))
    return (
      "<h3>Construa sua primeira sala</h3><p>Marque dois cantos na planta para criar o departamento de desenvolvimento.</p>" +
      primary("build", "Construir")
    );
  if (!p.staff.some((a) => R.workplace(p, a.id)?.type === 0))
    return (
      "<h3>Equipe o desenvolvimento</h3><p>Coloque uma estação na sala e atribua um funcionário.</p>" +
      row(btn("furniture", "Mobiliar") + btn("team", "Atribuir"))
    );
  return (
    "<small>Desenvolvimento</small><h3>Equipe disponível</h3>" +
    primary("new", "＋ Criar jogo") +
    btn("create", "Contratos e engines")
  );
}
function render() {
  if (!room) return;
  if (!room.started) {
    main.innerHTML = lobby();
    return;
  }
  show(p, w.week);
  const a = p.staff[0];
  const stat = (key, value, cls = "") =>
    '<div class="' +
    cls +
    '"><small>' +
    key +
    "</small><b>" +
    value +
    "</b></div>";
  const time =
    room.mode === "solo"
      ? row(
          [0, 1, 2, 4]
            .map((n) =>
              btn("speed", n ? n + "×" : "Pausa", n, n === speed ? "on" : ""),
            )
            .join(""),
        )
      : badge(w.players.filter((t) => t.vote).length + "/" + w.players.length);
  main.innerHTML = `<header>${row('<canvas class="face" width="56" height="56"></canvas>' + stat('<span style="color:' + colors[a.color] + '">' + symbols[a.emblem] + "</span> " + esc(a.name), esc(session.name)))}${stat("Caixa", cash(p.cash), p.cash < 0 ? "bad" : "stat")}${stat("Fãs", num(p.fans), "secondary")}${stat("Calendário", R.clock(w))}${time}${primary("step", p.vote ? "Cancelar" : "Semana ▸")}${btn("options", "Menu")}</header>${mode ? '<div class="hint">' + mode.label + btn("stop", "Cancelar") + "</div>" : '<aside class="panel stack">' + tasks() + '</aside><div class="status stack">' + historicalPanel() + (p.study ? card("Pesquisa • " + R.tech[p.study.id][0] + progress(p.study)) : "") + (p.analysis ? card("Relatório • " + R.genres[p.analysis.genre] + progress({ ...p.analysis, total: 25 })) : "") + "</div>"}<div class="bar">${btn("zoom", "−", 0) + btn("zoom", "＋", 1) + btn("reset", "Centrar") + btn("labels", "Salas")}</div><nav>${Object.entries(
    pages,
  )
    .map(([k, v]) => btn(k, icon(k) + v))
    .join("")}</nav>`;
  avatar(main.querySelector(".face").getContext("2d"), a, 28, 52);
}
function selectTool(t) {
  speed = 0;
  mode = t;
  tool(t);
  document.querySelector("#map").classList.toggle("build", !!mode);
  modal.close();
  render();
}
bind((t, pos) => {
  if (!p) return;
  if (t) return play(t.op, { id: t.id, ...pos });
  const r = R.roomAt(p, pos.x, pos.y);
  if (!r) return openPage("build");
  const staff = p.staff.filter((a) => R.workplace(p, a.id) === r);
  dialog(
    R.rooms[r.type][0],
    "<p>" +
      R.rooms[r.type][3] +
      " · " +
      r.w +
      " × " +
      r.h +
      "</p>" +
      staff.map((a) => card(esc(a.name) + " · " + R.jobs[a.job])).join("") +
      row(
        btn("team", "Equipe") +
          btn("furniture", "Mobiliar") +
          btn(
            [
              "create",
              "lab",
              "team",
              "team",
              "catalog",
              "create",
              "create",
              "create",
              "industry",
              "industry",
            ][r.type],
            "Atividades",
          ),
      ),
  );
});

function construction() {
  return (
    row(
      btn("remove", "Remover • recupera 50%") +
        (p.level < 3
          ? btn("expand", "Ampliar terreno • " + cash(55000 * (p.level + 1)))
          : ""),
    ) +
    "<p>Escolha a sala e clique em dois cantos opostos. Tamanho mínimo de 2 × 2. Depois use Mobiliar.</p>" +
    grid(
      R.rooms
        .map(([name, color, cost, help], i) =>
          card(
            '<h3><i class="swatch" style="background:' +
              color +
              '"></i>' +
              name +
              "</h3><p>" +
              help +
              "</p>" +
              btn("draw", cash(cost) + " por piso", i),
          ),
        )
        .join(""),
    )
  );
}
function furniture() {
  return (
    "<p>Escolha um móvel e clique no piso da sala. Para mover uma pessoa, use Equipe.</p>" +
    grid(
      R.items
        .map(([name, cost], i) =>
          card(
            "<h3>" +
              name +
              "</h3><p>" +
              [
                "Uma vaga de trabalho",
                "Convivência • recupera energia",
                "Banheiro • melhora o humor",
                "Melhora o humor",
                "Recupera energia",
                "Melhora o humor",
                "Fábrica • libera tiragens",
                "Uma vaga com produção +45%",
              ][i] +
              "</p>" +
              btn("place", cash(cost), i),
          ),
        )
        .join(""),
    ) +
    btn("remove", "Remover móvel ou sala vazia")
  );
}
function team() {
  function employee(a, free) {
    const r = !free && R.workplace(p, a.id);
    return card(
      row(
        (a.id ? photo(a.id) : badge("CEO")) +
          '<div class="grow"><h3>' +
          esc(a.name) +
          "</h3><p>" +
          R.jobs[a.job] +
          " · Nv. " +
          a.skill.toFixed(1) +
          "</p></div>",
      ) +
        "<p>" +
        cash(a.salary) +
        "/sem.</p>" +
        (free
          ? btn("hire", "Contratar • " + cash(a.salary * 2), a.id)
          : "<b>" +
            (r ? R.rooms[r.type][0] : "Sem estação") +
            "</b><p>Humor " +
            a.mood +
            "% · Energia " +
            a.energy +
            "%</p>" +
            row(
              btn("move", "Atribuir", a.id) +
                (a.skill < 10 ? btn("train", "Treinar • 4 mil", a.id) : "") +
                (a.id ? btn("fire", "Dispensar", a.id) : ""),
            )),
    );
  }
  return (
    "<p>O ritmo intenso aumenta a produção, o desgaste e os bugs. Atribuir uma pessoa a uma estação ocupada troca os funcionários de lugar.</p>" +
    row(
      ["Leve", "Normal", "Intenso"]
        .map((t, i) => btn("pace", t, i, p.pace === i ? "on" : ""))
        .join(""),
    ) +
    grid(p.staff.map((a) => employee(a, false)).join("")) +
    "<h2>Recrutamento</h2>" +
    grid(w.candidates.map((a) => employee(a, true)).join(""))
  );
}
function projects() {
  const g = p.project;
  if (!g)
    return (
      primary("new", "Criar um jogo") +
      card(
        "<h3>Engine própria • " +
          esc(p.engineName || "Nenhuma") +
          "</h3><p>Uma nova versão melhora a nota dos próximos projetos. Para cada evolução, pesquise mais uma tecnologia.</p>" +
          (p.engine < 5
            ? btn(
                "motor",
                "Desenvolver v" +
                  (p.engine + 1) +
                  " • " +
                  cash(18000 * (p.engine + 1)),
              )
            : "Versão máxima"),
      ) +
      "<h3>Trabalhos por contrato</h3><p>O pagamento depende da entrega dentro do prazo. Um profissional nível 7 na área certa faz até 11 pontos por semana no ritmo normal.</p>" +
      grid(
        ["Interface", "Protótipo", "Conversão"]
          .map((t, i) =>
            card(
              "<h3>" +
                t +
                "</h3>" +
                [30, 64, 110][i] +
                " pontos em " +
                [5, 7, 8][i] +
                " semanas" +
                btn("contract", "Receber " + cash([18000, 35000, 68000][i]), i),
            ),
          )
          .join(""),
      )
    );
  return card(
    "<h2>" +
      esc(g.title) +
      "</h2>" +
      progress(g) +
      "<p>" +
      Math.floor(g.progress) +
      " / " +
      g.total +
      " pontos</p>" +
      (g.kind === "game"
        ? "<p>" +
          R.genres[g.genre] +
          " · " +
          R.themes[g.theme] +
          " · " +
          R.audience[g.audience] +
          "<br>" +
          g.targets.map((i) => R.platforms[i]).join(", ") +
          "<br>Investimento " +
          cash(g.cost) +
          " · " +
          g.bugs +
          " bugs<br>Arte +" +
          g.art.toFixed(1) +
          " · Áudio +" +
          g.sound.toFixed(1) +
          " · Expectativa " +
          Math.round(g.hype) +
          "%</p>" +
          row(
            btn("qa", "Polir e corrigir até 6 bugs • 3.800") +
              btn("ad", "Campanha • 8.500"),
          ) +
          (g.done ? primary("launch", "Definir distribuição") : "")
        : g.kind === "contract"
          ? "Prazo restante • " + (g.due - w.week) + " semanas"
          : "") +
      btn("abandon", "Cancelar produção"),
  );
}
function project(id) {
  const prev = w.games.find((g) => g.id === id);
  const genre = prev?.genre ?? w.hot;
  const active = p.tech.filter((i) => ![6, 7].includes(i));
  dialog(
    prev ? "Criar sequência" : "Criar jogo",
    field(
      "Nome do jogo",
      "title",
      prev ? prev.title.slice(0, 28) + " II" : "",
    ) +
      '<input type="hidden" name="parent" value="' +
      (id || 0) +
      '">' +
      grid(
        select(
          "Gênero",
          "genre",
          R.genres.map(
            (n, i) =>
              n + " · " + p.xp[i] + " lançados" + (i === w.hot ? " ↑" : ""),
          ),
          genre,
        ) +
          select("Tema", "theme", R.themes, prev?.theme) +
          select("Público", "audience", R.audience, prev?.audience ?? 3) +
          select("Porte", "size", ["Pequeno", "Médio", "Grande"]) +
          select("Tecnologia", "engine", [
            "Kit básico",
            "Licenciar • 12 mil",
            ...(p.engine ? [p.engineName + " v" + p.engine] : []),
          ]),
      ) +
      grid(
        select(
          "Proposta criativa",
          "direction",
          S.directions.map((a) => a[0]),
          prev?.direction,
        ) +
          select(
            "Modelo",
            "model",
            S.models.map((a) => a[0]),
          ) +
          select("Mercado prioritário", "region", S.audiences),
      ) +
      '<p class="muted" id="designInfo"></p>' +
      "<h3>Plataformas</h3><p>Preço de referência por plataforma. Veja o público de cada uma em Mercado.</p>" +
      row(
        S.environment(w)
          .map((name, i) =>
            (i === 5 && p.hardware?.progress !== 120) ||
            (i === 4 && R.unlocked(w) < 2005)
              ? ""
              : check(
                  "targets",
                  i,
                  (i === 5 ? esc(p.hardware.title) : name) +
                    " · " +
                    cash(R.platformStats(w, p)[i][1]),
                  prev ? prev.targets.includes(i) : i === 0,
                ),
          )
          .join(""),
      ) +
      (active.length
        ? "<h3>Recursos</h3>" +
          row(active.map((i) => check("features", i, R.tech[i][0])).join(""))
        : "") +
      '<h3>Direção criativa</h3><p id="insight"></p>' +
      grid(
        R.sliders
          .map((n, i) =>
            label(
              n + ' <b id="val' + i + '"></b>',
              '<input type="range" min="0" max="10" name="f' +
                i +
                '" value="' +
                (prev?.focus[i] ?? 5) +
                '">',
            ),
          )
          .join(""),
      ) +
      '<b id="estimate"></b>',
    "new",
    "Começar desenvolvimento",
  );
  const form = modal.querySelector("form");
  form.oninput = () => {
    const d = read(form),
      report = p.insights.find((i) => i.genre === d.genre);
    document.querySelector("#insight").textContent = report
      ? "Relatório • " +
        R.audience[report.goal[6]] +
        " · " +
        report.themes.map((i) => R.themes[i]).join(", ")
      : "Ajuste de 0 a 10. Após o lançamento, a sala de testes pode descobrir as preferências desse público.";
    d.focus.forEach(
      (v, i) =>
        (document.querySelector("#val" + i).textContent =
          v + (report ? " • ideal " + report.goal[i] : "")),
    );
    const extra = S.extra(d, p);
    const fans = S.regions
      .filter((a) => a[1].includes(d.genre))
      .map((a) => a[0]);
    const incoming = schedule(w).filter(
      (t) => t.due - w.week < 18 && t.genre === d.genre,
    );
    document.querySelector("#designInfo").textContent =
      S.models[d.model][3] +
      " Público forte em " +
      fans.join(" e ") +
      ". " +
      (d.region ? "Campanha regional de US$ 4.500. " : "") +
      (incoming.length
        ? "Concorrência próxima • " + incoming.map((g) => g.title).join(", ")
        : "");
    document.querySelector("#estimate").textContent =
      cash(R.budget(d) + extra.cost) +
      " · " +
      ([65, 165, 340][d.size] +
        d.features.length * 9 +
        d.targets.length * 8 +
        extra.work) +
      " pontos de trabalho";
  };
  form.oninput();
}
function lab() {
  return (
    (p.study
      ? card(R.tech[p.study.id][0] + progress(p.study))
      : "<p>Atribua um funcionário a uma estação na sala de pesquisa. Tecnologias futuras são liberadas com o calendário.</p>") +
    grid(
      R.tech
        .map(([name, year, cost], i) =>
          card(
            "<h3>" +
              name +
              "</h3><p>" +
              year +
              " · " +
              (i === 6
                ? "Libera a criação de consoles"
                : i === 7
                  ? "Libera o serviço de assinatura"
                  : "Recurso para novos jogos • +4 mil por projeto") +
              "</p>" +
              (p.tech.includes(i)
                ? badge("Pesquisada")
                : year > R.unlocked(w)
                  ? "Disponível em " + year
                  : p.study
                    ? "Aguardando laboratório"
                    : btn("study", "Pesquisar • " + cash(cost), i)),
          ),
        )
        .join(""),
    )
  );
}
function gameCard(g, own = false) {
  const played = w.week - g.week;
  const details = own
    ? btn("dossier", "Vendas e estratégias", g.id) +
      "<p>" +
      esc(g.review) +
      "<br>Receita " +
      cash(g.income) +
      " · Resultado direto " +
      cash(g.income + (g.advance || 0) - g.cost) +
      "</p>" +
      row(
        (g.publisher === 2 && played < S.lifespan(g)
          ? btn(
              "print",
              "Imprimir 1.000 • 5 mil (" + g.stock + " em estoque)",
              g.id,
            )
          : "") +
          (!g.patched ? btn("patch", "Atualização • 6.500", g.id) : "") +
          (!p.analysis && !p.reports.includes(g.genre)
            ? btn("analyze", "Analisar", g.id)
            : "") +
          btn("new", "Sequência", g.id),
      )
    : "";
  return card(
    cover(g) +
      "<small>" +
      esc(g.studio) +
      " · " +
      R.genres[g.genre] +
      "</small><h3>" +
      esc(g.title) +
      " · " +
      g.score +
      "/100</h3><p>" +
      cash(g.price) +
      " · " +
      (played >= S.lifespan(g)
        ? "Vendas encerradas"
        : num(g.units) + " un./sem.") +
      "<br>" +
      num(g.sold) +
      " vendidos</p>" +
      details,
  );
}
function catalog() {
  return (
    (p.analysis
      ? card(
          "Relatório • " +
            R.genres[p.analysis.genre] +
            progress({ ...p.analysis, total: 25 }),
        )
      : "") +
    p.insights
      .map((r) =>
        card(
          "<h3>" +
            R.genres[r.genre] +
            " · " +
            R.audience[r.goal[6]] +
            "</h3>" +
            r.themes.map((i) => R.themes[i]).join(", ") +
            "<p>" +
            R.sliders.map((t, i) => t + " " + r.goal[i]).join(" · ") +
            "</p>",
        ),
      )
      .join("") +
    (p.history.length
      ? grid(
          w.games
            .filter((g) => g.owner === room.id)
            .map((g) => gameCard(g, true))
            .join(""),
        )
      : "<p>Seus lançamentos e relatórios vão aparecer aqui.</p>" +
        btn("create", "Ver projetos"))
  );
}
function market() {
  return (
    row(
      btn("archive", "Arquivo histórico") +
        btn("timeline", "Desafios históricos"),
    ) +
    '<p class="muted">Notas, vendas e semanas são simuladas. As fotos representam gestores fictícios.</p><div class="tabs">' +
    ["Mais vendidos", "Estúdios", "Calendário", "Notícias", "Plataformas"]
      .map((t, i) => btn("marketTab", t, i))
      .join("") +
    '</div><div id="marketBody">' +
    marketPage(0) +
    "</div>"
  );
}
function marketPage(i) {
  if (i === 4)
    return grid(
      R.platformStats(w, p)
        .map(([reach, price, genres], idx) =>
          idx === 5 && !p.hardware
            ? ""
            : card(
                "<h3>" +
                  (idx === 5 ? esc(p.hardware.title) : R.platforms[idx]) +
                  "</h3>" +
                  badge("Alcance " + Math.round(reach * 100) + "%") +
                  "<p>Referência " +
                  cash(price) +
                  "<br>" +
                  (genres.length
                    ? "Bônus de 25% • " +
                      genres.map((j) => R.genres[j]).join(", ")
                    : "Base instalada • " + num(p.hardware.sold)) +
                  "</p>",
              ),
        )
        .join(""),
    );

  if (i === 0)
    return grid(
      w.games
        .filter((g) => w.week - g.week < S.lifespan(g))
        .sort((a, b) => b.units - a.units)
        .map((g) => gameCard(g))
        .join(""),
    );
  if (i === 1)
    return grid(
      [...w.players, ...w.rivals]
        .sort((a, b) => b.fans - a.fans)
        .map((r, i) =>
          card(
            row(
              (r.id.startsWith("npc") || r.historical
                ? photo(r.face)
                : '<canvas class="face" width="56" height="56" data-player="' +
                  w.players.indexOf(r) +
                  '"></canvas>') +
                '<div class="grow"><h3>' +
                (i + 1) +
                ". " +
                esc(r.name) +
                "</h3>" +
                esc(
                  r.historical
                    ? "Mercado histórico"
                    : r.next
                      ? R.names[r.face]
                      : r.founder.name,
                ) +
                "</div>",
            ) +
              badge(num(r.fans) + " fãs") +
              (r.historical
                ? "<p>" +
                  esc(r.last) +
                  " · " +
                  r.releases +
                  " lançamento(s)</p>"
                : r.next
                  ? "<p>" + R.genres[r.special] + " · " + r.next + "</p>"
                  : num(r.subs) + " assinantes"),
          ),
        )
        .join(""),
    );
  if (i === 2) return timeline();
  return stack(
    w.awards.map((t) => badge(esc(t))).join("") +
      w.news
        .map((n) =>
          card(
            "<small>" +
              R.clock({ ...w, week: n.week }) +
              "</small>" +
              esc(n.msg),
          ),
        )
        .join(""),
  );
}
function industry() {
  const h = p.hardware,
    a = p.pass;
  return (
    card(
      "<h3>Hardware</h3>" +
        (h
          ? "<p>" +
            esc(h.title) +
            " · " +
            num(h.sold) +
            " consoles vendidos</p>" +
            progress({ ...h, total: 120 }) +
            btn("pricing", "Preço • " + cash(h.price))
          : "<p>Pesquise hardware e coloque um engenheiro ou outro profissional na sala de hardware.</p>" +
            btn("hardware", "Projetar console • 95 mil")),
    ) +
    card(
      "<h3>" +
        esc(a?.name || "Serviço de assinatura") +
        "</h3><p>Disponível com a pesquisa Assinaturas em 2005. O catálogo reduz as vendas avulsas em 30%. Custo semanal de US$ 850 mais US$ 2 mensais por assinante. Remover encerra a licença.</p>" +
        (a
          ? badge(num(a.subs) + " assinantes • " + num(a.delta) + " na semana")
          : "") +
        btn(
          "configure",
          a ? "Plano • " + cash(a.price) + "/mês" : "Fundar • 30 mil",
        ),
    ) +
    (a
      ? "<h3>Catálogo • " +
        a.ids.length +
        "/12</h3>" +
        grid(
          [...w.games]
            .sort(
              (x, y) =>
                Number(a.ids.includes(y.id)) - Number(a.ids.includes(x.id)),
            )
            .map((g) =>
              card(
                "<h3>" +
                  esc(g.title) +
                  "</h3>" +
                  esc(g.studio) +
                  " · " +
                  g.score +
                  "/100" +
                  btn(
                    "license",
                    a.ids.includes(g.id)
                      ? "Remover"
                      : g.owner === room.id
                        ? "Incluir"
                        : "Licenciar • " + cash(g.score * 300),
                    g.id,
                  ),
              ),
            )
            .join(""),
        )
      : "")
  );
}
function finance() {
  return (
    grid(
      card(chart(p.ledger.map((t) => t.cash).reverse(), "Evolução do caixa")) +
        card(territory(p.territories)),
    ) +
    card(
      "<h2>" +
        cash(p.cash) +
        "</h2><p>Despesas semanais " +
        cash(R.expenses(p)) +
        " · Dívida " +
        cash(p.debt) +
        "<br>Juros de 0,4% por semana.</p>" +
        btn("loan", p.debt ? "Quitar 80 mil" : "Empréstimo • 80 mil"),
    ) +
    "<h3>Últimos fechamentos</h3>" +
    p.ledger
      .map((b, i) =>
        card(
          "<b>" +
            R.clock({ ...w, week: w.week - i }) +
            " • " +
            cash(b.cash) +
            "</b><p>Vendas " +
            cash(b.sales) +
            " · Contratos " +
            cash(b.services) +
            " · Hardware " +
            cash(b.hardware) +
            " · Assinaturas " +
            cash(b.pass) +
            " · Despesas " +
            cash(b.cost) +
            "</p>",
        ),
      )
      .join("")
  );
}
function openPage(key) {
  current = key;
  const pagesFn = {
    build: construction,
    furniture,
    team,
    create: () => producerPanel() + dilemma(p.project) + projects(),
    market,
    lab,
    finance,
    career: milestones,
    catalog,
    industry,
  };
  dialog(pages[key], pagesFn[key]());
}

document.addEventListener("click", async (e) => {
  const b = e.target.closest("button[data-op]");
  if (!b) return;
  const op = b.dataset.op,
    id = Number(b.dataset.id);
  if (Object.hasOwn(pages, op)) return openPage(op);
  switch (op) {
    case "archive":
      archive();
      break;
    case "dossier":
      dossier(id);
      break;
    case "port":
    case "localize": {
      const [game, target] = b.dataset.id.split("-").map(Number);
      play(op, { id: game, target });
      break;
    }
    case "timeline":
      dialog("Calendário competitivo", timeline());
      break;
    case "choice":
      play("choice", { id, event: p.project.decision });
      break;
    case "close":
      modal.close();
      break;
    case "menu":
      modal.close();
      menu();
      break;
    case "options":
      dialog(
        "Partida salva",
        btn("help", "Como jogar") + btn("menu", "Voltar para a tela inicial"),
      );
      break;
    case "help":
      dialog(
        "Como jogar",
        "<h3>1. Monte a sede</h3><p>Arraste a planta e use a roda para aproximar. Construa uma sala de desenvolvimento, coloque uma estação e atribua seu personagem em Equipe. Na sede mobiliada, isso já vem pronto.</p><h3>2. Faça o tempo andar</h3><p>Semana avança um turno. Use 1×, 2× ou 4× para rodar automaticamente. Abrir um painel pausa o relógio. Online, todos confirmam cada semana.</p><h3>3. Lance jogos</h3><p>Comece por contratos ou crie um jogo. Pesquise novas tecnologias. Arte, áudio e testes ajudam durante a produção. Convivência e banheiro mobiliados sustentam o rendimento.</p><h3>4. Conquiste o mercado</h3><p>Compare estreias em Mercado. Seus jogos vendem por 26 semanas. Para fabricar por conta própria, equipe uma fábrica e imprima o primeiro lote em Jogos. A premiação anual rende US$ 75 mil.</p>",
      );
      break;
    case "online":
      dialog(
        "Jogar online",
        "<p>Dispute o mesmo mercado com até três amigos.</p>" +
          primary("host", "Criar sala privada") +
          btn("join", "Entrar com convite"),
      );
      break;
    case "solo":
    case "host":
    case "join":
      setup(op);
      break;
    case "copy": {
      const url = location.origin + "/?sala=" + session.code;
      try {
        await navigator.clipboard.writeText(url);
        tell("Convite copiado");
      } catch {
        dialog("Convite", field("Copie o link", "url", url, "readonly"));
      }
      break;
    }
    case "ready":
      request("ready", {
        ready: !room.players.find((a) => a.id === room.id).ready,
      });
      break;
    case "leave":
      request("leave");
      break;
    case "resume":
      dialog(
        "Continuar",
        saves
          .map((s, i) => btn("load", esc(s.name) + " · " + s.code, i))
          .join(""),
      );
      break;
    case "load":
      request("state", {}, saves[id]);
      break;
    case "draw":
      selectTool({
        op: "build",
        id,
        label: R.rooms[id][0] + " • clique em dois cantos opostos",
      });
      break;
    case "place":
      selectTool({
        op: "furnish",
        id,
        label: R.items[id][0] + " • clique nos pisos livres",
      });
      break;
    case "move":
      selectTool({ op: "assign", id, label: "Clique no piso de uma estação" });
      break;
    case "remove":
      selectTool({
        op: "remove",
        label: "Clique no móvel ou em uma sala vazia para vender",
      });
      break;
    case "stop":
      selectTool(null);
      break;
    case "zoom":
      camera(id ? 1.18 : 0.85);
      break;
    case "labels":
      camera("labels");
      break;
    case "reset":
      camera(0);
      break;
    case "step":
      speed = 0;
      play("step");
      break;
    case "speed":
      last = Date.now();
      speed = id;
      render();
      break;
    case "marketTab": {
      document.querySelector("#marketBody").innerHTML = marketPage(id);
      modal
        .querySelectorAll("canvas.face")
        .forEach((el) =>
          avatar(
            el.getContext("2d"),
            w.players[+el.dataset.player].founder,
            28,
            53,
          ),
        );
      break;
    }
    case "new":
      project(id);
      break;
    case "abandon":
      dialog(
        "Cancelar produção?",
        "<p>Você perde o investimento no projeto.</p>" +
          btn("cancel", "Confirmar cancelamento"),
      );
      break;
    case "motor":
      dialog("Criar engine", field("Nome", "title"), "engine", "Desenvolver");
      break;
    case "launch":
      launchForm();
      break;
    case "hardware":
      dialog(
        "Novo console",
        field("Nome", "title"),
        "console",
        "Investir 95 mil",
      );
      break;
    case "pricing":
      dialog(
        "Preço do console",
        number(
          "Preço por unidade • custo 145",
          "price",
          p.hardware.price,
          145,
          600,
        ),
        "price",
      );
      break;
    case "configure":
      dialog(
        "Serviço de assinatura",
        field("Nome", "title", p.pass?.name || "Horizonte Pass") +
          number("Mensalidade", "price", p.pass?.price || 12, 4, 40),
        "pass",
        p.pass ? "Salvar" : "Fundar por 30 mil",
      );
      break;
    default:
      play(op, { id });
  }
});
modal.addEventListener("submit", (e) => {
  e.preventDefault();
  const op = e.target.dataset.op;
  if (!op) return;
  const d = read(e.target);
  if (["solo", "host", "join"].includes(op)) {
    d.empty = !!d.empty;
    d.year = R.years[d.year];
    d.solo = op === "solo";
    d.difficulty = ["standard", "relaxed", "challenging"][d.difficulty];
    return op === "join"
      ? request("join", d, { code: d.code.trim().toUpperCase() })
      : request("create", d);
  }
  play(op, d);
});
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !modal.open && p) selectTool(null);
});
menu();
if (/^[A-F0-9]{12}$/.test(invite)) {
  const prior = saves.find((a) => a.code === invite);
  if (prior) request("state", {}, prior);
  else setup("join");
}
let last = Date.now();
setInterval(() => {
  if (!session || document.hidden || busy) return;
  const wait = room.mode === "multi" ? 3000 : speed ? 3500 / speed : Infinity;
  if (Date.now() - last < wait) return;
  last = Date.now();
  if (room.mode === "multi") request("state");
  else if (!modal.open && p) play("step");
}, 180);

function cover(g) {
  const hash = Array.from(g.title).reduce((a, b) => a + b.charCodeAt(0), 0);
  return `<div class="boxart art${g.genre % 5}" style="--h:${(hash * 37) % 360}"><strong>${esc(
    g.title
      .replace(/[^a-z0-9 ]/gi, "")
      .split(" ")
      .filter(Boolean)
      .map((x) => x[0])
      .join("")
      .slice(0, 3)
      .toUpperCase(),
  )}</strong><b>${g.year || R.genres[g.genre]}</b></div>`;
}
function historicalRow(g, showButton = false) {
  const wait = g.due - w.week;
  return (
    '<div class="entry">' +
    cover(g) +
    '<div class="grow"><small>' +
    esc(g.company) +
    " · " +
    R.genres[g.genre] +
    "</small><h3>" +
    esc(g.title) +
    "</h3><p>" +
    R.clock({ ...w, week: g.due }) +
    " · " +
    (wait ? "em " + wait + " sem." : "agora") +
    "</p></div>" +
    (showButton && !p.duel ? btn("challenge", "Desafiar", g.due) : "") +
    "</div>"
  );
}
function historicalPanel() {
  const next = schedule(w)[0];
  const focus = p.duel || next;
  return (
    (focus
      ? '<section class="spotlight stack"><small>' +
        (p.duel ? "Desafio em curso" : "Estreia histórica") +
        "</small>" +
        cover(focus) +
        "<h3>" +
        esc(focus.title) +
        "</h3><p>" +
        esc(focus.company) +
        " · " +
        (focus.due >= w.week
          ? "em " + (focus.due - w.week) + " sem."
          : "resultado em " + (focus.due + 4 - w.week) + " sem.") +
        "</p>" +
        btn("timeline", "Ver calendário") +
        "</section>"
      : "") +
    card(
      "<small>Tendência · " +
        R.genres[w.hot] +
        "</small><p>" +
        esc(w.news[0].msg) +
        "</p>",
    )
  );
}
function timeline() {
  const scheduled = schedule(w);
  const text = p.duel
    ? "<h3>Contra " +
      esc(p.duel.title) +
      "</h3><p>Estreia rival em " +
      R.clock({ ...w, week: p.duel.due }) +
      ". A avaliação sai quatro semanas depois.</p>"
    : "<h3>Escolha seu rival</h3>";
  return (
    card(
      text +
        "<p>Lance um jogo até três semanas antes ou depois do rival. Iguale ou supere a nota dele para receber US$ 35 mil e 1.200 fãs. Vale sua melhor estreia nesse intervalo.</p>",
    ) +
    (scheduled.length
      ? scheduled.map((g) => historicalRow(g, true)).join("")
      : "<p>O acervo termina em 2026. Os concorrentes fictícios continuam produzindo.</p>") +
    "<h3>Estúdios independentes</h3>" +
    w.rivals
      .filter((r) => !r.historical)
      .sort((a, b) => a.due - b.due)
      .map((r) =>
        row(
          photo(r.face) +
            "<div><b>" +
            esc(r.next) +
            "</b><p>" +
            esc(r.name) +
            " · " +
            R.genres[r.genre] +
            " · em " +
            (r.due - w.week) +
            " sem.</p></div>",
        ),
      )
      .join("") +
    p.results.map((t) => card(esc(t))).join("")
  );
}
function archive() {
  dialog(
    "Arquivo de jogos",
    `<div class="spotlight stack"><small>1985 a 2026</small><h2>${historyGames.length} lançamentos · ${companies.length} empresas e criadores</h2><p>A empresa indicada participou do desenvolvimento ou da publicação. Usamos o ano de lançamento, inclusive edições originais em outros países. Semanas, gêneros, retratos de representantes, notas e vendas fazem parte da simulação.</p></div>` +
      grid(
        field(
          "Pesquisar jogo ou empresa",
          "query",
          "",
          'placeholder="Ex.: Capcom"',
        ) +
          select(
            "Ano",
            "archiveYear",
            ["Todos", ...R.years],
            w ? Math.max(0, R.unlocked(w) - 1984) : 0,
          ) +
          select("Gênero", "archiveGenre", ["Todos", ...R.genres]),
      ) +
      '<div id="findings" class="stack"></div>',
  );
  const form = modal.querySelector("form");
  form.oninput = () => {
    const data = new FormData(form),
      year = Number(data.get("archiveYear")),
      genre = Number(data.get("archiveGenre"));
    const filtered = historyGames.filter(
      (g) =>
        (!year || g.year === year + 1984) &&
        (!genre || g.genre === genre - 1) &&
        (g.title + " " + g.company)
          .toLowerCase()
          .includes(data.get("query").trim().toLowerCase()),
    );
    document.querySelector("#findings").innerHTML =
      "<small>" +
      filtered.length +
      " resultados</small>" +
      filtered
        .map(
          (g) =>
            '<div class="entry">' +
            cover(g) +
            "<div><small>" +
            esc(g.company) +
            " · " +
            R.genres[g.genre] +
            "</small><h3>" +
            esc(g.title) +
            "</h3></div></div>",
        )
        .join("");
  };
  form.oninput();
}
function milestones() {
  const values = S.goals(p);
  return (
    '<section class="spotlight stack"><small>' +
    esc(session.name) +
    " · " +
    S.identities[p.identity][0] +
    "</small><h2>" +
    p.claimed.length +
    " de " +
    S.missions.length +
    " conquistas</h2><p>" +
    S.identities[p.identity][1] +
    '</p><div class="row">' +
    badge(num(p.units) + " unidades") +
    badge("Recorde " + p.record + "/100") +
    badge(p.victories + " desafios vencidos") +
    "</div></section>" +
    grid(
      S.missions
        .map(([name, detail, max, reward], i) => {
          const done = p.claimed.includes(i);
          return card(
            "<h3>" +
              name +
              "</h3><p>" +
              detail +
              "</p>" +
              progress({
                progress: done ? max : Math.max(0, values[i]),
                total: max,
              }) +
              (done
                ? badge("Resgatado")
                : values[i] >= max
                  ? primary("claim", "Resgatar " + cash(reward), i)
                  : "<small>" +
                    num(values[i]) +
                    " / " +
                    num(max) +
                    " · " +
                    cash(reward) +
                    "</small>"),
          );
        })
        .join(""),
    )
  );
}
function dilemma(g) {
  if (g?.decision == null) return "";
  const [name, description, options] = S.offers[g.decision];
  return (
    '<section class="decision stack"><small>Reunião de produção</small><h2>' +
    name +
    "</h2><p>" +
    description +
    "</p>" +
    options
      .map(([label, cost, quality, hype, bugs, work], i) => {
        const deltas = [
          cost ? -cost + " US$" : "",
          quality ? quality + " nota" : "",
          hype ? hype + " expectativa" : "",
          bugs ? bugs + " bugs" : "",
          work ? work + " trabalho" : "",
        ]
          .filter(Boolean)
          .map((x) => (x.startsWith("-") ? x : "+" + x));
        return btn(
          "choice",
          label +
            "<span>" +
            (deltas.join(" · ") || "Sem alterações") +
            "</span>",
          i,
        );
      })
      .join("") +
    "</section>"
  );
}
function producerPanel() {
  return card(
    '<div class="between"><b>Produção ' +
      (p.studioSlot ? "B" : "A") +
      "</b>" +
      btn(
        "switchTeam",
        p.second ? "Abrir " + esc(p.second.title) : "Trocar produção",
      ) +
      "</div><p>Duas salas de desenvolvimento com equipe permitem dois projetos ao mesmo tempo. O esforço é dividido. Com uma sala ativa, o projeto em primeiro plano tem prioridade.</p>",
  );
}
function chart(points, legend) {
  if (!points?.length) return "<p>Avance uma semana para ver os dados.</p>";
  const peak = Math.max(1, ...points.map(Math.abs));
  return (
    '<div class="stack"><small>' +
    legend +
    " · pico " +
    num(Math.max(...points)) +
    '</small><div class="columns">' +
    points
      .map(
        (v, i) =>
          '<div title="' +
          num(v) +
          '" style="height:' +
          Math.max(3, (100 * Math.abs(v)) / peak) +
          "%;background:" +
          (v < 0 ? "#e28666" : "#188677") +
          '"></div>',
      )
      .join("") +
    '</div><div class="between muted"><span>Há ' +
    points.length +
    " sem.</span><b>Última • " +
    num(points.at(-1)) +
    "</b></div></div>"
  );
}
function territory(totals) {
  return S.regions
    .map(
      ([name], i) =>
        '<div class="stack"><div class="between">' +
        name +
        "<b>" +
        num(totals[i]) +
        " un.</b></div>" +
        progress({ progress: totals[i], total: Math.max(1, ...totals) }) +
        "</div>",
    )
    .join("");
}
function dossier(id) {
  const g = w.games.find((t) => t.id === id && t.owner === room.id);
  if (!g) return;
  const active = w.week - g.week < S.lifespan(g);
  const style =
    g.style > 0
      ? "A direção criativa combinou com o gênero."
      : g.style < 0
        ? "O estilo escolhido dividiu o público."
        : "";
  const note =
    g.score >= 85
      ? "Seleção da redação"
      : g.score >= 70
        ? "Recomendado"
        : g.score >= 50
          ? "Recepção mista"
          : "Estreia difícil";
  const net = g.income + (g.advance || 0) - g.cost;
  dialog(
    esc(g.title),
    '<div class="spotlight stack"><small>' +
      note +
      " · " +
      R.genres[g.genre] +
      "</small><h2>" +
      g.score +
      "/100 · " +
      num(g.sold) +
      " vendidos</h2><p>" +
      esc(g.review) +
      ". " +
      style +
      "</p>" +
      row(
        badge("Resultado " + cash(net)) +
          badge("Adiantamento " + cash(g.advance || 0)),
      ) +
      "</div>" +
      grid(
        card(chart(g.trail, "Unidades por semana")) +
          card(territory(g.regional || [0, 0, 0])),
      ) +
      "<p>" +
      esc(g.terms?.name || R.publishers[g.publisher]?.[0]) +
      " · " +
      esc(S.models[g.model || 0][0]) +
      " · " +
      g.targets.map((i) => R.platforms[i]).join(", ") +
      " · " +
      (active
        ? S.lifespan(g) - w.week + g.week + " semanas restantes"
        : "Vendas encerradas") +
      "</p>" +
      (g.model === 2
        ? card(
            "<b>" +
              num(g.active || 0) +
              " jogadores ativos</b>Serviço acumulado " +
              cash(g.liveIncome),
          )
        : "") +
      (g.decisions?.length
        ? "<p>Decisões • " + g.decisions.map(esc).join(" · ") + "</p>"
        : "") +
      (g.dlc
        ? badge(
            "Expansão • " +
              num(g.dlc.units) +
              " cópias · " +
              cash(g.dlc.revenue),
          )
        : g.sold
          ? btn("dlc", "Lançar expansão • US$ 11.500", id)
          : "") +
      (active
        ? "<h3>Plano comercial</h3>" +
          (!g.sale
            ? btn("sale", "Oferta de 35% por uma semana", id)
            : badge("Oferta programada")) +
          "<p>Localizar para uma região aumenta sua demanda em 65% e melhora a reputação do estúdio.</p>" +
          row(
            S.regions
              .map(([n], i) =>
                g.localized?.includes(i)
                  ? badge(n)
                  : btn("localize", n + " • 5 mil", id + "-" + i),
              )
              .join(""),
          ) +
          (g.targets.length < 4 && g.format !== 2
            ? "<h3>Portabilidade • US$ 8.500 por plataforma</h3>" +
              row(
                S.environment(w)
                  .map((n, i) =>
                    g.targets.includes(i) ||
                    (i === 4 && R.unlocked(w) < 2005) ||
                    (i === 5 && p.hardware?.progress !== 120)
                      ? ""
                      : btn("port", esc(n), id + "-" + i),
                  )
                  .join(""),
              )
            : "")
        : "") +
      btn("catalog", "Voltar ao catálogo"),
  );
}
function launchForm() {
  const g = p.project;
  dialog(
    "Lançar " + esc(g.title),
    "<p>Propostas simuladas. Afinidade, fãs, experiência e expectativa aumentam seu poder de negociação.</p>" +
      select(
        "Distribuidora",
        "publisher",
        S.publishers(w, p, g).map((offer, i) =>
          i === 2
            ? "Distribuição própria • exige fábrica"
            : offer.name +
              (offer.fit ? " • afinidade" : "") +
              " · relação " +
              offer.trust,
        ),
      ) +
      select("Contraproposta", "ask", [
        "Oferta inicial",
        "Pedir +4 pontos percentuais",
        "Pedir +8 pontos percentuais",
        "Pedir +12 pontos percentuais",
      ]) +
      select("Contrato", "format", [
        "Sem adiantamento",
        "Pré-venda • menor participação",
        "Exclusividade • apenas uma plataforma",
      ]) +
      number("Preço por cópia em US$", "price", 32, 5, 100) +
      '<div id="terms"></div>',
    "ship",
    "Publicar jogo",
  );
  const form = modal.querySelector("form");
  form.oninput = () => {
    const d = read(form),
      terms = S.deal(g, d.publisher, d.format, w, p, d.ask);
    const invalid =
      (d.format && d.publisher === 2) ||
      (d.format === 2 && g.targets.length !== 1);
    const royalty = terms.share * d.price;
    const needed = Math.ceil(
      Math.max(0, g.cost - terms.advance) /
        Math.max(0.01, royalty - (d.publisher === 2 ? 5 : 0)),
    );
    document.querySelector("#terms").innerHTML = !terms.accepted
      ? '<p class="bad">' +
        (d.publisher === 2
          ? "Use a oferta inicial para distribuir por conta própria."
          : "A empresa recusou. Reduza o pedido ou aumente a expectativa do jogo.") +
        "</p>"
      : invalid
        ? '<p class="bad">Pré-venda exige distribuidora. Exclusividade exige também uma única plataforma.</p>'
        : card(
            "<h3>" +
              cash(terms.advance) +
              " de adiantamento</h3><p>Participação " +
              (100 * terms.share).toFixed(1) +
              "% · alcance " +
              num(terms.reach * 100) +
              "%<br>Receita por unidade US$ " +
              royalty.toFixed(2) +
              "</p><b>" +
              (d.publisher === 2 && royalty <= 5
                ? "A tiragem custa mais do que a receita por unidade."
                : num(needed) + " cópias para recuperar o custo direto") +
              "</b>" +
              (d.publisher === 2
                ? "<p>Imprima o primeiro lote em Jogos antes de avançar a semana.</p>"
                : "") +
              (g.decision != null
                ? "<p>Publicar encerra a decisão pendente sem aplicar bônus.</p>"
                : ""),
          );
    form.querySelector("button.primary").disabled =
      !!invalid || !terms.accepted;
  };
  form.oninput();
}
