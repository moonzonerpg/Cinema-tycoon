import { logo, draw } from "./art.js";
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
  tab = 0,
  busy = false,
  timer,
  sound = localStorage.empireSound !== "off",
  audio;
let saves = JSON.parse(localStorage.empireSaves || "[]");
const invite = new URLSearchParams(location.search).get("sala") || "";
function beep() {
  if (!sound || !window.AudioContext) return;
  audio ??= new AudioContext();
  const osc = audio.createOscillator(),
    gain = audio.createGain();
  osc.type = "square";
  osc.frequency.value = 440;
  gain.gain.value = 0.035;
  gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.12);
  osc.connect(gain);
  gain.connect(audio.destination);
  osc.start();
  osc.stop(audio.currentTime + 0.12);
}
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
function menu() {
  session = room = w = p = null;
  tab = 0;
  draw();
  main.innerHTML = `<div class="corner">${btn("sound", sound ? "♫ Som ligado" : "♫ Som desligado")}</div><section class="menu"><canvas width="111" height="52" aria-label="Pixel Empire"></canvas><small>Game studio simulator</small>${primary("solo", "<i>▶</i> Nova carreira")}${saves.length ? btn("resume", "<i>↻</i> Continuar") : ""}${btn("multi", "<i>♟</i> Jogar online")}${btn("help", "<i>?</i> Como jogar")}<a href="/cinema">Cinema Tycoon clássico</a></section>`;
  logo(main.querySelector("canvas"));
}
function dialog(title, body, op = "", submit = "Confirmar") {
  modal.innerHTML = `<div class="stack"><div class="row between"><h2>${title}</h2>${btn("close", "×")}</div><form data-op="${op}">${body}<p class="error" role="alert"></p>${op ? '<button class="primary">' + submit + "</button>" : ""}</form></div>`;
  modal.showModal();
  modal.scrollTop = 0;
}
function setup(op) {
  const join = op === "join";
  dialog(
    join
      ? "Entrar na sala"
      : op === "solo"
        ? "Nova carreira"
        : "Criar sala privada",
    field(
      "Nome do estúdio",
      "name",
      "",
      'maxlength="32" placeholder="Meu estúdio"',
    ) +
      (join
        ? field(
            "Código da sala",
            "code",
            invite,
            'maxlength="12" minlength="12"',
          )
        : select("Dificuldade", "difficulty", [
            "Normal · US$ 350 mil",
            "Tranquila · US$ 700 mil",
            "Desafio · US$ 180 mil",
          ]) +
          '<label>Código do universo (opcional)<input name="seed" maxlength="40" placeholder="Aleatório"></label>'),
    op,
    join ? "Entrar" : op === "solo" ? "Fundar estúdio" : "Criar sala",
  );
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
      localStorage.empireSaves = JSON.stringify(saves);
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
    localStorage.empireSaves = JSON.stringify(saves);
    render();
  } catch (err) {
    tell(err.message);
  } finally {
    busy = false;
  }
}
const play = (op, data = {}) => request("play", { op, week: w.week, ...data });
const photo = (i) =>
  `<img class="portrait" alt="${w.names[i]}" src="/images/portrait-${w.faces[i]}.jpg">`;
const date = (n) =>
  n < 1
    ? "Pré-temporada"
    : "Ano " +
      (Math.floor((n - 1) / 52) + 1) +
      " · Sem. " +
      (((n - 1) % 52) + 1);
function lobby() {
  return panel(
    "Sala privada • " + room.players.length + "/4",
    `<h1>${session.code}</h1>${btn("copy", "Copiar convite")}<p>Convide todos antes de confirmar. A partida começa quando todos estiverem prontos, com pelo menos 2 estúdios.</p>${room.players.map((a) => card(esc(a.name) + (a.ready ? " • Pronto" : " • Aguardando"))).join("")}${primary("ready", room.players.find((a) => a.id === room.id).ready ? "Cancelar confirmação" : "Estou pronto")}${btn("leave", "Sair da sala")}`,
  );
}
const tabs = [
  "Estúdio",
  "Equipe",
  "Pesquisa",
  "Mercado",
  "Rivais",
  "Meu Pass",
  "Finanças",
  "Sede",
];
function render() {
  if (!room.started) {
    main.innerHTML = '<div class="menu">' + lobby() + "</div>";
    return;
  }
  draw(p.team.length, p.level);
  const stat = (k, v) => "<div><small>" + k + "</small><b>" + v + "</b></div>";
  main.innerHTML = `<div class="game"><header>${stat("Pixel Empire", esc(session.name))}${stat("Caixa", cash(p.cash))}${stat("Fãs", num(p.fans))}${stat("Pesquisa", p.xp + " PT")}${stat("Calendário", date(w.week))}${primary("turn", p.vote ? "Cancelar espera" : "Avançar semana ▶")}${btn("menu", "Menu")}</header><nav>${tabs.map((t, i) => btn("tab", t, i, i === tab ? "active" : "")).join("")}</nav>${room.mode === "multi" ? '<p class="panel">' + w.players.map((a) => esc(a.name) + (a.vote ? " ✓" : " …")).join(" · ") + "</p>" : ""}${[home, team, lab, market, rivals, pass, finance, office][tab]()}</div>`;
}
function opportunity() {
  if (!p.event) return "";
  const [title, action, effect] = w.events[p.event.id];
  return panel(
    title,
    "<small>Até " +
      date(p.event.deadline) +
      "</small><p>" +
      effect +
      "</p>" +
      btn("decision", action, p.event.id),
  );
}
function office() {
  return panel(
    "Sede • nível " + (p.level + 1),
    "<p>" +
      p.rooms.length +
      " de " +
      (p.level + 1) +
      " salas ocupadas. Escolha departamentos permanentes para o seu estúdio.</p>" +
      (p.level < 4
        ? btn("expand", "Expandir • " + cash(65000 * (p.level + 1)))
        : "") +
      '<div class="grid">' +
      w.facilities
        .map(([title, cost, effect], i) =>
          card(
            "<h2>" +
              title +
              "</h2><p>" +
              effect +
              "</p>" +
              (p.rooms.includes(i)
                ? '<b class="accent">Em operação</b>'
                : btn("build", "Construir • " + cash(cost), i)),
          ),
        )
        .join("") +
      "</div>",
  );
}
function home() {
  const projects = p.projects
    .map((g) =>
      card(
        `<small>${g.done ? "Pronto para lançar" : g.progress / g.total < 0.3 ? "Pré-produção" : g.progress / g.total < 0.8 ? "Produção" : "Testes"} • ${w.platforms[g.platform]}</small><h2>${esc(g.title)}</h2><progress value="${g.progress}" max="${g.total}"></progress><p>${Math.floor((100 * g.progress) / g.total)}% · ${g.bugs} bugs · Hype ${g.hype}/4 · Polimento ${g.polish}/3</p><p>Investido ${cash(g.cost)}</p>${row((g.done ? primary("launch", "Lançar", g.id) : "") + (g.bugs || g.polish < 3 ? btn("qa", "QA • 6 mil", g.id) : "") + (g.hype < 4 ? btn("promo", "Divulgar • 15 mil", g.id) : ""))}`,
      ),
    )
    .join("");
  const mine = w.games.filter((g) => g.owner === room.id);
  return `<div class="split">${stack(`<section class="panel stack hero"><small>Em alta • ${w.genres[w.hot]} · ${8 - ((w.week - 1) % 8)} sem.</small><h1>${projects ? "Em produção" : "Seu estúdio"}</h1><p>${p.team.length} na equipe · Sede nível ${p.level + 1} · Engine v${p.engine + 1}</p>${row((p.projects.length < 1 + Math.floor(p.level / 2) ? primary("new", "＋ Desenvolver jogo") : "") + btn("help", "Como jogar"))}</section>` + projects + opportunity() + panel("Meus lançamentos", mine.map((g) => gameCard(g, "own")).join("") || "<p>Distribua 10 pontos de criação, produza e escolha o preço de estreia.</p>"))}${stack(
    panel("Resumo semanal", report()) +
      panel(
        "Radar da indústria",
        w.news
          .slice(0, 10)
          .map(
            ([n, msg]) =>
              '<div class="line"><small>' +
              date(n) +
              "</small><p>" +
              esc(msg) +
              "</p></div>",
          )
          .join(""),
      ),
  )}</div>`;
}
function report() {
  const r = p.report;
  return (
    (r
      ? `<h2 class="${r.sales + r.pass + r.work - r.cost < 0 ? "bad" : "accent"}">${cash(r.sales + r.pass + r.work - r.cost)}</h2><p>Vendas ${cash(r.sales)} · Pass ${cash(r.pass)}<br>Custos ${cash(r.cost)} · Serviços ${cash(r.work)}</p>`
      : "<p>Avance a semana para fechar o primeiro balanço.</p>") +
    (p.contract ? "<small>Contrato • " + p.contract + " semanas</small>" : "")
  );
}
function team() {
  const staff = (t, free) =>
    card(
      row(
        photo(t.i) +
          `<div><h3>${w.names[t.i]} • ${w.roles[t.role]}</h3><p>Nível ${t.skill} · ${cash(t.salary)}/sem.</p></div>`,
      ) +
        row(
          free
            ? btn("hire", "Contratar • " + cash(3 * t.salary), t.i)
            : (t.skill < 10
                ? btn(
                    "train",
                    "Treinar • " + cash(p.rooms.includes(5) ? 3750 : 7500),
                    t.i,
                  )
                : "") +
                (p.team.length > 1 ? btn("fire", "Dispensar", t.i) : ""),
        ),
    );
  return (
    '<div class="split">' +
    panel(
      "Equipe • " + p.team.length + "/" + (3 + 2 * p.level),
      "<p>Especialistas aceleram o trabalho e melhoram a nota. QA reduz bugs toda semana. Cada expansão abre duas vagas. Os níveis 3 e 5 permitem mais uma produção simultânea.</p>" +
        p.team.map((t) => staff(t, false)).join("") +
        (p.level < 4
          ? btn("expand", "Expandir sede • " + cash(65000 * (p.level + 1)))
          : ""),
    ) +
    panel(
      "Recrutamento",
      w.market.map((t) => staff(t, true)).join("") ||
        "<p>Sem candidatos livres.</p>",
    ) +
    "</div>"
  );
}
function lab() {
  return panel(
    "Laboratório • " + p.xp + " pontos",
    `<p>Ganhe ${p.team.length + 1 + (p.rooms.includes(0) ? 4 : 0)} pontos por semana e 15 por lançamento. Cada versão da engine dá +3 na nota de novos projetos. Recursos opcionais dão +2 cada e aumentam prazo e orçamento.</p>${card("<h2>Engine v" + (p.engine + 1) + "</h2>" + (p.engine < 4 ? btn("engine", "Evoluir • 30 PT + US$ 35 mil") : "Nível máximo"))}<div class="grid">${w.tech.map((t, i) => card("<h3>" + t + "</h3>" + (p.tech.includes(i) ? '<span class="accent">Disponível</span>' : btn("tech", "Pesquisar • 20 PT + US$ 10 mil", i)))).join("")}</div>`,
  );
}
function gameCard(g, mode) {
  const age = w.week - g.week;
  const licensed = p.pass?.ids.includes(g.id);
  let controls = "";
  if (mode === "own")
    controls = `<p>${g.review} · Resultado direto ${cash(g.income - g.cost)}</p>${row(btn("new", "Sequência", g.id) + (age < 26 ? (!g.port ? btn("port", "Port • 22 mil", g.id) : "") + (!g.patch ? btn("patch", "Patch • 9 mil", g.id) : "") + (!g.discount ? btn("sale", "Desconto de 30%", g.id) : "Promoção ativa") : ""))}`;
  if (mode === "pass")
    controls = btn(
      "license",
      licensed
        ? "Remover"
        : g.owner === room.id
          ? "Incluir grátis"
          : "Licenciar • " + cash(g.score * 500),
      g.id,
    );
  return card(
    row(
      `<div class="cover" style="background:linear-gradient(145deg,hsl(${g.genre * 36} 65% 55%),#302158)">${["♜", "✦", "♞", "▦", "☾", "⚑", "◆", "★", "✚", "◉"][g.genre]}</div><div class="grow"><small>${esc(g.studio)} • ${g.score}/100</small><h3>${esc(g.title)}</h3><p>${w.genres[g.genre]} · ${w.platforms[g.platform]} · ${cash(g.price)}</p></div>`,
    ) +
      `<span class="muted">${date(g.week)} · ${age >= 26 ? "Fora de venda" : num(g.units) + " un./sem."} · ${num(g.sold)} total</span>` +
      controls,
  );
}
function market() {
  return (
    '<div class="split">' +
    panel(
      "Mais vendidos • " + w.genres[w.hot] + " em alta",
      w.games
        .filter((g) => w.week - g.week < 26)
        .sort((a, b) => b.units - a.units)
        .map((g) => gameCard(g))
        .join(""),
    ) +
    stack(
      panel(
        "Próximas estreias",
        [...w.rivals]
          .sort((a, b) => a.next.week - b.next.week)
          .map((r) =>
            card(
              "<small>" +
                date(r.next.week) +
                " · " +
                r.name +
                "</small><h3>" +
                r.next.title +
                "</h3>" +
                w.genres[r.next.genre],
            ),
          )
          .join(""),
      ) +
        panel(
          "Jogo do ano",
          w.awards.map(esc).join("<br>") ||
            "Premiação na virada do ano • US$ 100 mil e 5 mil fãs.",
        ),
    ) +
    "</div>"
  );
}
function rivals() {
  return panel(
    "Ranking de estúdios",
    '<div class="grid">' +
      [...w.players, ...w.rivals]
        .sort((a, b) => b.fans - a.fans)
        .map((r, i) =>
          card(
            row(
              (r.next ? photo(r.face) : "") +
                '<div class="grow"><small>#' +
                (i + 1) +
                " • " +
                (r.next ? w.names[r.face] : "Jogador") +
                "</small><h2>" +
                esc(r.name) +
                "</h2></div>",
            ) +
              '<h3 class="accent">' +
              num(r.fans) +
              " fãs</h3>" +
              (r.next
                ? "<p>Especialidade • " +
                  w.genres[r.special] +
                  "<br>Em produção • " +
                  r.next.title +
                  "</p>"
                : num(r.subs) + " assinantes") +
              w.games
                .filter((g) => g.owner === r.id)
                .slice(0, 3)
                .map(
                  (g) =>
                    '<div class="line">' +
                    esc(g.title) +
                    " • " +
                    g.score +
                    "/100</div>",
                )
                .join(""),
          ),
        )
        .join("") +
      "</div>",
  );
}
function pass() {
  const a = p.pass;
  const info =
    "<p>Mensalidade dividida em 4 semanas. Custo de US$ 1.200 por semana mais US$ 2 mensais por assinante. Jogos recentes e bem avaliados atraem público. Inclusão reduz as vendas avulsas em 32%. Remover encerra a licença.</p>";
  if (!a)
    return panel(
      "Crie seu serviço de assinatura",
      info + primary("configure", "Fundar serviço • US$ 45 mil"),
    );
  return (
    '<div class="split">' +
    panel(
      esc(a.name),
      `<h2 class="accent">${num(a.subs)} assinantes</h2><p>${a.change >= 0 ? "+" : ""}${num(a.change)} na semana · Líquido ${cash(a.net)}</p>${btn("configure", "Ajustar plano • " + cash(a.price) + "/mês")}${info}<h3>Catálogo • ${a.ids.length}/12</h3>` +
        w.games
          .filter((g) => a.ids.includes(g.id))
          .map((g) => gameCard(g, "pass"))
          .join(""),
    ) +
    panel(
      "Disponíveis",
      w.games
        .filter((g) => !a.ids.includes(g.id))
        .map((g) => gameCard(g, "pass"))
        .join(""),
    ) +
    "</div>"
  );
}
function finance() {
  return (
    '<div class="split">' +
    panel(
      "Fluxo semanal",
      report() +
        "<p>Folha semanal • " +
        cash(p.team.reduce((n, t) => n + t.salary, 0)) +
        "<br>Sede • " +
        cash(1500 + p.level * 1200) +
        "<br>Dívida • " +
        cash(p.loan) +
        "</p><p>As lojas retêm 30% das vendas. O resumo semanal exclui compras e outras transações imediatas.</p>",
    ) +
    panel(
      "Financiamento",
      "<p>Crédito a 0,4% por semana.</p>" +
        btn("loan", p.loan ? "Quitar US$ 100 mil" : "Pedir US$ 100 mil") +
        "<p>Serviço externo • receba US$ 55 mil em quatro semanas. A produção perde 40% de velocidade durante o contrato.</p>" +
        (p.contract
          ? "Em andamento • " + p.contract + " sem."
          : btn("contract", "Aceitar contrato")),
    ) +
    "</div>"
  );
}
function project(id) {
  const original = w.games.find((a) => a.id === id);
  dialog(
    original ? "Sequência" : "Novo jogo",
    field(
      "Título",
      "title",
      original ? original.title.slice(0, 30) + " II" : "",
      'maxlength="35"',
    ) +
      select("Gênero", "genre", w.genres, original?.genre ?? w.hot) +
      select("Tema", "theme", w.themes, original?.theme) +
      select("Plataforma", "platform", [
        "PC",
        "Console • +4.500",
        "Portátil • +9 mil",
        "Mobile • +13.500",
      ]) +
      select(
        "Escopo",
        "scale",
        ["Indie • 30 mil", "AA • 110 mil", "AAA • 280 mil"].slice(
          0,
          p.level + 1,
        ),
      ) +
      '<small>Distribua 10 pontos</small><div class="grid" style="grid-template-columns:repeat(3,1fr)">' +
      [4, 3, 3]
        .map((x, i) =>
          number(w.roles[i], "f" + i, original?.focus[i] ?? x, 0, 10),
        )
        .join("") +
      "</div>" +
      p.tech
        .map(
          (i) =>
            '<label class="check"><input type="checkbox" name="features" value="' +
            i +
            '">' +
            w.tech[i] +
            " • 12 mil</label>",
        )
        .join("") +
      '<p id="estimate"></p><input type="hidden" name="id" value="' +
      id +
      '">',
    "new",
    "Iniciar produção",
  );
  modal.querySelector("form").oninput = estimate;
  estimate();
}
function estimate() {
  const d = new FormData(modal.querySelector("form")),
    scale = +d.get("scale") + 1,
    extra = d.getAll("features").length;
  const effort = 10 + p.team.reduce((n, t) => n + t.skill, 0) * 0.85;
  const points = [0, 1, 2].reduce((n, i) => n + Number(d.get("f" + i)), 0);
  document.querySelector("#estimate").textContent =
    points +
    "/10 pontos • " +
    cash(
      [0, 30000, 110000, 280000][scale] +
        4500 * d.get("platform") +
        extra * 12000,
    ) +
    " • " +
    Math.ceil((scale * 55 + 10 * extra) / effort) +
    " sem. com dedicação integral";
}
document.addEventListener("click", async (e) => {
  const b = e.target.closest("button[data-op]");
  if (!b) return;
  const { op } = b.dataset,
    id = Number(b.dataset.id);
  beep();
  if (op === "close") return modal.close();
  if (op === "help")
    return dialog(
      "Como jogar",
      "<h3>1. Escolha seu público</h3><p>Confira Mercado. O gênero em alta recebe 48% mais demanda. Estreias próximas do mesmo gênero disputam vendas.</p><h3>2. Desenvolva</h3><p>Combine tema e gênero. RPG valoriza roteiro, estratégia exige código. Distribua 10 pontos. Contrate especialistas e avance as semanas. Projetos simultâneos dividem a equipe.</p><h3>3. Publique</h3><p>Corrija bugs, divulgue e defina o preço. As vendas começam no próximo fechamento e duram 26 semanas. Use o retorno da crítica para criar sequências. Conquiste o jogo do ano ou crie sua assinatura.</p><h3>4. Jogue com amigos</h3><p>Compartilhe o convite antes de confirmar. Todos avançam juntos. Use Continuar no mesmo navegador para recuperar seu lugar.</p>",
    );
  if (op === "sound") {
    sound = !sound;
    localStorage.empireSound = sound ? "on" : "off";
    return menu();
  }
  if (op === "multi")
    return dialog(
      "Jogar online",
      "<p>De 2 a 4 estúdios no mesmo mercado.</p>" +
        primary("host", "Criar sala privada") +
        btn("join", "Entrar com código"),
    );
  if (["solo", "host", "join"].includes(op)) return setup(op);
  if (op === "resume")
    return dialog(
      "Continuar",
      saves
        .map((s, i) => btn("load", esc(s.name) + " • " + s.code, i))
        .join(""),
    );
  if (op === "load") return request("state", {}, saves[id]);
  if (op === "menu") return menu();
  if (op === "copy") {
    const url = location.origin + "/?sala=" + session.code;
    try {
      await navigator.clipboard.writeText(url);
      tell("Convite copiado!");
    } catch {
      dialog("Convite", field("Copie o link", "link", url, "readonly"));
    }
    return;
  }
  if (op === "ready")
    return request("ready", {
      ready: !room.players.find((a) => a.id === room.id).ready,
    });
  if (op === "leave") return request("leave");
  if (op === "tab") {
    tab = id;
    render();
    window.scrollTo(0, 0);
    return;
  }
  if (op === "new") return project(id);
  if (op === "launch") {
    const g = p.projects.find((a) => a.id === id);
    return dialog(
      "Publicar " + esc(g.title),
      "<p>" +
        g.bugs +
        " bugs • " +
        cash(g.cost) +
        " investidos. A loja cobra 30%. Preços altos reduzem a demanda.</p>" +
        number("Preço em US$", "price", [30, 45, 25, 12][g.platform], 5, 80) +
        '<input type="hidden" name="id" value="' +
        id +
        '">',
      "ship",
      "Lançar agora",
    );
  }
  if (op === "configure")
    return dialog(
      "Meu Pass",
      field(
        "Nome do serviço",
        "name",
        p.pass?.name || "Pixel Pass",
        'maxlength="25"',
      ) + number("Mensalidade em US$", "price", p.pass?.price || 12, 5, 40),
      "pass",
      p.pass ? "Salvar" : "Fundar por US$ 45 mil",
    );
  play(op, { id });
});
modal.addEventListener("submit", (e) => {
  e.preventDefault();
  const op = e.target.dataset.op,
    f = new FormData(e.target),
    d = Object.fromEntries(f);
  if (op === "join")
    return request(
      "join",
      { name: d.name },
      { code: d.code.trim().toUpperCase() },
    );
  if (["solo", "host"].includes(op))
    return request("create", {
      name: d.name,
      solo: op === "solo",
      seed: d.seed,
      difficulty: ["standard", "relaxed", "challenging"][d.difficulty],
    });
  if (op === "new")
    return play(op, {
      title: d.title,
      id: +d.id,
      genre: +d.genre,
      theme: +d.theme,
      platform: +d.platform,
      scale: +d.scale + 1,
      focus: [+d.f0, +d.f1, +d.f2],
      features: f.getAll("features").map(Number),
    });
  if (op)
    return play(op, { price: +d.price, id: Number(d.id) || 0, name: d.name });
});
menu();
if (/^[A-F0-9]{12}$/.test(invite)) {
  const prior = saves.find((s) => s.code === invite);
  if (prior) request("state", {}, prior);
  else setup("join");
}
setInterval(() => {
  if (session && room.mode === "multi" && !document.hidden && !busy)
    request("state");
}, 3500);
