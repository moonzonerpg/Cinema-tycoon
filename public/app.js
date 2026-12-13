/* Cinema Tycoon Online · Alpha 0.8 · The client renders server-owned game state. */
const $ = (id) => document.getElementById(id);
const APP = $("app");
const MODAL = $("modal");
const esc = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const number = (n) =>
  new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 }).format(
    Number(n) || 0,
  );
const compact = (n) =>
  new Intl.NumberFormat("pt-BR", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(Number(n) || 0);
const money = (n) =>
  `US$ ${new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 2 }).format(Number(n) || 0)} mi`;
const shortMoney = (n) =>
  `$${new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 }).format(Number(n) || 0)} mi`;
const initials = (name) =>
  String(name || "CT")
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
const uuid = () => crypto.randomUUID();
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const icons = {
  film: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 3v18M17 3v18M3 8h4m-4 8h4M17 8h4m-4 8h4M7 12h10"/>',
  aperture:
    '<circle cx="12" cy="12" r="9"/><path d="m12 3 5 9-5 9M4.2 7.5h10.4l5.2 9M4.2 16.5l5.2-9h10.4"/>',
  home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
  people:
    '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/><circle cx="9" cy="7" r="4"/>',
  chart: '<path d="M3 3v18h18M7 16v-4m5 4V7m5 9V4"/>',
  studio:
    '<path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-5h6v5M9 9h1m4 0h1m-6 3h1m4 0h1"/>',
  wallet:
    '<path d="M20 8V5a2 2 0 0 0-2-2H5a3 3 0 0 0 0 6h15v11H5a3 3 0 0 1-3-3V6m18 7h-5v4h5"/>',
  news: '<path d="M4 3h13v18H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm13 5h5v11a2 2 0 0 1-2 2h-3M6 7h7M6 11h7M6 15h3m3 0h1M6 18h7"/>',
  star: '<path d="m12 3 2.8 5.8 6.4.9-4.6 4.5 1.1 6.4-5.7-3-5.7 3 1.1-6.4L2.8 9.7l6.4-.9z"/>',
  arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  play: '<path d="m8 4 12 8-12 8z"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  calendar:
    '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18M8 15h2m4 0h2"/>',
  sound:
    '<path d="m11 4-6 5H2v6h3l6 5zM16 7a7 7 0 0 1 0 10m3-13a11 11 0 0 1 0 16"/>',
  mute: '<path d="m11 4-6 5H2v6h3l6 5zM16 9l6 6m-6 0 6-6"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 2-3 4m.1 3h.01"/>',
  exit: '<path d="M9 21H4V3h5m4 5 4 4-4 4m-5-4h13"/>',
  book: '<path d="M12 5c-3-2-6-2-10-1v16c4-1 7-1 10 1 3-2 6-2 10-1V4c-4-1-7-1-10 1Zm0 0v16"/>',
  spark:
    '<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5zM21 2v4m-2-2h4"/>',
  trophy:
    '<path d="M8 3h8v7a4 4 0 0 1-8 0V3Zm0 2H3v3a5 5 0 0 0 5 5m8-8h5v3a5 5 0 0 1-5 5M12 14v7M7 21h10"/>',
  megaphone: '<path d="m3 10 17-6v16L3 14v-4Zm4 5 2 6h4l-2-5M3 10H1v4h2"/>',
  heart:
    '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.9-8.6a5.5 5.5 0 0 0-.1-7.8Z"/>',
  chat: '<path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  share:
    '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.5 6.8-4M8.6 13.5l6.8 4"/>',
  globe:
    '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a17 17 0 0 1 0 18 17 17 0 0 1 0-18"/>',
  pen: '<path d="m16 3 5 5-12 12-6 1 1-6zM14 5l5 5"/>',
  crown: '<path d="m3 5 5 5 4-7 4 7 5-5-2 14H5zM5 22h14"/>',
  down: '<path d="M12 4v16m-6-6 6 6 6-6"/>',
  up: '<path d="M12 20V4m-6 6 6-6 6 6"/>',
  save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2ZM7 3v6h10V3M7 21v-8h10v8"/>',
  leaf: '<path d="M20 3C8 2 3 8 4 14c.5 4 6 7 10 4 5-3 6-9 6-15ZM4 21 16 8"/>',
  link: '<path d="M10 13a5 5 0 0 0 7 .5l3-3a5 5 0 0 0-7-7l-2 2m3 5a5 5 0 0 0-7-.5l-3 3a5 5 0 0 0 7 7l2-2"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V3H3v13h5"/>',
  target:
    '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  shield: '<path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6z"/>',
};
const icon = (name) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || icons.film}</svg>`;
const brand = () =>
  `<div class="brand"><div class="brand-mark">${icon("aperture")}</div><div class="brand-word">CINEMA TYCOON<small>O N L I N E</small></div></div>`;
const NAV = [
  ["office", "Escritório", "home"],
  ["projects", "Produções", "film"],
  ["talent", "Pessoas", "people"],
  ["industry", "Indústria", "globe"],
  ["press", "Imprensa", "news"],
  ["studio", "Estúdio", "studio"],
  ["finance", "Finanças", "wallet"],
];
const PHOTOS = {
  Ação: "photo-1519608487953-e999c86e7455",
  Drama: "photo-1518837695005-2083093ee35b",
  Comédia: "photo-1513151233558-d860c5398176",
  Terror: "photo-1518709268805-4e9042af9f23",
  Animação: "photo-1473448912268-2022ce9509d8",
  "Ficção científica": "photo-1446776811953-b23d57bd21aa",
  Fantasia: "photo-1441974231531-c6227db76b6e",
  Romance: "photo-1518621736915-f3b1c41bfd00",
  Suspense: "photo-1519501025264-65ba15a82390",
};
const posterUrl = (genre) =>
  `/images/poster-${{ Ação: "action", Drama: "drama", Comédia: "comedy", Terror: "horror", Animação: "animation", "Ficção científica": "scifi", Fantasia: "fantasy", Romance: "romance", Suspense: "thriller" }[genre] || "drama"}.jpg`;
const image = (url, alt, cls = "", priority = false) =>
  `<img class="${cls}" src="${esc(url)}" alt="${esc(alt)}" ${priority ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" referrerpolicy="no-referrer">`;
const portrait = (t, large = false) => {
  const match = String(t.portrait || "").match(
    /portraits\/(men|women)\/(\d+)\.jpg/,
  );
  const src = match
    ? `/images/portrait-${match[1]}-${match[2]}.jpg`
    : t.portrait;
  return `<div class="portrait ${large ? "large" : ""}"><span aria-hidden="true">${esc(initials(t.name))}</span>${src ? image(src, `Retrato ilustrativo de ${t.name}`) : ""}</div>`;
};
const option = (value, label, selected) =>
  `<option value="${esc(value)}" ${String(value) === String(selected) ? "selected" : ""}>${esc(label ?? value)}</option>`;
const options = (arr, selected) =>
  arr
    .map((v) =>
      typeof v === "object"
        ? option(v.value ?? v.id, v.label ?? v.name, selected)
        : option(v, v, selected),
    )
    .join("");
const button = (
  action,
  label,
  { id = "", cls = "", disabled = false, ico = "", attrs = "" } = {},
) =>
  `<button type="button" class="btn ${cls}" data-action="${esc(action)}" ${id ? `data-id="${esc(id)}"` : ""} ${disabled ? "disabled" : ""} ${attrs}>${ico ? icon(ico) : ""}${esc(label)}</button>`;
const textButton = (action, label, id = "") =>
  `<button type="button" class="text-btn" data-action="${esc(action)}" ${id ? `data-id="${esc(id)}"` : ""}>${esc(label)}${icon("arrow")}</button>`;
const progress = (n, cls = "") =>
  `<div class="progress ${cls}" role="progressbar" aria-valuenow="${Math.round(clamp(Number(n) || 0, 0, 100))}" aria-valuemin="0" aria-valuemax="100"><i style="width:${clamp(Number(n) || 0, 0, 100)}%"></i></div>`;
const empty = (title, text, action = "", label = "") =>
  `<div class="empty">${icon("film")}<h3>${esc(title)}</h3><p>${esc(text)}</p>${action ? button(action, label, { ico: "plus" }) : ""}</div>`;
const isActive = (f) =>
  ["Desenvolvimento", "Filmagem", "Pós-produção"].includes(f.stage);
const isReleased = (f) =>
  ["Em cartaz", "Encerrado", "Streaming"].includes(f.stage);
const stageColor = (stage) =>
  stage === "Pronto"
    ? "gold"
    : stage === "Em cartaz"
      ? "green"
      : stage === "Streaming"
        ? "blue"
        : "";
const stagePill = (f) =>
  `<span class="pill ${stageColor(f.stage)}">${f.stage === "Em cartaz" ? '<span class="dot"></span>' : ""}${esc(f.stage)}</span>`;
const projectProgress = (f) =>
  f.remaining > 0
    ? Math.max(5, 100 * (1 - f.remaining / Math.max(1, f.duration)))
    : 100;
const dateLabel = (week) =>
  `Semana ${Number(week) + 1} · Ano ${Math.floor(Number(week) / 52) + 1}`;
const weekLabel = (week) => `S${Number(week) + 1}`;
const state = {
  session: null,
  response: null,
  view: "office",
  busy: false,
  polling: false,
  menu: true,
  projectFilter: "active",
  talentRole: "Todos",
  talentSearch: "",
  talentProject: "",
  industryTab: "market",
  seenWeek: null,
  pendingRender: false,
  formDirty: false,
};
let modalState = null,
  focusBeforeModal = null,
  toastTimer = null,
  audioContext = null;
let muted = safeGet("cinema-muted") === "true";
function safeGet(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function safeSet(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {}
}
function savedSessions() {
  try {
    return JSON.parse(safeGet("cinema-sessions") || "[]").filter(
      (s) => s?.code && s?.secret && s?.id,
    );
  } catch {
    return [];
  }
}
function validSession(s) {
  return (
    s &&
    /^[A-F0-9]{12}$/.test(s.code) &&
    typeof s.secret === "string" &&
    typeof s.id === "string"
  );
}
function saveSession() {
  if (!state.session) return;
  const mine = state.response?.players?.find((p) => p.id === state.session.id);
  state.session = {
    ...state.session,
    name: mine?.studio || mine?.name || "Partida salva",
    week: state.response?.sim?.week ?? 0,
    mode: state.response?.mode,
    updated: Date.now(),
  };
  safeSet("cinema-session", JSON.stringify(state.session));
  const all = savedSessions().filter(
    (s) => !(s.code === state.session.code && s.id === state.session.id),
  );
  all.unshift(state.session);
  safeSet("cinema-sessions", JSON.stringify(all.slice(0, 20)));
}
const sim = () => state.response?.sim;
const me = () => sim()?.me;
const myPlayer = () =>
  state.response?.players?.find((p) => p.id === state.session?.id);
const film = (id) => me()?.projects?.find((f) => f.id === id);
function sound(type = "click") {
  if (muted) return;
  try {
    audioContext ??= new (window.AudioContext || window.webkitAudioContext)();
    audioContext.resume().catch(() => {});
    const notes =
      type === "success"
        ? [392, 494, 587]
        : type === "week"
          ? [293, 392, 494, 587]
          : type === "error"
            ? [180, 140]
            : [430];
    notes.forEach((freq, i) => {
      const osc = audioContext.createOscillator(),
        gain = audioContext.createGain(),
        start = audioContext.currentTime + i * 0.07;
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(
        type === "click" ? 0.018 : 0.028,
        start + 0.008,
      );
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.13);
      osc.connect(gain).connect(audioContext.destination);
      osc.start(start);
      osc.stop(start + 0.15);
    });
  } catch {}
}
function toast(message) {
  clearTimeout(toastTimer);
  $("toast").innerHTML = `${icon("check")}${esc(message)}`;
  $("toast").hidden = false;
  toastTimer = setTimeout(() => ($("toast").hidden = true), 4200);
}
function showError(error, local = false) {
  const message =
    typeof error === "string"
      ? error
      : error.message || "Não foi possível concluir. Tente novamente.";
  sound("error");
  if (local && MODAL.open) {
    const box = $("modal-error");
    if (box) {
      box.hidden = false;
      box.textContent = message;
      box.scrollIntoView({ block: "nearest" });
      return;
    }
  }
  $("error-text").textContent = message;
  $("error-banner").hidden = false;
}
$("dismiss-error").onclick = () => ($("error-banner").hidden = true);
function busyUI(value) {
  state.busy = value;
  document.querySelector(".busy-indicator")?.remove();
  if (value) {
    const indicator = document.createElement("div");
    indicator.className = "busy-indicator";
    indicator.setAttribute("aria-label", "Salvando ação");
    document.body.append(indicator);
  }
  document.querySelectorAll("[data-server-action]").forEach((b) => {
    if (value) {
      b.dataset.wasDisabled = b.disabled ? "true" : "false";
      b.disabled = true;
    } else if (b.dataset.wasDisabled) {
      b.disabled = b.dataset.wasDisabled === "true";
      delete b.dataset.wasDisabled;
    }
  });
}
async function api(path, data) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25000);
  try {
    const r = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
      signal: controller.signal,
    });
    let d;
    try {
      d = await r.json();
    } catch {
      throw Error(
        "O servidor não respondeu como esperado. Sua partida continua salva.",
      );
    }
    if (!r.ok) throw Error(d.error || "Não foi possível concluir essa ação.");
    return d;
  } catch (e) {
    if (e.name === "AbortError")
      throw Error(
        "A conexão demorou. Atualize a partida antes de repetir a ação.",
      );
    if (e instanceof TypeError)
      throw Error(
        "Sem conexão com o estúdio. Confira a internet e tente novamente.",
      );
    throw e;
  } finally {
    clearTimeout(timeout);
  }
}
function acceptResponse(d, force = false) {
  if (!d) return;
  const old = state.response;
  if (!force && old && d.revision != null && old.revision === d.revision)
    return;
  if (
    old &&
    Number.isFinite(old.revision) &&
    Number.isFinite(d.revision) &&
    d.revision < old.revision
  )
    return;
  state.response = d;
  state.menu = false;
  saveSession();
  if (old?.sim && d.sim && d.sim.week > old.sim.week) sound("week");
  const editing =
    MODAL.open ||
    state.formDirty ||
    ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName);
  if (!force && editing) {
    state.pendingRender = true;
    updateHeader();
    return;
  }
  state.pendingRender = false;
  if (force) state.formDirty = false;
  renderApp();
}
async function mutation(
  path,
  data,
  { message = "", close = false, local = false } = {},
) {
  if (state.busy) return null;
  busyUI(true);
  try {
    const d = await api(path, { ...data, requestId: uuid() });
    if (close) closeModal();
    if (d.players) acceptResponse(d, true);
    if (message) toast(message);
    sound("success");
    return d;
  } catch (e) {
    showError(e, local);
    return null;
  } finally {
    busyUI(false);
  }
}
async function play(op, args = {}, opts = {}) {
  if (!state.session || !sim()) return null;
  return mutation(
    `/api/room/${state.session.code}/play`,
    { secret: state.session.secret, week: sim().week, op, ...args },
    opts,
  );
}
async function refresh(force = false) {
  if (!state.session || state.polling || state.busy) return;
  const requestedSession = { ...state.session };
  const stillCurrent = () =>
    state.session &&
    state.session.code === requestedSession.code &&
    state.session.id === requestedSession.id &&
    state.session.secret === requestedSession.secret;
  state.polling = true;
  try {
    const d = await api(`/api/room/${requestedSession.code}/state`, {
      secret: requestedSession.secret,
    });
    if (stillCurrent()) acceptResponse(d, force);
  } catch (e) {
    if (stillCurrent()) {
      if (force) showError(e);
      const connection = $("connection");
      if (connection) connection.innerHTML = "Reconectando…";
    }
  } finally {
    state.polling = false;
  }
}
async function resumeSession(session) {
  if (!validSession(session)) {
    showError("Essa sessão não está disponível neste navegador.");
    return;
  }
  state.session = session;
  state.response = null;
  state.menu = false;
  state.view = "office";
  await refresh(true);
}
function nextDecision() {
  const s = sim(),
    p = me();
  if (!s || !p) return null;
  if (p.event)
    return {
      icon: "spark",
      title: p.event.title || "Uma decisão chegou à sua mesa",
      text: p.event.description || p.event.text,
      action: "event",
      label: "Tomar decisão",
    };
  const ready = p.projects.find((f) => f.stage === "Pronto");
  if (ready)
    return {
      icon: "film",
      title: `${ready.title} está pronto.`,
      text:
        ready.kind === "Série"
          ? "Compare as propostas de streaming e escolha o próximo lar da sua série."
          : "Escolha a distribuição e a data. A estreia também faz parte da estratégia.",
      action: "film",
      id: ready.id,
      label: "Preparar estreia",
    };
  const dev = p.projects.find(
    (f) => f.stage === "Desenvolvimento" && (f.team?.length || 0) < 3,
  );
  if (dev)
    return {
      icon: "people",
      title: "Uma boa história precisa das pessoas certas.",
      text: `${dev.title}: negocie com direção, elenco e roteiro antes de começar as filmagens.`,
      action: "project-talents",
      id: dev.id,
      label: "Encontrar equipe",
    };
  const phase = p.projects.find((f) => isActive(f) && !f.stageFocus?.[f.stage]);
  if (phase)
    return {
      icon: "target",
      title: `Decida o foco de ${phase.title}.`,
      text: "Cada etapa tem prioridades próprias. Sua escolha muda o resultado do filme.",
      action: "phase",
      id: phase.id,
      label: "Direcionar produção",
    };
  if (!p.projects.some((f) => isActive(f)))
    return {
      icon: "pen",
      title: p.projects.length
        ? "Qual vai ser a sua próxima história?"
        : "Seu primeiro filme começa aqui.",
      text: "Combine cenário, protagonista, conflito, tom e desfecho. Descubra o que funciona com o seu público.",
      action: "new-project",
      label: "Criar produção",
    };
  return {
    icon: "calendar",
    title: "Seu estúdio está em movimento.",
    text: "Confira o calendário dos concorrentes, prepare a campanha e avance a semana quando terminar.",
    action: "nav",
    id: "industry",
    label: "Ver a indústria",
  };
}
function renderEntry() {
  const saves = savedSessions();
  APP.innerHTML = `<main class="entry-shell" id="main-content"><section class="entry-visual">${image("/images/cinema.jpg", "Sala de cinema preparada para uma estreia", "", true)}${brand()}<div class="entry-story"><span class="eyebrow gold">A indústria viva · Alpha 0.8</span><h1>Toda grande<br>história começa<br>com uma aposta.</h1><p>O próximo sucesso de bilheteria. Um clássico incompreendido. Seu estúdio, suas escolhas, seu legado.</p><div class="entry-features"><span>${icon("film")}Histórias originais</span><span>${icon("people")}Solo ou com amigos</span><span>${icon("globe")}Uma indústria viva</span></div></div></section><section class="entry-form-wrap"><span class="eyebrow">Sente-se na cadeira de produtor</span><h2>O cinema é seu.</h2><p>Contrate pessoas, crie filmes e dispute um público que nunca para de mudar.</p>${
    saves.length
      ? `<div class="stack" style="gap:9px;margin-bottom:23px"><div class="vault-heading"><h3>Continuar de onde parou</h3>${saves.length > 2 ? textButton("saves", "Todas as partidas") : ""}</div>${saves
          .slice(0, 2)
          .map(
            (s, i) =>
              `<div class="save-row"><div class="studio-monogram">${esc(initials(s.name))}</div><div class="grow"><strong>${esc(s.name)}</strong><small>${s.mode === "solo" ? "Solo" : "Sala privada"} · ${dateLabel(s.week || 0)}</small></div>${button("resume", "Continuar", { id: String(i), cls: "small secondary", ico: "play" })}</div>`,
          )
          .join(
            "",
          )}</div><div class="entry-divider">Ou comece uma nova história</div>`
      : ""
  }<form id="new-game-form" class="stack"><div class="field"><label for="player-name">Como podemos chamar você?</label><input id="player-name" name="name" maxlength="32" autocomplete="nickname" placeholder="Seu nome" required value="${esc(safeGet("cinema-player-name") || "")}"></div><div class="form-row"><div class="field"><label for="difficulty">Ritmo da campanha</label><select id="difficulty" name="difficulty"><option value="standard">Carreira · equilibrada</option><option value="relaxed">Criativo · mais tranquilo</option><option value="challenging">Magnata · desafiador</option></select></div><div class="field"><label for="campaign-seed">Código do universo <span class="muted">(opcional)</span></label><input id="campaign-seed" name="seed" maxlength="32" placeholder="Aleatório a cada partida"><small>Mesmo código, mesmo mercado inicial.</small></div></div><button type="submit" class="btn full" data-server-action>${icon("play")}Começar carreira solo</button><div class="form-row">${button("create-multi", "Criar sala para amigos", { cls: "secondary", ico: "people", attrs: "data-server-action" })}${button("join-dialog", "Entrar com código", { cls: "ghost", ico: "link" })}</div></form><p class="entry-legal">Até 4 jogadores por sala. A partida fica salva automaticamente. Você pode voltar a campanhas anteriores neste navegador.<br>Rivais, pessoas, críticas e publicações fazem parte da simulação.</p><div class="row between divider" style="margin-top:18px"><small class="muted tiny">MOON · CINEMA TYCOON ONLINE</small><button class="text-btn" data-action="credits">Créditos e imagens</button></div></section></main>`;
}
function renderLobby() {
  const d = state.response;
  APP.innerHTML = `<main id="main-content" class="lobby-wrap">${brand()}<div class="page-title"><div><span class="eyebrow">Sala privada · Até 4 estúdios</span><h1>O mercado vai abrir.</h1><p>Convide seus amigos. A partida começa quando todos estiverem prontos.</p></div></div><section class="panel"><div class="row between"><div><span class="eyebrow" style="margin-bottom:9px">Código de convite</span><div class="lobby-code">${esc(state.session.code)}</div></div>${button("copy-code", "Copiar", { cls: "secondary small", ico: "copy" })}</div><hr><div>${d.players.map((p) => `<div class="lobby-player"><div class="studio-monogram">${esc(initials(p.name))}</div><div><h3>${esc(p.name)} ${p.id === state.session.id ? '<span class="muted">(você)</span>' : ""}</h3><small>${p.id === d.host ? "Anfitrião" : "Produtor convidado"}</small></div><span class="pill ${p.ready ? "green" : ""}">${p.ready ? "Pronto para começar" : "Escolhendo a pipoca"}</span></div>`).join("")}</div><div class="field-note" style="margin:20px 0">${d.players.length < 2 ? "Aguarde pelo menos mais um jogador para iniciar. Para jogar sozinho, volte ao menu e comece uma carreira solo." : "Quando todos marcarem “Estou pronto”, cada jogador poderá fundar seu estúdio."}</div><div class="row">${button("ready", myPlayer()?.ready ? "Cancelar pronto" : "Estou pronto", { cls: "grow", ico: "check", attrs: "data-server-action" })}${button("leave", "Sair da sala", { cls: "ghost", attrs: "data-server-action" })}</div></section><div class="footer-note"><span>Compartilhe apenas o código da sala.</span><span>Conectado · ${d.players.length}/4 jogadores</span></div></main>`;
}
function renderFounding() {
  const origins = sim()?.origins || [
    {
      id: "independent",
      name: "Independente",
      description:
        "Um estúdio enxuto, com espaço para encontrar sua própria voz.",
    },
    {
      id: "commercial",
      name: "Comercial",
      description:
        "Pense grande, construa audiência e transforme suas histórias em eventos.",
    },
    {
      id: "auteur",
      name: "Autoral",
      description: "Aposte em identidade criativa, pesquisa e prestígio.",
    },
  ];
  APP.innerHTML = `<main id="main-content" class="founding">${brand()}<span class="eyebrow gold">Capítulo um · A primeira aposta</span><h1>Que estúdio você quer construir?</h1><p class="subtext">A sua origem muda o ponto de partida. O resto da história é com você.</p><form id="studio-form"><div class="field"><label for="studio-name">Nome do seu estúdio</label><input id="studio-name" name="studio" maxlength="50" required placeholder="Ex.: MONY Studios" autofocus></div><div class="origin-grid">${origins.map((o, i) => `<label class="origin"><input type="radio" name="origin" value="${esc(o.id)}" ${i === 0 ? "checked" : ""}>${icon(["leaf", "megaphone", "pen"][i] || "film")}<h3>${esc(o.name)}</h3><p>${esc(o.description)}${o.startingCash != null ? `<br><strong class="gold">${money(o.startingCash)} de caixa inicial</strong>` : ""}${Array.isArray(o.perks) ? `<br>${o.perks.map(esc).join(" · ")}` : ""}</p></label>`).join("")}</div><div class="field-note">Você começa com espaço para produzir e aprender. As descobertas dos seus filmes e as decisões do estúdio vão abrir novas possibilidades.</div><button type="submit" class="btn full" style="margin-top:24px" data-server-action>${icon("aperture")}Fundar meu estúdio</button></form><div class="row between" style="margin-top:22px">${textButton("menu", "Voltar ao menu")}<small class="muted">${state.response.mode === "solo" ? "Carreira solo" : "Sala " + esc(state.session.code)}</small></div></main>`;
}
function footer() {
  return `<footer class="footer-note"><span>Seu estúdio é salvo automaticamente · ${esc(sim()?.campaign?.seed || "Universo próprio")}</span><button class="text-btn" data-action="credits">Fotos, créditos e versão 0.8</button></footer>`;
}
function renderApp() {
  if (state.menu || !state.response) {
    renderEntry();
    return;
  }
  if (!state.response.started) {
    renderLobby();
    return;
  }
  if (!myPlayer()?.studio) {
    renderFounding();
    return;
  }
  const p = me(),
    s = sim(),
    name = myPlayer().studio;
  APP.innerHTML = `<div class="app-shell"><aside class="sidebar" aria-label="Navegação principal">${brand()}<div class="studio-badge"><div class="studio-monogram">${esc(initials(name))}</div><div><strong title="${esc(name)}">${esc(name)}</strong><small>${esc(s.upgrades?.[p.level]?.name || "Estúdio independente")}</small></div></div><div class="nav-label">SUA CARREIRA</div><nav class="nav-list">${NAV.map(([id, label, ico]) => `<button class="nav-btn ${state.view === id ? "active" : ""}" data-action="nav" data-id="${id}" aria-label="${label}" ${state.view === id ? 'aria-current="page"' : ""}>${icon(ico)}<span>${label}</span>${id === "projects" && p.projects.filter(isActive).length ? `<span class="count">${p.projects.filter(isActive).length}</span>` : ""}</button>`).join("")}</nav><div class="sidebar-bottom"><div class="side-note">${icon("spark")}<span>Grandes histórias começam com escolhas. E nem todas vão dar certo.</span></div><nav class="nav-list"><button class="nav-btn" data-action="help">${icon("help")}<span>Guia do produtor</span></button><button class="nav-btn" data-action="menu">${icon("exit")}<span>Minhas partidas</span></button></nav><div class="campaign-info">A INDÚSTRIA VIVA<br>Alpha 0.8 · ${state.response.mode === "solo" ? "Carreira solo" : `${state.response.players.length} estúdios online`}</div></div></aside><div class="main-shell"><header class="topbar"><div class="mobile-brand">${brand()}</div><div class="topbar-title"><span>Cinema Tycoon</span><span>/</span><strong>${esc(NAV.find((v) => v[0] === state.view)?.[1] || "Escritório")}</strong></div><div class="topbar-actions"><span class="connection" id="connection"><span class="dot"></span>${state.response.mode === "solo" ? "Partida salva" : "Sala " + esc(state.session.code)}</span><button class="icon-btn" data-action="sound" title="${muted ? "Ativar sons" : "Silenciar sons"}" aria-label="${muted ? "Ativar sons" : "Silenciar sons"}">${icon(muted ? "mute" : "sound")}</button><button class="icon-btn desktop-action" data-action="help" title="Guia do produtor" aria-label="Guia do produtor">${icon("help")}</button><button class="icon-btn" data-action="menu" title="Minhas partidas" aria-label="Minhas partidas">${icon("save")}</button><div class="week-control"><div><small>ANO ${Math.floor(s.week / 52) + 1}</small><strong id="week-label">SEMANA ${s.week + 1}</strong></div>${button("vote", p.voted ? "Desmarcar" : state.response.mode === "solo" ? "Avançar semana" : "Pronto", { ico: p.voted ? "close" : "arrow", attrs: 'id="week-button" data-server-action' })}</div></div></header><div class="metrics" id="header-metrics">${headerMetrics()}</div><main class="main-content" id="main-content" tabindex="-1"><div id="page-content" class="page-content">${renderPage()}</div>${footer()}</main></div></div>`;
}
function headerMetrics() {
  const p = me(),
    s = sim();
  if (!p) return "";
  return `<div class="metric"><div class="metric-label">${icon("wallet")}Caixa do estúdio</div><strong class="${p.cash < 0 ? "negative" : ""}">${shortMoney(p.cash)}</strong><span class="metric-note">${p.debt ? `${shortMoney(p.debt)} em crédito` : "Dinheiro disponível"}</span></div><div class="metric"><div class="metric-label">${icon("heart")}Comunidade</div><strong>${compact(p.fans)}</strong><span class="metric-note">Fãs do estúdio</span></div><div class="metric"><div class="metric-label">${icon("star")}Reputação</div><strong>${Math.round(p.rep)}<small>/100</small></strong><span class="metric-note">Sua imagem na indústria</span></div><div class="metric"><div class="metric-label">${icon("book")}Pesquisa</div><strong>${number(p.rp)}<small>RP</small></strong><span class="metric-note">${s.upgrades?.[p.level + 1] ? `${number(p.xp)} XP de experiência` : "Estúdio no nível máximo"}</span></div>`;
}
function updateHeader() {
  const el = $("header-metrics");
  if (el) el.innerHTML = headerMetrics();
  if ($("week-label")) $("week-label").textContent = `SEMANA ${sim().week + 1}`;
}
function navigate(view) {
  if (!NAV.some((n) => n[0] === view)) return;
  closeModal();
  state.view = view;
  state.pendingRender = false;
  state.formDirty = false;
  renderApp();
  window.scrollTo({ top: 0, behavior: "instant" });
}
function renderPage() {
  switch (state.view) {
    case "office":
      return renderOffice();
    case "projects":
      return renderProjects();
    case "talent":
      return renderTalent();
    case "industry":
      return renderIndustry();
    case "press":
      return renderPress();
    case "studio":
      return renderStudio();
    case "finance":
      return renderFinance();
    default:
      return renderOffice();
  }
}
function pageTitle(eyebrow, title, subtitle, action = "") {
  return `<div class="page-title"><div><span class="eyebrow">${esc(eyebrow)}</span><h1>${esc(title)}</h1><p>${esc(subtitle)}</p></div>${action}</div>`;
}
function filmArt(f) {
  return `<div class="film-art">${image(posterUrl(f.genre), `Imagem de ambientação para ${f.title}`)}<span class="poster-label">${esc(f.kind || "Filme")} · ${esc(f.genre)}</span>${f.critic ? `<span class="poster-score" title="Nota da crítica">${f.critic}</span>` : ""}<div class="poster-copy"><small>${esc(myPlayer()?.studio || "Uma produção original")}</small><h3>${esc(f.title)}</h3><p>${esc(f.tags?.slice(0, 3).join(" · ") || f.genre)}</p></div></div>`;
}
function projectRow(f) {
  return `<div class="project-row">${image(posterUrl(f.genre), "", "mini-poster")}<div class="project-info"><h3>${esc(f.title)}</h3><p>${esc(f.genre)} · ${esc(f.kind)}${f.scheduledWeek != null ? ` · Agendado S${f.scheduledWeek + 1}` : f.releaseWeek != null ? ` · Estreou S${f.releaseWeek + 1}` : ""}</p>${progress(projectProgress(f), isReleased(f) ? "green" : "")}</div><div class="row-status">${stagePill(f)}<small>${f.remaining > 0 ? `${f.remaining} semana${f.remaining === 1 ? "" : "s"} restante${f.remaining === 1 ? "" : "s"}` : f.gross ? `${shortMoney(f.gross)} mundial` : "Aguardando sua decisão"}</small>${textButton("film", "Abrir produção", f.id)}</div></div>`;
}
function renderOffice() {
  const s = sim(),
    p = me(),
    active = p.projects.filter(
      (f) => !["Encerrado", "Streaming"].includes(f.stage),
    ),
    decision = nextDecision(),
    report = p.weeklyReport;
  const trends = [...(s.market?.trends || [])]
    .sort((a, b) => b.demand - a.demand)
    .slice(0, 3);
  const featured = active.find((f) => f.stage === "Em cartaz") || active[0];
  const season =
    typeof s.market?.season === "object"
      ? s.market.season.name
      : s.market?.season;
  return `${pageTitle("Seu estúdio, sua história", `Boa sessão, ${myPlayer().name.split(" ")[0]}.`, "As decisões de hoje podem mudar a próxima temporada.", `<div class="dashboard-season">${icon("calendar")}${esc(season || dateLabel(s.week))}</div>`)}${p.voted ? `<div class="warning-box">Sua semana está confirmada. As decisões ficam pausadas até os outros estúdios terminarem. ${textButton("vote", "Voltar às decisões")}</div>` : ""}<section class="hero">${image("/images/studio.jpg", "Bastidores de uma produção cinematográfica", "hero-photo", true)}<div class="hero-copy"><span class="eyebrow">${icon("aperture")} ${featured ? "EM DESTAQUE NO SEU ESTÚDIO" : "O PRIMEIRO CAPÍTULO É SEU"}</span><h2>${featured ? esc(featured.title) : "Dê vida à sua<br>próxima grande ideia."}</h2><p>${featured ? `${esc(featured.genre)} · ${esc(featured.stage)}. ${featured.tags ? esc(featured.tags.slice(0, 3).join(", ")) + "." : "Uma história esperando a sua direção."}` : "De uma combinação improvável a um fenômeno cultural. Toda produção carrega a sua assinatura."}</p><div class="hero-bottom">${button(featured ? "film" : "new-project", featured ? "Entrar na produção" : "Criar meu primeiro filme", { id: featured?.id, ico: featured ? "arrow" : "plus" })}<small>${featured ? `${featured.team?.length || 0} profissionais · ${shortMoney(featured.budget)} de produção` : "Ideia → produção → estreia → legado"}</small></div></div><div class="hero-corner"><small>ESTÚDIO EM ATIVIDADE</small><strong>${esc(s.upgrades?.[p.level]?.name || "Independente")}</strong></div></section>${decision ? `<div class="decision"><div class="decision-icon">${icon(decision.icon)}</div><div class="grow"><h3>${esc(decision.title)}</h3><p>${esc(decision.text)}</p></div>${button(decision.action, decision.label, { id: decision.id, cls: "secondary small" })}</div>` : ""}${report && report.week > 0 ? `<div class="report-strip">${icon("news")}<div class="grow"><h3>${esc(report.title || `O que aconteceu na semana ${report.week + 1}`)}</h3><p>${esc(report.items?.[0]?.text || "A semana fechou. Confira os resultados e as próximas oportunidades.")}</p></div>${textButton("weekly-report", "Ler o fechamento")}</div>` : ""}<div class="content-grid"><section class="panel"><div class="panel-header"><div><span class="eyebrow">Silêncio no set</span><h2>Suas produções</h2></div>${textButton("nav", "Ver todas", "projects")}</div>${active.length ? active.slice(0, 4).map(projectRow).join("") : empty("Seu próximo filme ainda não existe.", "Crie uma ideia, encontre o elenco e descubra até onde ela pode chegar.", "new-project", "Criar produção")}</section><section class="panel"><div class="panel-header"><div><span class="eyebrow">Além dos seus portões</span><h2>O pulso da indústria</h2></div>${icon("globe")}</div>${newsList(s.news.slice(0, 4))}${!s.news.length ? '<p class="subtext">Os estúdios estão preparando suas próximas apostas. Avance a semana para acompanhar a indústria.</p>' : ""}<div class="divider" style="margin-top:17px">${textButton("nav", "Acompanhar concorrentes", "industry")}</div></section></div><div class="content-grid section-gap"><section class="panel"><div class="panel-header"><div><span class="eyebrow">O que o público procura</span><h2>Oportunidades da temporada</h2></div>${textButton("nav", "Explorar", "industry")}</div><div class="grid-3">${trends.map(trendCard).join("") || '<p class="subtext">As primeiras tendências aparecem com a movimentação do mercado.</p>'}</div><p class="subtext" style="font-size:10px;margin-top:15px">A procura favorece a estreia. Saturação alta significa mais disputa pelo mesmo público.</p></section><section class="panel"><div class="panel-header"><div><span class="eyebrow">Uma carreira para lembrar</span><h2>Seu próximo marco</h2></div>${icon("trophy")}</div>${objectivesHTML((p.objectives || s.objectives || []).filter((o) => !o.completed).slice(0, 2)) || '<p class="subtext">Lance seu primeiro filme para começar a construir o legado do estúdio.</p>'}</section></div>`;
}
function newsList(items) {
  return items
    .map(
      (n) =>
        `<div class="news-item"><div class="news-icon">${icon(n.type === "award" ? "trophy" : n.type === "release" ? "film" : "news")}</div><div><p>${esc(n.text || n.title)}</p><small>${dateLabel(n.week)}</small></div></div>`,
    )
    .join("");
}
function trendCard(t) {
  const demand = Number(t.demand) || 1;
  return `<div class="market-card"><div class="row between"><strong>${esc(t.genre)}</strong><span class="pill ${demand >= 1.1 ? "green" : demand < 0.9 ? "red" : ""}">${esc(t.label || (demand >= 1.1 ? "Em alta" : demand < 0.9 ? "Em baixa" : "Estável"))}</span></div><div class="demand ${demand < 0.9 ? "negative" : ""}">${demand.toFixed(2).replace(".", ",")}×</div><small>procura do público</small>${progress(t.saturation || 0)}<div class="row between" style="margin:7px 0 0"><small>Saturação</small><small>${Math.round(t.saturation || 0)}%</small></div></div>`;
}
function objectivesHTML(arr) {
  return arr
    .map(
      (o) =>
        `<div class="objective"><div class="row between"><h4>${o.completed ? "✓ " : ""}${esc(o.title)}</h4><small>${o.completed ? "Concluído" : `${number(o.progress)} / ${number(o.target)}`}</small></div><p>${esc(o.description)}</p>${progress(o.target ? (o.progress / o.target) * 100 : o.completed ? 100 : 0, o.completed ? "green" : "")}${
          o.reward
            ? `<small style="display:block;margin-top:7px">Recompensa: ${esc(
                typeof o.reward === "object"
                  ? Object.entries(o.reward)
                      .map(([k, v]) => `${v} ${k}`)
                      .join(" · ")
                  : o.reward,
              )}</small>`
            : ""
        }</div>`,
    )
    .join("");
}
function renderProjects() {
  const p = me();
  const list = p.projects
    .filter(
      (f) =>
        state.projectFilter === "all" ||
        (state.projectFilter === "active" &&
          !["Encerrado", "Streaming"].includes(f.stage)) ||
        (state.projectFilter === "catalog" &&
          ["Encerrado", "Streaming"].includes(f.stage)),
    )
    .slice()
    .reverse();
  return `${pageTitle("Da primeira ideia à última sessão", "Suas histórias. Seu legado.", "Acompanhe cada produção, negocie seus direitos e aprenda com o público.", button("new-project", "Nova produção", { ico: "plus", disabled: p.voted }))}<div class="view-tools"><div class="segmented" role="group" aria-label="Filtrar produções">${[
    ["active", "Em atividade"],
    ["catalog", "Catálogo"],
    ["all", "Todas as histórias"],
  ]
    .map(
      ([v, l]) =>
        `<button class="${state.projectFilter === v ? "active" : ""}" data-action="project-filter" data-id="${v}">${l}</button>`,
    )
    .join(
      "",
    )}</div><span class="muted small">${p.projects.filter(isActive).length}/${sim().upgrades?.[p.level]?.slots || 2} espaços em uso</span></div>${list.length ? `<div class="poster-grid">${list.map((f) => `<article class="film-card">${filmArt(f)}<div class="film-card-body"><div class="row between">${stagePill(f)}<small>${esc(f.audienceTarget || "Geral")}</small></div>${progress(projectProgress(f), isReleased(f) ? "green" : "")}<div class="row between"><small>${f.remaining > 0 ? `${f.remaining} semana${f.remaining === 1 ? "" : "s"} até concluir` : isReleased(f) ? "Bilheteria mundial" : "Produção concluída"}</small><strong>${isReleased(f) ? shortMoney(f.gross) : shortMoney(f.budget)}</strong></div>${button("film", "Abrir produção", { id: f.id, cls: "secondary full", ico: "arrow" })}</div></article>`).join("")}</div>` : empty(state.projectFilter === "catalog" ? "Seu catálogo está começando." : "Uma página em branco.", "As histórias que você criar vão ocupar este espaço.", "new-project", "Criar produção")}${p.franchises?.length ? `<section class="panel section-gap"><div class="panel-header"><div><span class="eyebrow">Histórias que continuam</span><h2>Universos do estúdio</h2></div>${icon("link")}</div><div class="grid-2">${p.franchises.map((f) => `<div class="franchise-card"><div class="studio-monogram">${icon("film")}</div><div class="grow"><h3>${esc(f.name)}</h3><p>${Array.isArray(f.films) ? f.films.length : f.films || 0} produções · Reputação ${Math.round(f.reputation || 0)} · Fadiga ${Math.round(f.fatigue || 0)}%</p></div></div>`).join("")}</div></section>` : ""}`;
}
function renderTalent() {
  const projects = me().projects.filter((f) => f.stage === "Desenvolvimento");
  if (!projects.some((f) => f.id === state.talentProject))
    state.talentProject = projects[0]?.id || "";
  return `${pageTitle("Ninguém faz cinema sozinho", "As pessoas por trás da tela.", "Talento, personalidade e afinidade. O melhor contrato tem mais de um caminho.")}<div class="talent-tools"><div class="field"><label for="talent-project">Contratar para</label><select id="talent-project">${
    projects.length
      ? options(
          projects.map((f) => ({ value: f.id, label: f.title })),
          state.talentProject,
        )
      : '<option value="">Crie uma produção primeiro</option>'
  }</select></div><div class="field"><label for="talent-role">Departamento</label><select id="talent-role">${options(["Todos", "Direção", "Elenco", "Roteiro"], state.talentRole)}</select></div><div class="field search-field"><label for="talent-search">Pesquisar profissional</label><input id="talent-search" type="search" placeholder="Nome ou especialidade" value="${esc(state.talentSearch)}"></div></div>${!projects.length ? `<div class="decision"><div class="decision-icon">${icon("film")}</div><div class="grow"><h3>Escolha uma história para começar.</h3><p>Os contratos são negociados durante o desenvolvimento de uma produção.</p></div>${button("new-project", "Criar produção", { cls: "secondary small" })}</div>` : ""}<div class="talent-grid" id="talent-grid">${talentCards()}</div><p class="subtext imprint" style="margin-top:20px;font-size:10px">Personagens fictícios com retratos fotográficos ilustrativos. Disponibilidade e condições mudam durante a campanha.</p>`;
}
function talentCards() {
  const project = film(state.talentProject),
    search = state.talentSearch.toLocaleLowerCase("pt-BR");
  const list = sim().talent.filter(
    (t) =>
      (state.talentRole === "Todos" || t.role === state.talentRole) &&
      (!search ||
        `${t.name} ${t.specialty} ${t.personality || ""}`
          .toLocaleLowerCase("pt-BR")
          .includes(search)),
  );
  return (
    list
      .map((t) => {
        const same = project?.team?.find((x) => x.role === t.role),
          occupied = t.available === false;
        const price = t.askingPrice ?? t.cost;
        return `<article class="talent-card"><div class="talent-top">${portrait(t)}<div><h3>${esc(t.name)}</h3><p>${esc(t.role)}</p><span class="pill">${esc(t.specialty)}</span></div></div><div><div class="stats-line"><span>Habilidade</span><strong>${t.skill}/100</strong></div>${progress(t.skill)}</div><p class="personality">${esc(t.personality || "Cada projeto é uma nova oportunidade.")}${t.popularity != null ? `<br><span class="muted">Popularidade ${Math.round(t.popularity)} · Relação ${Math.round(t.relationship || 0)}</span>` : ""}</p><span class="availability ${occupied ? "" : "positive"}">${occupied ? `Em ${esc(t.busyWith || "outra produção")}${t.busyUntil != null ? ` até S${t.busyUntil + 1}` : ""}` : same?.name === t.name ? "Contrato assinado com você" : "Disponível para conversar"}</span><div class="talent-price"><div><small>Cachê de referência</small><strong>${money(price)}</strong></div>${button("negotiate", same?.name === t.name ? "Na equipe" : same ? "Vaga ocupada" : occupied ? "Indisponível" : "Negociar", { id: t.name, cls: "small secondary", disabled: !project || !!same || occupied || me().voted })}</div></article>`;
      })
      .join("") ||
    empty("Ninguém com esse perfil.", "Experimente outro nome ou departamento.")
  );
}
function renderIndustry() {
  const s = sim(),
    season =
      typeof s.market?.season === "object"
        ? s.market.season.name
        : s.market?.season;
  return `${pageTitle("O mundo continua fora do seu estúdio", "Uma indústria em movimento.", "Leia as tendências, acompanhe os concorrentes e encontre a sua janela de estreia.")}<div class="segmented" style="margin-bottom:22px">${[
    ["market", "Mercado e calendário"],
    ["charts", "Bilheteria"],
    ["rivals", "Estúdios rivais"],
  ]
    .map(
      ([id, label]) =>
        `<button class="${state.industryTab === id ? "active" : ""}" data-action="industry-tab" data-id="${id}">${label}</button>`,
    )
    .join(
      "",
    )}</div>${state.industryTab === "charts" ? renderCharts() : state.industryTab === "rivals" ? renderRivals() : `<div class="season-banner">${icon("calendar")}<div><h3>${esc(season || "Uma nova temporada")}</h3><p>${esc(s.market?.outlook || "O público muda de interesse e novos filmes disputam sua atenção a cada semana.")}</p></div></div><div class="grid-3">${(s.market?.trends || []).map(trendCard).join("")}</div><div class="content-grid section-gap"><section class="panel"><div class="panel-header"><div><span class="eyebrow">Olhe antes de marcar a estreia</span><h2>Próximos lançamentos</h2></div>${icon("calendar")}</div>${calendarHTML(s.calendar || [])}</section><section class="panel"><div class="panel-header"><div><span class="eyebrow">Nas últimas semanas</span><h2>Notícias do setor</h2></div></div>${newsList(s.news.slice(0, 7)) || '<p class="subtext">As primeiras notícias chegam com o avanço da semana.</p>'}</section></div>`}`;
}
function calendarHTML(items) {
  const list = items
    .filter((f) => f.week >= sim().week)
    .sort((a, b) => a.week - b.week)
    .slice(0, 14);
  return list.length
    ? `<div class="calendar">${list.map((f) => `<div class="calendar-row"><div class="calendar-date"><small>SEMANA</small><strong>${f.week + 1}</strong></div><div class="grow"><h3 class="${f.isPlayer ? "gold" : ""}">${esc(f.title)}</h3><p>${esc(f.studio)} · ${esc(f.genre)}</p></div>${f.isPlayer ? '<span class="pill gold">Jogador</span>' : `<span class="budget">${shortMoney(f.budget)}</span>`}</div>`).join("")}</div>`
    : empty(
        "O calendário está aberto.",
        "Estreias anunciadas aparecerão aqui. Marque a data dos seus filmes para planejar a concorrência.",
      );
}
function renderCharts() {
  const list =
    sim().charts ||
    sim()
      .rivals.flatMap((r) =>
        (r.films || [])
          .filter((f) => f.last > 0)
          .map((f) => ({ ...f, studio: r.name })),
      )
      .sort((a, b) => b.last - a.last);
  return `<section class="panel"><div class="panel-header"><div><span class="eyebrow">${dateLabel(sim().week)}</span><h2>Bilheteria da semana</h2><p>Todos disputam o mesmo público. Valores brutos, antes da divisão com os cinemas.</p></div>${icon("chart")}</div>${
    list.length
      ? `<div class="table-wrap"><table class="data-table"><thead><tr><th>#</th><th>Filme / estúdio</th><th>Gênero</th><th class="text-right">Na semana</th><th class="text-right">Acumulado</th><th class="text-right">Crítica</th></tr></thead><tbody>${list
          .slice(0, 25)
          .map(
            (f, i) =>
              `<tr><td class="rank">${String(i + 1).padStart(2, "0")}</td><td class="${f.isPlayer ? "mine" : ""}"><strong>${esc(f.title)}</strong><small>${esc(f.studio)}</small></td><td>${esc(f.genre)}</td><td class="text-right">${shortMoney(f.last)}</td><td class="text-right">${shortMoney(f.gross)}</td><td class="text-right gold">${f.critic || "—"}</td></tr>`,
          )
          .join("")}</tbody></table></div>`
      : empty(
          "As telas ainda estão sendo preparadas.",
          "A bilheteria aparece após a primeira semana de exibição.",
        )
  }</section><section class="panel section-gap"><div class="panel-header"><div><span class="eyebrow">Entre amigos</span><h2>Estúdios dos jogadores</h2></div></div><div class="table-wrap"><table class="data-table"><thead><tr><th>Estúdio</th><th class="text-right">Caixa</th><th class="text-right">Bilheteria total</th><th class="text-right">Semana</th></tr></thead><tbody>${sim()
    .standings.map(
      (p) =>
        `<tr><td><strong>${esc(p.name)}</strong></td><td class="text-right">${shortMoney(p.cash)}</td><td class="text-right">${shortMoney(p.total)}</td><td class="text-right">${p.voted ? "Confirmada" : "Decidindo"}</td></tr>`,
    )
    .join("")}</tbody></table></div></section>`;
}
function renderRivals() {
  return `<div class="rival-grid">${sim()
    .rivals.map(
      (r) =>
        `<article class="rival-card"><div class="row"><div class="studio-monogram">${esc(initials(r.name))}</div><div><h3>${esc(r.name)}</h3><p>${esc(r.strategy || r.specialty || r.personality || "Estúdio concorrente")}</p></div></div><div class="rival-bottom"><span>Bilheteria <strong class="gold">${shortMoney(r.total)}</strong></span><span>Caixa ${shortMoney(r.cash)}</span></div>${r.films?.[0] ? `<p style="margin-top:12px;border-top:1px solid var(--line);padding-top:10px">Última aposta: <strong>${esc(r.films[0].title)}</strong></p>` : ""}</article>`,
    )
    .join(
      "",
    )}</div><section class="panel section-gap"><div class="panel-header"><h2>O que estão preparando</h2>${icon("calendar")}</div>${calendarHTML((sim().calendar || []).filter((f) => !f.isPlayer))}</section>`;
}
function reactionHTML(r) {
  return `<div class="reaction"><div class="reaction-avatar">${esc(initials(r.author || "Fã"))}</div><div class="grow"><strong>${esc(r.author || "Público")}</strong><span class="reaction-meta">${esc(r.type || "Público")}</span><p>${esc(r.text)}</p>${r.likes != null ? `<small>${number(r.likes)} curtidas</small>` : ""}</div></div>`;
}
function renderPress() {
  const p = me(),
    postsThisWeek = p.posts.filter(
      (x) => x.week === sim().week && x.format === "Publicação",
    ).length;
  return `${pageTitle("O mundo está prestando atenção", "Conversa de cinema.", "A expectativa começa antes da estreia. A reputação continua depois dela.")}<div class="content-grid"><div><section class="panel" style="margin-bottom:20px"><div class="row"><div class="studio-monogram">${esc(initials(myPlayer().studio))}</div><div><h3 style="font-size:13px">${esc(myPlayer().studio)}</h3><p class="subtext" style="font-size:10px">${number(p.fans)} fãs acompanham suas próximas histórias</p></div></div><form id="post-form" style="margin-top:17px"><label class="label" for="post-message">O que o estúdio quer compartilhar?</label><textarea id="post-message" name="message" maxlength="280" required placeholder="Uma novidade, um agradecimento, uma provocação…"></textarea><div class="row between" style="margin-top:12px"><small class="muted">Até 280 caracteres · ${postsThisWeek}/3 publicações nesta semana</small><button type="submit" class="btn small" ${p.voted || postsThisWeek >= 3 ? "disabled" : ""} data-server-action>${icon("share")}Publicar</button></div></form></section>${p.posts.length ? p.posts.map((post) => `<article class="feed-post"><div class="row"><div class="studio-monogram">${esc(initials(myPlayer().studio))}</div><div><strong style="font-size:12px">${esc(myPlayer().studio)}</strong><p class="muted tiny">${dateLabel(post.week)}</p></div><span class="pill" style="margin-left:auto">${esc(post.format || "Publicação")}</span></div><p class="post-text">${esc(post.message)}</p><div class="post-stats"><span>${icon("eye")}${compact(post.views)} visualizações</span><span>${icon("heart")}${compact(post.likes)}</span><span>${icon("chat")}${compact(post.comments)}</span><span>${icon("share")}${compact(post.shares)}</span></div>${(post.reactions || []).slice(0, 6).map(reactionHTML).join("")}</article>`).join("") : empty("Toda comunidade começa com uma conversa.", "Conte ao público o que está nascendo no seu estúdio.")}</div><div class="stack"><section class="panel"><div class="panel-header"><div><span class="eyebrow">Antes das luzes se apagarem</span><h2>Campanhas dos filmes</h2></div>${icon("megaphone")}</div>${
    p.projects.filter((f) => !isReleased(f)).length
      ? p.projects
          .filter((f) => !isReleased(f))
          .slice(0, 6)
          .map(
            (f) =>
              `<div class="project-row"><div class="project-info"><h3>${esc(f.title)}</h3><p>Expectativa ${Math.round(f.hype)} · ${shortMoney(f.marketing)} investidos</p></div>${button("campaign", "Campanha", { id: f.id, cls: "small secondary" })}</div>`,
          )
          .join("")
      : '<p class="subtext">Crie uma produção para planejar sua primeira campanha.</p>'
  }</section><section class="panel"><div class="panel-header"><div><span class="eyebrow">Da tela para a conversa</span><h2>Últimas reações</h2></div></div>${
    p.projects
      .filter((f) => f.reactions?.length)
      .slice(-2)
      .reverse()
      .map(
        (f) =>
          `<h3 style="font-size:12px;margin:12px 0">${esc(f.title)}</h3>${f.reactions.slice(0, 3).map(reactionHTML).join("")}`,
      )
      .join("") ||
    '<p class="subtext">Críticas e comentários específicos aparecem depois da estreia dos seus filmes.</p>'
  }</section></div></div>`;
}
function renderStudio() {
  const s = sim(),
    p = me(),
    u = s.upgrades[p.level],
    next = s.upgrades[p.level + 1];
  const objectives = p.objectives || s.objectives || [];
  return `${pageTitle("Construa mais que um catálogo", "Um estúdio com identidade.", "Aprenda, amplie sua estrutura e escolha como quer crescer.")}<section class="upgrade-banner"><span class="eyebrow gold">${esc(p.origin === "commercial" ? "Origem comercial" : p.origin === "auteur" ? "Origem autoral" : "Origem independente")}</span><h2>${esc(u?.name || "Seu estúdio")}</h2><p>${u?.slots || 2} produções simultâneas. ${p.staff} profissionais na equipe permanente. Cada filme amplia sua experiência e revela novas possibilidades.</p>${next ? `${progress((p.xp / next.xp) * 100)}<div class="row between wrap"><small class="muted">${number(p.xp)} / ${next.xp} XP para ${esc(next.name)}</small>${button("upgrade", `Expandir · ${shortMoney(next.cost)}`, { cls: "small", disabled: p.xp < next.xp || p.cash < next.cost || p.voted, attrs: "data-server-action" })}</div>` : '<p class="gold" style="margin-top:18px">Sua estrutura alcançou o nível máximo. A próxima grande história continua em aberto.</p>'}</section><div class="content-grid"><section class="panel"><div class="panel-header"><div><span class="eyebrow">A assinatura da sua carreira</span><h2>Marcos do estúdio</h2></div>${icon("target")}</div>${objectivesHTML(objectives) || '<p class="subtext">Continue produzindo para construir sua trajetória.</p>'}${p.campaignSummary || s.campaignSummary ? `<div class="divider" style="margin-top:20px">${textButton("career-summary", "Abrir balanço da carreira")}</div>` : ""}</section><section class="panel"><div class="panel-header"><div><span class="eyebrow">Sua equipe de bastidores</span><h2>Pessoas e conhecimento</h2></div>${icon("people")}</div><div class="row between"><div><strong style="font-size:30px;font-weight:500">${p.staff}</strong><p class="subtext" style="font-size:11px">Equipe permanente</p></div>${button("staff", "Contratar · $1 mi", { cls: "small secondary", disabled: p.cash < 1 || p.staff >= 3 + p.level * 2 || p.voted, attrs: "data-server-action" })}</div><div class="field-note" style="margin-top:18px">Cada profissional melhora a operação e a pesquisa semanal, com custo fixo. Equipe permanente é diferente do elenco contratado por filme.</div><div class="divider" style="margin-top:20px"><div class="row between"><span class="muted small">Pesquisa disponível</span><strong class="gold">${p.rp} RP</strong></div><div class="row between" style="margin-top:8px"><span class="muted small">Prêmios conquistados</span><strong>${p.awards.length}</strong></div></div></section></div><div class="panel-header section-gap" style="margin-top:30px"><div><span class="eyebrow">Uma vantagem construída</span><h2>Pesquisa e desenvolvimento</h2></div></div><div class="grid-3 research-grid">${s.research
    .map((t) => {
      const owned = p.tech.includes(t.id);
      return `<article class="research-card"><div class="research-icon">${icon("book")}</div><h3>${esc(t.name)}</h3><p>${esc(t.description || { writing: "Desenvolva roteiros com mais consistência e uma execução criativa mais forte.", camera: "Aprimore a qualidade técnica das próximas produções.", distribution: "Amplie o alcance internacional dos seus lançamentos.", marketing: "Entenda melhor a audiência e fortaleça o retorno das campanhas." }[t.id] || "Uma nova capacidade para as próximas produções.")}</p><div class="row between"><span class="muted small">${t.cost} RP</span><span class="gold small">${shortMoney(t.price)}</span></div>${button("research", owned ? "Pesquisa concluída" : p.rp < t.cost ? "Faltam pontos de pesquisa" : "Pesquisar", { id: t.id, cls: "secondary full small", disabled: owned || p.rp < t.cost || p.cash < t.price || p.voted, attrs: "data-server-action" })}</article>`;
    })
    .join(
      "",
    )}</div><div class="panel-header section-gap" style="margin-top:30px"><div><span class="eyebrow">Estrutura que muda o resultado</span><h2>Instalações</h2></div></div><div class="grid-3 research-grid">${s.rooms
    .map((t) => {
      const owned = p.rooms.includes(t.id);
      return `<article class="research-card"><div class="research-icon">${icon(t.id === "qa" ? "eye" : t.id === "publicity" ? "megaphone" : "studio")}</div><h3>${esc(t.name)}</h3><p>${esc(t.description || { qa: "Exiba um corte de teste e invista tempo para polir a produção antes da estreia.", sound: "Melhore a finalização sonora dos filmes produzidos pelo estúdio.", visual: "Amplie a capacidade de efeitos visuais das suas produções.", publicity: "Fortaleça a presença dos seus filmes no mercado." }[t.id] || "Uma nova instalação para o estúdio.")}</p><span class="muted small">${s.upgrades[t.level]?.name || "Nível " + t.level} · ${shortMoney(t.cost)}</span>${button("room", owned ? "Instalação ativa" : p.level < t.level ? "Exige expansão do estúdio" : "Construir", { id: t.id, cls: "secondary full small", disabled: owned || p.level < t.level || p.cash < t.cost || p.voted, attrs: "data-server-action" })}</article>`;
    })
    .join("")}</div>${
    p.reports?.length
      ? `<section class="panel section-gap"><div class="panel-header"><div><span class="eyebrow">Conhecimento conquistado</span><h2>O que seus filmes ensinaram</h2></div></div><div class="stack">${p.reports
          .slice(0, 6)
          .map(
            (r) =>
              `<div class="review"><h4>${esc(r.title)}</h4><p>${esc(Array.isArray(r.notes) ? r.notes.join(" ") : r.notes)}</p>${(r.insights || []).map((i) => `<p><strong class="gold">${esc(i.keyword || i.category)}</strong> · ${esc(i.text || i.verdict)}</p>`).join("")}</div>`,
          )
          .join("")}</div></section>`
      : ""
  }${p.awards.length ? `<section class="panel section-gap"><div class="panel-header"><h2>Na estante do estúdio</h2>${icon("trophy")}</div><div class="grid-3">${p.awards.map((a) => `<div class="review"><span class="gold">${icon("trophy")}</span><h4 style="margin-top:10px">${esc(a.name)}</h4><p>${esc(a.title)} · ${dateLabel(a.week)}</p></div>`).join("")}</div></section>` : ""}`;
}
function cashChart(history) {
  if (history.length < 2)
    return '<p class="subtext" style="padding:30px 0">O gráfico acompanha o caixa a partir dos primeiros fechamentos semanais.</p>';
  const arr = history.slice(-26),
    vals = arr.map((p) => Number(p.cash) || 0),
    min = Math.min(...vals),
    max = Math.max(...vals),
    range = Math.max(1, max - min),
    pts = vals.map(
      (n, i) =>
        `${35 + (i / (vals.length - 1)) * 535},${115 - ((n - min) / range) * 90}`,
    );
  return `<svg class="cash-chart" viewBox="0 0 600 150" preserveAspectRatio="none" role="img" aria-label="Evolução semanal do caixa"><defs><linearGradient id="cash-fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bed39b" stop-opacity=".19"/><stop offset="1" stop-color="#bed39b" stop-opacity="0"/></linearGradient></defs><path d="M35 25H570M35 70H570M35 115H570" stroke="#343b31" fill="none" stroke-width=".7"/><polygon points="35,135 ${pts.join(" ")} 570,135" fill="url(#cash-fade)"/><polyline points="${pts.join(" ")}" fill="none" stroke="#bfd49f" stroke-width="2"/><text x="0" y="28">${Math.round(max)}</text><text x="0" y="118">${Math.round(min)}</text><text x="35" y="149">S${arr[0].week + 1}</text><text x="548" y="149">S${arr.at(-1).week + 1}</text></svg>`;
}
function renderFinance() {
  const p = me(),
    revenues = p.ledger
      .filter((l) => l.value > 0 && !String(l.label).includes("Empréstimo"))
      .reduce((s, l) => s + l.value, 0),
    cost = p.ledger
      .filter((l) => l.week === sim().week && l.value < 0)
      .reduce((s, l) => s - l.value, 0);
  return `${pageTitle("Sonhar grande. Fechar as contas.", "O caixa conta outra história.", "Bilheteria bruta é o total vendido pelos cinemas. Aqui você acompanha o dinheiro do estúdio.")}<div class="stat-cards"><div class="stat-card"><span class="eyebrow">Caixa disponível</span><strong class="${p.cash < 0 ? "negative" : "gold"}">${shortMoney(p.cash)}</strong><small>Saldo após todas as entradas e saídas</small></div><div class="stat-card"><span class="eyebrow">Dívida em aberto</span><strong>${shortMoney(p.debt)}</strong><small>Crédito ainda não amortizado</small></div><div class="stat-card"><span class="eyebrow">Saídas desta semana</span><strong>${shortMoney(cost)}</strong><small>Produções, contratos e operação</small></div></div><div class="content-grid"><section class="panel"><div class="panel-header"><div><span class="eyebrow">O caminho até aqui</span><h2>Evolução do caixa</h2></div><span class="muted tiny">US$ milhões · até 26 semanas</span></div>${cashChart(p.history)}<div class="divider"><div class="panel-header"><h2>Extrato do estúdio</h2><small class="muted">Movimentações mais recentes</small></div><div class="ledger">${p.ledger.length ? p.ledger.map((l) => `<div class="ledger-row"><div class="ledger-icon">${icon(l.value >= 0 ? "down" : "up")}</div><div><p>${esc(l.label)}</p><small>${dateLabel(l.week)}</small></div><strong class="${l.value >= 0 ? "positive" : ""}">${l.value >= 0 ? "+" : ""}${shortMoney(l.value)}</strong></div>`).join("") : '<p class="subtext">As primeiras movimentações aparecerão depois de uma decisão do estúdio.</p>'}</div></div></section><div class="stack"><section class="panel"><div class="panel-header"><div><span class="eyebrow">Fôlego com responsabilidade</span><h2>Linha de crédito</h2></div>${icon("wallet")}</div><p class="subtext">Empréstimos aumentam o caixa agora e geram juros semanais. Amortize quando as receitas chegarem.</p><form id="loan-form" class="stack" style="margin-top:20px"><div class="field"><label for="loan-amount">Valor em US$ milhões</label><input type="number" id="loan-amount" name="amount" min="0.01" max="100" step="0.01" value="5" required></div><div class="row"><button type="submit" name="op" value="loan" class="btn secondary grow" ${p.voted ? "disabled" : ""} data-server-action>Tomar crédito</button><button type="submit" name="op" value="repay" class="btn ghost grow" ${p.debt <= 0 || p.voted ? "disabled" : ""} data-server-action>Amortizar</button></div></form><div class="field-note" style="margin-top:18px">Confira o custo da sua estrutura antes de expandir. Um estúdio maior também exige um caixa maior.</div></section><section class="panel"><div class="panel-header"><div><span class="eyebrow">Cada filme paga suas contas?</span><h2>Resultado por produção</h2></div></div>${
    p.projects.length
      ? p.projects
          .slice()
          .reverse()
          .slice(0, 8)
          .map(
            (f) =>
              `<div class="ledger-row"><div class="grow"><p>${esc(f.title)}</p><small>${esc(f.stage)}${f.financials?.legacyEstimate ? " · estimativa de campanha anterior" : ""}</small></div><strong class="${(f.financials?.profit || 0) >= 0 ? "positive" : "negative"}">${f.financials ? shortMoney(f.financials.profit) : "Em apuração"}</strong></div>`,
          )
          .join("")
      : '<p class="subtext">Os resultados aparecem depois da primeira produção.</p>'
  }<p class="subtext" style="font-size:10px;margin-top:15px">Resultado acumulado por filme, com receitas líquidas e investimentos registrados. Custos gerais do estúdio ficam no extrato.</p></section></div></div>`;
}
function modalLayout(eyebrow, title, content, wide = false) {
  const wasOpen = MODAL.open;
  MODAL.classList.toggle("wide", wide);
  $("modal-body").innerHTML =
    `<header class="modal-head"><div><span class="eyebrow">${esc(eyebrow)}</span><h2 id="modal-title">${esc(title)}</h2></div><button class="icon-btn" data-action="close-modal" aria-label="Fechar janela">${icon("close")}</button></header><div class="modal-content"><div id="modal-error" class="modal-error" role="alert" hidden></div>${content}</div>`;
  if (!wasOpen) {
    focusBeforeModal = document.activeElement;
    MODAL.showModal();
    document.body.classList.add("no-scroll");
  }
  MODAL.scrollTop = 0;
  requestAnimationFrame(() => {
    const autofocus = MODAL.querySelector("[autofocus]");
    if (autofocus) autofocus.focus();
  });
}
function closeModal() {
  if (MODAL.open) MODAL.close();
  modalState = null;
  document.body.classList.remove("no-scroll");
  if (focusBeforeModal?.isConnected) focusBeforeModal.focus();
  focusBeforeModal = null;
}
MODAL.addEventListener("close", () => {
  modalState = null;
  document.body.classList.remove("no-scroll");
  if (state.pendingRender && !state.busy) {
    state.pendingRender = false;
    renderApp();
  }
});
MODAL.addEventListener("click", (e) => {
  if (e.target === MODAL) {
    const r = MODAL.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      closeModal();
  }
});
function openWizard(parentId = "") {
  if (
    me().projects.filter(isActive).length >=
    (sim().upgrades?.[me().level]?.slots || 2)
  ) {
    showError(
      "Todos os espaços de produção estão ocupados. Conclua uma produção ou amplie o estúdio antes de começar outra história.",
    );
    return;
  }
  if (me().voted) {
    showError("Desmarque sua confirmação da semana para tomar novas decisões.");
    return;
  }
  const parent = film(parentId);
  modalState = {
    type: "wizard",
    step: 0,
    draft: {
      title: "",
      kind: parent?.kind || "Filme",
      genre: parent?.genre || sim().genres[0],
      tags: parent?.tags ? [...parent.tags] : Array(5).fill(""),
      budget: 10,
      audienceTarget: parent?.audienceTarget || "Geral",
      focus: [34, 33, 33],
      franchise: parent?.franchise || "",
      parentId: parent?.id || "",
    },
  };
  drawWizard();
}
function collectWizard() {
  if (modalState?.type !== "wizard") return;
  const d = modalState.draft;
  if (modalState.step === 0) {
    d.title = $("project-title").value.trim();
    d.kind = $("project-kind").value;
    d.genre = $("project-genre").value;
    d.parentId = $("project-parent").value;
    d.franchise = $("project-franchise").value.trim();
  }
  if (modalState.step === 2) {
    d.budget = Number($("project-budget").value);
    d.audienceTarget = $("project-audience").value;
  }
}
function drawWizard() {
  const w = modalState,
    d = w.draft,
    steps = ["A ideia", "DNA da história", "A aposta"];
  let content = "";
  if (w.step === 0) {
    content = `<div class="stack"><div class="field"><label for="project-title">Como se chama a sua produção?</label><input id="project-title" name="title" maxlength="80" required placeholder="Um título que merece uma tela grande" value="${esc(d.title)}" autofocus></div><div class="form-row"><div class="field"><label for="project-kind">Formato</label><select id="project-kind">${options(["Filme", "Série"], d.kind)}</select></div><div class="field"><label for="project-genre">Gênero principal</label><select id="project-genre">${options(sim().genres, d.genre)}</select></div></div><div class="field"><label for="project-parent">De onde vem esta história?</label><select id="project-parent">${option("", "Uma história original", d.parentId)}${options(
      me()
        .projects.filter(isReleased)
        .map((f) => ({ value: f.id, label: `Continuação de ${f.title}` })),
      d.parentId,
    )}</select><small>Uma continuação herda expectativas. Repetir uma fórmula também pode cansar o público.</small></div><div class="field"><label for="project-franchise">Universo ou franquia <span class="muted">(opcional)</span></label><input id="project-franchise" maxlength="80" placeholder="Dê um nome ao universo desta história" value="${esc(d.franchise)}"></div><div class="field-note">A sua próxima decisão é o roteiro. Você vai combinar ideias, descobrir afinidades e assumir riscos criativos.</div></div>`;
  } else if (w.step === 1) {
    content = `<p class="subtext" style="margin-bottom:23px">Escolha uma ideia de cada categoria. A combinação define a identidade da história. A execução vai determinar até onde ela chega.</p>${Object.entries(
      sim().keywords,
    )
      .map(
        ([name, values], i) =>
          `<section class="keyword-group"><div class="row between"><h3>${String(i + 1).padStart(2, "0")} · ${esc(name)}</h3><span class="eyebrow">${d.tags[i] ? "Escolhido" : "Selecione uma ideia"}</span></div><div class="chips">${values
            .map((v) => {
              const discovered = (me().discoveries || []).some(
                (x) => x.genre === d.genre && x.keyword === v,
              );
              return `<button type="button" class="chip ${d.tags[i] === v ? "selected" : ""} ${discovered ? "discovered" : ""}" data-action="keyword" data-group="${i}" data-value="${esc(v)}" aria-pressed="${d.tags[i] === v}">${esc(v)}${discovered ? " ·" : ""}</button>`;
            })
            .join("")}</div></section>`,
      )
      .join(
        "",
      )}<div class="script-visual"><span class="eyebrow">${esc(d.title)} · ${esc(d.genre)}</span><p>${d.tags.filter(Boolean).map(esc).join(' <span class="gold">/</span> ') || "Sua história começa com a primeira escolha."}</p></div><p class="subtext" style="font-size:10px;margin-top:12px">Ideias marcadas com um ponto já apareceram nos seus relatórios. Uma combinação diferente pode surpreender, mas precisa de execução.</p>`;
  } else {
    content = `<div class="script-visual" style="margin:0 0 22px"><span class="eyebrow">${esc(d.kind)} · ${esc(d.genre)}</span><h3 style="font-size:20px;margin-bottom:10px">${esc(d.title)}</h3><p>${d.tags.map(esc).join(" / ")}</p></div><div class="form-row"><div class="field"><label for="project-audience">Para quem é a história?</label><select id="project-audience">${options(["Geral", "Família", "Jovem", "Adulto"], d.audienceTarget)}</select></div><div class="field"><label for="project-budget">Produção · US$ milhões</label><input id="project-budget" name="budget" type="number" min="1" max="300" step="0.5" required value="${d.budget}"><small>Equipe e divulgação são contratadas à parte.</small></div></div><h3 style="font-size:13px;margin:25px 0 5px">Onde investir sua atenção criativa?</h3><p class="subtext" style="font-size:11px">Distribua 100 pontos. Cada gênero e história respondem de um jeito.</p>${allocationHTML(d.focus, ["Roteiro", "Visual", "Ritmo"], ["Personagens, diálogo e construção narrativa.", "Direção de arte, fotografia e espetáculo.", "Montagem, tensão e envolvimento do público."])}<div class="budget-summary"><div><small>Investimento agora</small><strong id="budget-cost">${money(d.budget)}</strong></div><div><small>Caixa após a produção</small><strong id="budget-left">${money(me().cash - d.budget)}</strong></div></div><p class="subtext" style="font-size:10px;margin-top:12px">O orçamento é reservado no início. Ainda será preciso contratar profissionais e decidir como apresentar o filme ao público.</p>`;
  }
  modalLayout(
    "Nova produção · " + steps[w.step],
    w.step === 0
      ? "Uma história para chamar de sua."
      : w.step === 1
        ? "Toda combinação é uma escolha."
        : "Quanto você aposta nessa ideia?",
    `<div class="wizard-steps">${steps.map((l, i) => `<div class="wizard-step ${i === w.step ? "active" : i < w.step ? "done" : ""}"><span>${i + 1}</span>${l}</div>`).join("")}</div>${content}<div class="modal-actions">${button(w.step ? "wizard-back" : "close-modal", w.step ? "Voltar" : "Cancelar", { cls: "ghost" })}<small class="muted tiny">${w.step + 1} de 3</small>${button(w.step === 2 ? "wizard-submit" : "wizard-next", w.step === 2 ? "Iniciar produção" : "Continuar", { ico: w.step === 2 ? "film" : "arrow", attrs: w.step === 2 ? "data-server-action" : "" })}</div>`,
  );
}
function allocationHTML(values, labels, descs = []) {
  return values
    .map(
      (v, i) =>
        `<div class="allocation"><div class="row between"><label for="focus-${i}">${esc(labels[i])}</label><strong id="focus-value-${i}">${v}%</strong></div><input id="focus-${i}" type="range" min="0" max="100" step="1" value="${v}" data-allocation="${i}" aria-valuetext="${v}%">${descs[i] ? `<p class="allocation-desc">${esc(descs[i])}</p>` : ""}</div>`,
    )
    .join("");
}
function adjustAllocation(index, value) {
  const a = modalState?.draft?.focus || modalState?.focus;
  if (!a) return;
  const others = [0, 1, 2].filter((i) => i !== index),
    remaining = 100 - value,
    old = a[others[0]] + a[others[1]];
  a[index] = value;
  a[others[0]] = old
    ? Math.round((remaining * a[others[0]]) / old)
    : Math.round(remaining / 2);
  a[others[1]] = remaining - a[others[0]];
  a.forEach((v, i) => {
    if ($(`focus-${i}`)) {
      $(`focus-${i}`).value = v;
      $(`focus-${i}`).setAttribute("aria-valuetext", `${v}%`);
      $(`focus-value-${i}`).textContent = `${v}%`;
    }
  });
}
function openPhase(id) {
  const f = film(id);
  if (!f || !isActive(f)) return;
  const labelMap = sim().phaseLabels || {
    Desenvolvimento: ["Roteiro", "Visual", "Ritmo"],
    Filmagem: ["Atuação", "Cenários", "Câmera"],
    "Pós-produção": ["Montagem", "Som", "Efeitos"],
  };
  modalState = {
    type: "phase",
    id,
    stage: f.stage,
    focus: [...(f.stageFocus?.[f.stage] || [34, 33, 33])],
  };
  modalLayout(
    f.stage,
    f.title,
    `<p class="subtext" style="margin-bottom:20px">O tempo da equipe é limitado. Escolha o que merece mais cuidado nesta etapa. A decisão fica registrada na produção.</p>${allocationHTML(modalState.focus, labelMap[f.stage])}<div class="field-note" style="margin-top:17px">Gênero: ${esc(f.genre)} · Público: ${esc(f.audienceTarget)}<br>${esc(f.tags?.slice(0, 3).join(" · ") || "Sua identidade criativa orienta a produção.")}</div><div class="modal-actions">${button("close-modal", "Voltar", { cls: "ghost" })}${button("phase-save", "Confirmar direção", { ico: "check", attrs: "data-server-action" })}</div>`,
  );
}
function openFilm(id) {
  const f = film(id);
  if (!f) return;
  modalState = { type: "film", id };
  const p = me(),
    released = isReleased(f),
    financial = f.financials;
  const next = [];
  if (f.stage === "Desenvolvimento")
    next.push(
      button("project-talents", "Equipe e contratos", {
        id,
        ico: "people",
        cls: "secondary",
        disabled: p.voted,
      }),
    );
  if (isActive(f) && !f.stageFocus?.[f.stage])
    next.push(
      button("phase", "Direcionar etapa", {
        id,
        ico: "target",
        disabled: p.voted,
      }),
    );
  if (!released)
    next.push(
      button("campaign", "Preparar campanha", {
        id,
        ico: "megaphone",
        cls: "secondary",
        disabled: p.voted,
      }),
    );
  if (f.stage === "Pronto" && f.kind === "Filme")
    next.push(
      button("release-confirm", "Estrear agora", {
        id,
        ico: "play",
        disabled: p.voted,
      }),
    );
  if (f.stage === "Pronto" && p.rooms.includes("qa") && f.polish < 2)
    next.push(
      button("polish", "Polir · $0,6 mi", {
        id,
        cls: "ghost",
        disabled:
          p.voted ||
          p.cash < 0.6 ||
          p.projects.filter(isActive).length >=
            (sim().upgrades?.[p.level]?.slots || 2),
        attrs: "data-server-action",
      }),
    );
  if (released && !f.report)
    next.push(
      button(
        "report",
        p.rooms.includes("archive")
          ? "Pesquisar público · grátis"
          : "Pesquisar público · $0,2 mi",
        {
          id,
          ico: "book",
          cls: "secondary",
          disabled: p.voted || (!p.rooms.includes("archive") && p.cash < 0.2),
          attrs: "data-server-action",
        },
      ),
    );
  if (released && !f.entered)
    next.push(
      button("festival", "Festival · $0,2 mi", {
        id,
        ico: "trophy",
        cls: "ghost",
        disabled: p.voted || p.cash < 0.2,
        attrs: "data-server-action",
      }),
    );
  if (released && !f.merch && !(f.merchWeeks >= 12))
    next.push(
      button("merch", "Licenciar produtos · $2 mi", {
        id,
        ico: "star",
        cls: "ghost",
        disabled: p.voted || p.cash < 2,
        attrs: "data-server-action",
      }),
    );
  if (released)
    next.push(
      button("sequel", "Criar continuação", {
        id,
        ico: "link",
        cls: "ghost",
        disabled: p.voted,
      }),
    );
  const distribution = f.distributionOffers || [],
    streaming = f.streamingOffers || [];
  modalLayout(
    `${f.kind} · ${f.genre}`,
    f.title,
    `<div class="film-detail"><div>${filmArt(f)}</div><div><div class="row between">${stagePill(f)}<span class="pill">${esc(f.audienceTarget || "Geral")}</span></div><p class="film-subtitle" style="margin-top:12px">${f.remaining > 0 ? `${f.remaining} semana${f.remaining === 1 ? "" : "s"} de produção pela frente.` : f.stage === "Pronto" ? "A produção terminou. A próxima decisão é como apresentar esta história ao mundo." : f.releaseWeek != null ? `Estreou na semana ${f.releaseWeek + 1}.` : "Cada estreia deixa uma marca no estúdio."}${f.franchise ? ` Universo: ${esc(f.franchise)}.` : ""}</p>${isActive(f) ? progress(projectProgress(f)) : ""}<div class="project-stats"><div class="project-stat"><small>${released ? "Bilheteria mundial" : "Produção"}</small><strong>${shortMoney(released ? f.gross : f.budget)}</strong></div><div class="project-stat"><small>${released ? "Crítica" : "Expectativa"}</small><strong>${released ? `${f.critic}/100` : Math.round(f.hype)}</strong></div><div class="project-stat"><small>${released ? "Público" : "Divulgação"}</small><strong>${released ? `${f.audience}/100` : shortMoney(f.marketing)}</strong></div></div><div class="row wrap movie-actions">${next.join("")}</div>${f.scheduledWeek != null && !released ? `<div class="inline-alert" style="margin-top:16px">Estreia programada para a semana ${f.scheduledWeek + 1}. O lançamento acontece automaticamente quando a data chegar e a produção estiver pronta.</div>` : ""}<section class="film-section"><h3>O DNA da história</h3><div class="chips">${(f.tags || []).map((t) => `<span class="pill">${esc(t)}</span>`).join("")}</div>${!f.tags?.length ? `<p>${esc(f.script || "Roteiro de uma campanha anterior.")}</p>` : ""}<p style="margin-top:12px">Foco criativo: roteiro ${f.focus?.[0] || 0}% · visual ${f.focus?.[1] || 0}% · ritmo ${f.focus?.[2] || 0}%.</p></section><section class="film-section"><h3>Quem faz esta história acontecer</h3>${f.team?.length ? `<div class="crew">${f.team.map((t) => `<div class="crew-member">${portrait(t)}<div><strong>${esc(t.name)}</strong><small>${esc(t.role)} · ${shortMoney(t.cost)}${t.share ? ` + ${t.share}%` : ""}${t.creativeControl ? " · controle criativo" : ""}</small></div></div>`).join("")}</div>` : "<p>Nenhum contrato assinado. Profissionais especializados podem ser contratados durante o desenvolvimento.</p>"}${Object.entries(
      f.stageControl || {},
    )
      .map(
        ([stage, owner]) =>
          `<p style="margin-top:10px"><strong class="gold">${esc(stage)}</strong>: prioridades definidas por ${esc(owner.name)} (${esc(owner.specialty)}), conforme o contrato de controle criativo.</p>`,
      )
      .join("")}</section>${
      !released && f.kind === "Filme"
        ? `<section class="film-section"><h3>Encontre sua janela de estreia</h3><p>Compare as datas da indústria. Planeje a estreia entre as próximas 26 semanas.</p><form id="schedule-form" data-id="${esc(id)}" class="row" style="margin-top:13px;align-items:flex-end"><div class="field grow"><label for="release-week">Semana da estreia</label><input id="release-week" name="releaseWeek" type="number" min="${sim().week + 2}" max="${sim().week + 27}" value="${f.scheduledWeek != null ? f.scheduledWeek + 1 : sim().week + Math.max(1, f.remaining) + 1}" required></div><button type="submit" class="btn secondary" ${p.voted ? "disabled" : ""} data-server-action>${icon("calendar")}Agendar</button></form>${(
            sim().calendar || []
          )
            .filter(
              (x) =>
                x.week >= sim().week && x.week < sim().week + 7 && !x.isPlayer,
            )
            .slice(0, 3)
            .map(
              (x) =>
                `<p style="margin-top:8px">S${x.week + 1} · ${esc(x.title)} · ${esc(x.genre)}</p>`,
            )
            .join("")}</section>`
        : ""
    }${distribution.length && !f.distribution ? `<section class="film-section"><h3>Negocie a distribuição</h3><p>O adiantamento é descontado das receitas futuras. Alcance e participação mudam o potencial do lançamento.</p><div class="deal-grid" style="margin-top:13px">${distribution.map((o) => `<article class="deal-card"><h4>${esc(o.partner)}</h4><p>${esc(o.description)}</p><div class="deal-numbers"><div><small>Adiantamento</small><strong>${shortMoney(o.advance)}</strong></div><div><small>Sua fatia da bilheteria</small><strong>${Math.round(o.share <= 1 ? o.share * 100 : o.share)}%</strong></div></div>${button("distribute", "Assinar acordo", { id, cls: "secondary full small", attrs: `data-deal="${esc(o.id)}" data-server-action`, disabled: p.voted })}</article>`).join("")}</div></section>` : f.distribution ? `<section class="film-section"><h3>Distribuição definida</h3><p>${esc(typeof f.distribution === "string" ? f.distribution : f.distribution.partner || "Acordo assinado")}. As receitas entram no extrato conforme o desempenho do filme.${f.distribution.recoupRemaining > 0 ? ` Ainda faltam ${money(f.distribution.recoupRemaining)} para recuperar o adiantamento nas receitas da distribuição.` : ""}</p></section>` : ""}${streaming.length && !f.stream ? `<section class="film-section"><h3>Uma nova janela de exibição</h3><p>Compare as propostas de streaming. A licença é negociada uma vez por produção.</p><div class="deal-grid" style="margin-top:13px">${streaming.map((o) => `<article class="deal-card"><h4>${esc(o.partner)}</h4><p>${esc(o.description)}</p><strong class="gold">${money(o.fee)}</strong>${button("stream", "Aceitar licença", { id, cls: "secondary full small", attrs: `data-partner="${esc(o.partner)}" data-server-action`, disabled: p.voted })}</article>`).join("")}</div></section>` : ""}${f.stream ? `<div class="inline-alert" style="margin-top:20px">Em streaming: ${esc(typeof f.stream === "string" ? f.stream : f.stream.partner || "Licença assinada")}.</div>` : ""}${f.reviews?.length ? `<section class="film-section"><h3>A crítica assistiu.</h3><div class="stack" style="gap:10px">${f.reviews.map((r) => `<article class="review"><div class="row"><div class="score">${r.score}</div><h4>${esc(r.outlet)}</h4></div><p>“${esc(r.text)}”</p></article>`).join("")}</div></section>` : ""}${f.reactions?.length ? `<section class="film-section"><h3>E o público também.</h3>${f.reactions.map(reactionHTML).join("")}</section>` : ""}${
      financial
        ? `<section class="film-section"><h3>A conta desta história</h3>${financial.legacyEstimate ? '<div class="field-note" style="margin-bottom:14px">Produção de uma versão anterior. O detalhamento financeiro foi estimado a partir dos registros preservados; o saldo do estúdio não foi alterado.</div>' : ""}<div class="dialog-finance">${[
            ["Produção", -financial.production],
            ["Equipe", -financial.talent],
            ["Divulgação", -financial.marketing],
            ["Outros investimentos", -financial.other],
            ["Receita líquida", financial.revenue],
            ["Resultado do filme", financial.profit],
          ]
            .map(
              ([l, v]) =>
                `<div><span>${l}</span><strong class="${v > 0 ? "positive" : v < 0 ? "negative" : ""}">${money(v)}</strong></div>`,
            )
            .join(
              "",
            )}</div><p style="margin-top:12px">Receita líquida considera contratos, participações e janelas de exibição. Despesas gerais do estúdio ficam em Finanças.</p></section>`
        : ""
    }${
      f.report
        ? `<section class="film-section"><h3>O que aprendemos</h3>${(
            p.reports || []
          )
            .filter((r) => r.id === id || r.title === f.title)
            .slice(0, 1)
            .map(
              (r) =>
                `<p>${esc(Array.isArray(r.notes) ? r.notes.join(" ") : r.notes)}</p>${(r.insights || []).map((i) => `<p style="margin-top:8px"><strong class="gold">${esc(i.keyword || i.category)}</strong> · ${esc(i.text || i.verdict)}</p>`).join("")}`,
            )
            .join("")}</section>`
        : ""
    }</div></div>`,
    true,
  );
}
function openNegotiation(name, keep = false) {
  const t = sim().talent.find((t) => t.name === name),
    f = film(state.talentProject);
  if (!t || !f) return;
  const old = f.negotiations?.[name],
    signed = f.team?.some((x) => x.name === name),
    refused = old?.status === "Recusado" && old.week === sim().week;
  const previous = keep && modalState?.type === "negotiate" ? modalState : null;
  modalState = {
    type: "negotiate",
    id: f.id,
    name,
    offer: old?.ask ?? previous?.offer ?? t.askingPrice ?? t.cost,
    share: previous?.share ?? old?.share ?? 0,
    creativeControl: previous?.creativeControl ?? false,
  };
  const n = modalState;
  modalLayout(
    "Mercado de profissionais",
    `Uma conversa com ${t.name}.`,
    `<div class="row" style="margin-bottom:22px">${portrait(t, true)}<div><h3 style="font-size:18px">${esc(t.name)}</h3><p class="subtext" style="margin-top:7px">${esc(t.role)} · ${esc(t.specialty)} · Habilidade ${t.skill}</p><p class="subtext" style="font-size:11px;margin-top:7px">${esc(t.personality || "Uma boa proposta precisa fazer sentido para os dois lados.")}</p><span class="pill gold" style="margin-top:9px">${esc(f.title)}</span></div></div>${old ? `<div class="negotiation-response" style="margin-bottom:22px"><h3>${esc(old.status)}</h3><p>${esc(old.feedback || (signed ? "Temos um acordo. Vamos fazer cinema." : refused ? "A conversa foi encerrada por enquanto. Tente novamente em outra semana." : `A contraproposta é ${money(old.ask)}. Você pode revisar as condições antes de responder.`))}</p></div>` : ""}${
      signed
        ? `<div class="field-note">O contrato foi assinado e o cachê está registrado no extrato. Esse profissional faz parte da produção.</div><div class="modal-actions">${button("film", "Voltar à produção", { id: f.id, cls: "secondary" })}${button("close-modal", "Continuar", { ico: "check" })}</div>`
        : `<form id="offer-form" class="stack"><div class="form-row"><div class="field"><label for="offer-amount">Seu cachê · US$ milhões</label><input id="offer-amount" name="offer" type="number" min="0.1" max="50" step="0.01" value="${Math.round(n.offer * 100) / 100}" required ${refused ? "disabled" : ""}><small>Referência de mercado: ${money(t.askingPrice ?? t.cost)}</small></div><div class="field"><label for="offer-share">Participação nas receitas</label><select id="offer-share" name="share" ${refused ? "disabled" : ""}>${options(
            Array.from({ length: 16 }, (_, i) => ({
              value: i,
              label: `${i}% de participação`,
            })),
            n.share,
          )}</select><small>Reduz a pressão sobre o cachê, mas divide receitas futuras.</small></div></div><label class="check-row"><input type="checkbox" id="offer-control" name="creativeControl" ${n.creativeControl ? "checked" : ""} ${refused ? "disabled" : ""}><span>Oferecer controle criativo<small>O profissional decide as prioridades da sua etapa. Uma especialidade diferente pode prejudicar o resultado; essa etapa passa a seguir a direção dele.</small></span></label><div class="field-note">Ofertas muito baixas podem encerrar a negociação. Afinidade com o gênero, relação e personalidade influenciam a resposta. Nenhum dinheiro é pago antes de um acordo.</div><div class="modal-actions">${button("close-modal", "Encerrar conversa", { cls: "ghost" })}<button type="submit" class="btn" ${refused || me().voted ? "disabled" : ""} data-server-action>${icon("arrow")}Enviar proposta</button></div></form>`
    }`,
  );
}
function openCampaign(id) {
  const f = film(id);
  if (!f) return;
  const availableFormats = ["Trailer", "Pôster", "Pré-venda", "Anúncio"].filter(
    (format) =>
      f.campaignWeeks?.[format] !== sim().week &&
      (format !== "Pré-venda" || f.stage === "Pronto"),
  );
  modalState = { type: "campaign", id };
  modalLayout(
    "A história começa antes da estreia",
    `Apresente ${f.title}.`,
    `<p class="subtext" style="margin-bottom:22px">Cada formato trabalha uma parte da expectativa. Investimento não substitui uma boa história, e repetir a campanha tem retornos menores.</p><form id="campaign-form" class="stack"><div class="field"><label for="campaign-format">Formato da campanha</label><select id="campaign-format" name="format" required>${["Trailer", "Pôster", "Pré-venda", "Anúncio"].map((format) => `<option value="${esc(format)}" ${f.campaignWeeks?.[format] === sim().week || (format === "Pré-venda" && f.stage !== "Pronto") ? "disabled" : ""}>${format}${f.campaignWeeks?.[format] === sim().week ? " · feito nesta semana" : format === "Pré-venda" && f.stage !== "Pronto" ? " · exige produção pronta" : ""}</option>`).join("")}</select></div><div class="field"><label for="campaign-cost">Investimento · US$ milhões</label><input id="campaign-cost" name="cost" type="number" min="0.1" max="50" step="0.1" value="1" required></div><div class="budget-summary"><div><small>Expectativa atual</small><strong>${Math.round(f.hype)}</strong></div><div><small>Total já investido</small><strong>${money(f.marketing)}</strong></div></div><div class="field-note">Cada formato recebe verba uma vez por semana. A pré-venda abre com a produção pronta. Acompanhe as reações em Imprensa depois da campanha.</div><div class="modal-actions">${button("film", "Voltar ao filme", { id, cls: "ghost" })}<button type="submit" class="btn" ${me().voted || !availableFormats.length ? "disabled" : ""} data-server-action>${icon("megaphone")}Lançar campanha</button></div></form>`,
  );
}
function openEvent() {
  const e = me().event;
  if (!e) return;
  modalState = { type: "event", id: e.id };
  const choices = e.choices || [
    {
      id: "invest",
      label: "Investir na solução",
      description: "Use parte do caixa para preservar o trabalho.",
      cost: e.cost,
    },
    {
      id: "accept",
      label: "Aceitar as consequências",
      description: "Mantenha o caixa, com impacto sobre a produção.",
      cost: 0,
    },
  ];
  modalLayout(
    "Na mesa do produtor",
    e.title || "A indústria não segue roteiro.",
    `<p class="subtext" style="font-size:14px;margin-bottom:23px">${esc(e.description || e.text)}</p>${e.projectId && film(e.projectId) ? `<div class="pill gold" style="margin-bottom:18px">${esc(film(e.projectId).title)}</div>` : ""}<div class="stack">${choices.map((c) => `<button class="event-choice" data-action="event-choice" data-id="${esc(c.id)}" ${me().voted || c.cost > me().cash ? "disabled" : ""} data-server-action><strong>${esc(c.label)}</strong><p>${esc(c.description)}</p>${c.cost ? `<small>Investimento: ${money(c.cost)}</small>` : "<small>Sem pagamento imediato</small>"}</button>`).join("")}</div>${e.expires != null ? `<p class="subtext" style="font-size:10px;margin-top:18px">Decisão disponível até a semana ${e.expires + 1}. ${esc(e.defaultDescription || (e.defaultLabel ? "Sem resposta: " + e.defaultLabel + "." : "Se você não decidir, o evento seguirá seu curso."))}</p>` : ""}`,
  );
}
function openWeeklyReport() {
  const r = me().weeklyReport;
  if (!r) return;
  modalState = { type: "weekly" };
  modalLayout(
    "A semana em que tudo aconteceu",
    r.title || dateLabel(r.week),
    `<div class="stat-cards"><div class="stat-card"><span class="eyebrow">Entradas</span><strong class="positive">${shortMoney(r.income)}</strong></div><div class="stat-card"><span class="eyebrow">Saídas</span><strong>${shortMoney(r.expenses)}</strong></div><div class="stat-card"><span class="eyebrow">Saldo da semana</span><strong class="${r.income - r.expenses >= 0 ? "positive" : "negative"}">${shortMoney(r.income - r.expenses)}</strong></div></div>${(r.items || []).map((item) => `<div class="report-item">${icon({ release: "film", award: "trophy", finance: "wallet", event: "spark", production: "film", research: "book" }[item.type] || "news")}<div class="grow"><h3>${esc(item.title)}</h3><p>${esc(item.text)}</p>${item.projectId && film(item.projectId) ? `<div style="margin-top:11px">${textButton("film", "Ver produção", item.projectId)}</div>` : ""}</div></div>`).join("")}<div class="modal-actions"><small class="muted">Sua próxima escolha já está esperando.</small>${button("close-modal", "Voltar ao estúdio", { ico: "arrow" })}</div>`,
  );
}
function openHelp() {
  modalState = { type: "help" };
  modalLayout(
    "Guia do produtor",
    "Uma boa história tem etapas.",
    `<ul class="hint-list"><li><span>1</span><div><strong class="gold">Crie o DNA da história.</strong><br>Escolha formato, gênero e cinco ideias. O roteiro nasce dessa combinação. Público, orçamento e foco criativo completam a aposta.</div></li><li><span>2</span><div><strong class="gold">Negocie durante o desenvolvimento.</strong><br>Direção, elenco e roteiro possuem preferências. Cachê, participação e controle criativo mudam a proposta. Vagas de produção são limitadas.</div></li><li><span>3</span><div><strong class="gold">Cuide de cada etapa.</strong><br>Distribua a atenção na escrita, filmagem e pós-produção. A equipe trabalha quando a semana avança. Imprevistos podem pedir uma decisão.</div></li><li><span>4</span><div><strong class="gold">Escolha a sua estreia.</strong><br>Observe tendências e filmes concorrentes. Prepare campanhas, negocie distribuição e agende a data. Séries estreiam por uma licença de streaming.</div></li><li><span>5</span><div><strong class="gold">Escute o público. E faça de novo.</strong><br>Críticas, comentários e pesquisas revelam o que funcionou. Expanda, pesquise e desenvolva franquias. Repetição também pode gerar fadiga.</div></li></ul><div class="field-note">No multiplayer, todos confirmam a semana. Você pode desmarcar enquanto os outros decidem. O caixa é salvo no servidor depois de cada ação; o acesso fica guardado neste navegador.</div><div class="modal-actions">${button("credits", "Créditos e imagens", { cls: "ghost" })}${button("close-modal", "Vamos fazer cinema", { ico: "film" })}</div>`,
  );
}
function openCredits() {
  modalState = { type: "credits" };
  modalLayout(
    "Cinema Tycoon Online · Alpha 0.8",
    "A indústria viva.",
    `<div class="credit-list"><p>Um jogo de gestão cinematográfica da MOON, desenvolvido com Nicolas. Histórias, estúdios, profissionais e veículos de crítica apresentados durante a partida são fictícios. Comentários e resultados são gerados pelas regras da simulação.</p><p><strong class="gold">Fotografia de ambientação</strong><br>Imagens de cinema e bastidores via <a href="https://unsplash.com/photos/movie-theater-interior-KWOcA8_Vu10" target="_blank" rel="noopener noreferrer">Augusto Oazi / Unsplash</a>, <a href="https://unsplash.com/photos/empty-film-studio-with-white-backdrop-elEIyWEj-bM" target="_blank" rel="noopener noreferrer">National Asian Culture Center / Unsplash</a> e <a href="https://unsplash.com/photos/photography-of-cinema-atsUqIm3wxo" target="_blank" rel="noopener noreferrer">Myke Simon / Unsplash</a>. Fotografias de capa do catálogo: Unsplash, usadas como ambientação ilustrativa. Nenhuma imagem representa um filme comercial real.</p><p><strong class="gold">Retratos</strong><br>Fotografias ilustrativas fornecidas pelo <a href="https://randomuser.me" target="_blank" rel="noopener noreferrer">Random User Generator</a>. As pessoas retratadas não endossam este jogo e não correspondem aos nomes fictícios dos profissionais.</p><p><strong class="gold">Interface e som</strong><br>Tipografia DM Sans e Manrope. Ícones vetoriais e efeitos sonoros sintetizados para esta interface. O botão de áudio salva sua preferência neste navegador.</p><p><strong class="gold">Sua partida</strong><br>O progresso é salvo automaticamente. Guarde o acesso neste navegador e use Minhas partidas para alternar entre campanhas. Para jogar com amigos, compartilhe apenas o código da sala.</p></div><div class="modal-actions"><a class="text-btn" href="https://github.com/moonzonerpg/Cinema-tycoon" target="_blank" rel="noopener noreferrer">Repositório do projeto ${icon("link")}</a>${button("close-modal", "Voltar", { cls: "secondary" })}</div>`,
  );
}
function openSaves() {
  modalState = { type: "saves" };
  const saves = savedSessions();
  modalLayout(
    "Histórias que você começou",
    "Minhas partidas.",
    `<div class="stack">${saves.map((s, i) => `<div class="save-row"><div class="studio-monogram">${esc(initials(s.name))}</div><div class="grow"><strong>${esc(s.name)}</strong><small>${s.mode === "solo" ? "Solo" : "Sala privada"} · ${dateLabel(s.week || 0)} · ${esc(s.code)}</small></div>${button("resume", "Continuar", { id: String(i), cls: "secondary small", ico: "play" })}</div>`).join("") || '<p class="subtext">Nenhuma partida foi salva neste navegador ainda.</p>'}</div><div class="modal-actions">${button("menu", "Começar nova campanha", { cls: "ghost" })}${button("close-modal", "Voltar", { cls: "secondary" })}</div>`,
  );
}
function openReleaseConfirm(id) {
  const f = film(id);
  if (!f) return;
  modalState = { type: "release", id };
  const nearby = (sim().calendar || []).filter(
    (c) =>
      !c.isPlayer && c.genre === f.genre && Math.abs(c.week - sim().week) <= 2,
  );
  modalLayout(
    "As luzes vão se apagar",
    `Estrear ${f.title}?`,
    `<p class="subtext" style="font-size:14px">O filme entra em cartaz agora. A primeira bilheteria chega no próximo fechamento semanal.</p><div class="budget-summary"><div><small>Divulgação investida</small><strong>${money(f.marketing)}</strong></div><div><small>Expectativa</small><strong>${Math.round(f.hype)}</strong></div></div><div class="field-note" style="margin-top:20px">${f.distribution ? "A distribuição já foi negociada. As condições assinadas serão usadas nas receitas." : "Sem distribuidora contratada, o estúdio usa a distribuição padrão. Você também pode voltar e comparar as ofertas antes da estreia."}</div>${
      nearby.length
        ? `<div class="warning-box">${nearby.length} lançamento${nearby.length > 1 ? "s" : ""} de ${esc(f.genre)} ${nearby.length > 1 ? "disputam" : "disputa"} essa janela: ${nearby
            .slice(0, 3)
            .map((c) => esc(c.title))
            .join(", ")}.</div>`
        : ""
    }<div class="modal-actions">${button("film", "Rever estratégia", { id, cls: "ghost" })}${button("release", "Abrir as sessões", { id, ico: "play", attrs: "data-server-action" })}</div>`,
  );
}
function openCareerSummary() {
  const r = me().campaignSummary || sim().campaignSummary;
  modalState = { type: "career" };
  modalLayout(
    "A história que seu estúdio escreveu",
    "Balanço da carreira.",
    `<div class="stat-cards"><div class="stat-card"><span class="eyebrow">Filmes e séries</span><strong>${me().projects.length}</strong></div><div class="stat-card"><span class="eyebrow">Prêmios</span><strong>${me().awards.length}</strong></div><div class="stat-card"><span class="eyebrow">Comunidade</span><strong>${compact(me().fans)}</strong></div></div><div class="field-note">${esc(r?.text || r?.description || "Sua carreira continua. O catálogo, a comunidade e as descobertas fazem parte do legado que você construiu.")}</div>${r?.score != null ? `<h3 style="margin-top:24px">Pontuação da carreira: ${number(r.score)}</h3>` : ""}${objectivesHTML(me().objectives || sim().objectives || [])}<div class="modal-actions">${button("menu", "Outra campanha", { cls: "ghost" })}${button("close-modal", "Continuar o legado", { ico: "arrow" })}</div>`,
  );
}
async function createGame(solo) {
  if (state.busy) return;
  const name = $("player-name")?.value.trim(),
    difficulty = $("difficulty")?.value || "standard",
    seed = $("campaign-seed")?.value.trim();
  if (!name) {
    showError("Como podemos chamar você? Preencha seu nome para começar.");
    $("player-name")?.focus();
    return;
  }
  busyUI(true);
  try {
    const d = await api("/api/create", {
      name,
      solo,
      difficulty,
      seed: seed || undefined,
      requestId: uuid(),
    });
    state.session = { code: d.code, secret: d.secret, id: d.id };
    state.response = null;
    state.view = "office";
    safeSet("cinema-player-name", name);
    acceptResponse(d, true);
    sound("success");
  } catch (e) {
    showError(e);
  } finally {
    busyUI(false);
  }
}
async function joinGame(form) {
  if (state.busy) return;
  const fd = new FormData(form),
    name = String(fd.get("name") || "").trim(),
    code = String(fd.get("code") || "")
      .trim()
      .toUpperCase()
      .replace(/\s/g, "");
  if (!/^[A-F0-9]{12}$/.test(code)) {
    showError(
      "O código tem 12 caracteres. Copie exatamente o código que seu amigo compartilhou.",
      true,
    );
    return;
  }
  busyUI(true);
  try {
    const d = await api(`/api/room/${code}/join`, { name, requestId: uuid() });
    state.session = { code, secret: d.secret, id: d.id };
    state.response = null;
    state.view = "office";
    safeSet("cinema-player-name", name);
    closeModal();
    acceptResponse(d, true);
    sound("success");
  } catch (e) {
    showError(e, true);
  } finally {
    busyUI(false);
  }
}
async function filmAction(op, id, args = {}, message = "Decisão registrada.") {
  const d = await play(op, { id, ...args }, { message, local: true });
  if (d) openFilm(id);
}
async function handleAction(el) {
  const action = el.dataset.action,
    id = el.dataset.id;
  if (
    state.busy &&
    !["sound", "close-modal", "help", "credits"].includes(action)
  )
    return;
  switch (action) {
    case "nav":
      navigate(id);
      break;
    case "new-project":
      openWizard();
      break;
    case "sequel":
      openWizard(id);
      break;
    case "film":
      openFilm(id);
      break;
    case "project-filter":
      state.projectFilter = id;
      renderApp();
      break;
    case "industry-tab":
      state.industryTab = id;
      renderApp();
      break;
    case "project-talents":
      state.talentProject = id;
      navigate("talent");
      break;
    case "negotiate":
      openNegotiation(id);
      break;
    case "phase":
      openPhase(id);
      break;
    case "campaign":
      openCampaign(id);
      break;
    case "event":
      openEvent();
      break;
    case "weekly-report":
      openWeeklyReport();
      break;
    case "career-summary":
      openCareerSummary();
      break;
    case "help":
      openHelp();
      break;
    case "credits":
      openCredits();
      break;
    case "saves":
      openSaves();
      break;
    case "close-modal":
      closeModal();
      break;
    case "sound":
      muted = !muted;
      safeSet("cinema-muted", String(muted));
      if (!muted) sound("success");
      el.innerHTML = icon(muted ? "mute" : "sound");
      el.title = muted ? "Ativar sons" : "Silenciar sons";
      el.setAttribute("aria-label", el.title);
      toast(muted ? "Sons silenciados." : "Sons ativados.");
      break;
    case "menu":
      saveSession();
      closeModal();
      state.session = null;
      state.response = null;
      state.menu = true;
      state.pendingRender = false;
      renderEntry();
      window.scrollTo({ top: 0, behavior: "instant" });
      break;
    case "resume": {
      const saved = savedSessions()[Number(id)];
      closeModal();
      await resumeSession(saved);
      break;
    }
    case "create-multi":
      await createGame(false);
      break;
    case "join-dialog": {
      modalState = { type: "join" };
      const name =
        $("player-name")?.value || safeGet("cinema-player-name") || "";
      modalLayout(
        "Melhor com companhia",
        "Entre no mercado dos seus amigos.",
        `<form id="join-form" class="stack"><div class="field"><label for="join-name">Seu nome</label><input id="join-name" name="name" maxlength="32" value="${esc(name)}" required autocomplete="nickname"></div><div class="field"><label for="join-code">Código da sala</label><input id="join-code" name="code" maxlength="20" placeholder="12 caracteres" required autocapitalize="characters" autocomplete="off" spellcheck="false" autofocus><small>Peça o código para quem criou a sala.</small></div><div class="modal-actions">${button("close-modal", "Voltar", { cls: "ghost" })}<button type="submit" class="btn" data-server-action>${icon("link")}Entrar na sala</button></div></form>`,
      );
      break;
    }
    case "copy-code":
      try {
        await navigator.clipboard.writeText(state.session.code);
        toast("Código copiado. Envie para seus amigos.");
      } catch {
        showError(`Copie o código da sala: ${state.session.code}`);
      }
      break;
    case "ready":
      await mutation(`/api/room/${state.session.code}/ready`, {
        secret: state.session.secret,
        ready: !myPlayer()?.ready,
      });
      break;
    case "leave": {
      const code = state.session.code,
        member = state.session.id;
      const d = await mutation(`/api/room/${code}/leave`, {
        secret: state.session.secret,
      });
      if (d) {
        safeSet(
          "cinema-sessions",
          JSON.stringify(
            savedSessions().filter(
              (s) => !(s.code === code && s.id === member),
            ),
          ),
        );
        safeSet("cinema-session", "null");
        state.session = null;
        state.response = null;
        state.menu = true;
        renderEntry();
      }
      break;
    }
    case "vote": {
      const before = sim().week;
      const d = await play("vote", { value: !me().voted });
      if (d && d.sim.week > before && d.sim.me.weeklyReport?.items?.length)
        openWeeklyReport();
      else if (d && d.sim.me.voted)
        toast("Semana confirmada. Aguardando os outros estúdios.");
      break;
    }
    case "keyword": {
      if (modalState?.type !== "wizard") break;
      const y = MODAL.scrollTop;
      modalState.draft.tags[Number(el.dataset.group)] = el.dataset.value;
      drawWizard();
      MODAL.scrollTop = y;
      break;
    }
    case "wizard-next": {
      collectWizard();
      if (modalState.step === 0 && !modalState.draft.title) {
        showError("Dê um título à sua produção antes de continuar.", true);
        $("project-title")?.focus();
        break;
      }
      if (modalState.step === 1 && modalState.draft.tags.some((t) => !t)) {
        showError("Escolha uma ideia em cada uma das cinco categorias.", true);
        break;
      }
      modalState.step++;
      drawWizard();
      break;
    }
    case "wizard-back":
      collectWizard();
      modalState.step = Math.max(0, modalState.step - 1);
      drawWizard();
      break;
    case "wizard-submit": {
      collectWizard();
      const d = modalState.draft;
      if (!Number.isFinite(d.budget) || d.budget < 1 || d.budget > 300) {
        showError("Escolha um orçamento entre US$ 1 e 300 milhões.", true);
        break;
      }
      if (d.budget > me().cash) {
        showError(
          "Esse orçamento é maior que o caixa disponível. Ajuste o investimento para começar.",
          true,
        );
        break;
      }
      const r = await play(
        "project",
        { ...d },
        {
          message: "A produção começou. Agora é hora de reunir a equipe.",
          local: true,
        },
      );
      if (r) {
        const created = r.sim.me.projects.at(-1);
        closeModal();
        state.view = "projects";
        renderApp();
        if (created) openFilm(created.id);
      }
      break;
    }
    case "phase-save": {
      const m = modalState;
      if (!m || m.type !== "phase") break;
      if (film(m.id)?.stage !== m.stage) {
        showError(
          "A produção mudou de etapa enquanto a janela estava aberta. Reabra a produção para definir o novo foco.",
          true,
        );
        break;
      }
      await filmAction(
        "focus",
        m.id,
        { focus: m.focus, stage: m.stage },
        "Direção da etapa definida.",
      );
      break;
    }
    case "release-confirm":
      openReleaseConfirm(id);
      break;
    case "release":
      await filmAction(
        "release",
        id,
        {},
        "As sessões estão abertas. A primeira bilheteria chega no fechamento semanal.",
      );
      break;
    case "polish":
      await filmAction(
        "polish",
        id,
        {},
        "Sessão de testes contratada. A produção volta à pós-produção.",
      );
      break;
    case "report":
      await filmAction(
        "report",
        id,
        {},
        "A pesquisa está pronta. Confira o que o público revelou.",
      );
      break;
    case "festival":
      await filmAction(
        "festival",
        id,
        {},
        "Inscrição confirmada. Acompanhe o próximo ciclo do júri.",
      );
      break;
    case "merch":
      await filmAction(
        "merch",
        id,
        {},
        "Licenciamento contratado. As receitas entram nos próximos fechamentos.",
      );
      break;
    case "distribute":
      await filmAction(
        "distribute",
        id,
        { dealId: el.dataset.deal },
        "Contrato de distribuição assinado.",
      );
      break;
    case "stream":
      await filmAction(
        "stream",
        id,
        { partner: el.dataset.partner },
        "Licença de streaming assinada.",
      );
      break;
    case "event-choice": {
      const d = await play(
        "event",
        { choice: id },
        {
          message:
            "Decisão tomada. As consequências fazem parte da sua história.",
          local: true,
        },
      );
      if (d) closeModal();
      break;
    }
    case "research":
      await play(
        "research",
        { tech: id },
        { message: "Pesquisa concluída. Uma nova capacidade para o estúdio." },
      );
      break;
    case "room":
      await play(
        "room",
        { room: id },
        { message: "Instalação pronta para as próximas produções." },
      );
      break;
    case "upgrade":
      await play(
        "upgrade",
        {},
        { message: "Seu estúdio cresceu. Novas possibilidades estão abertas." },
      );
      break;
    case "staff":
      await play(
        "staff",
        {},
        { message: "Uma nova pessoa se juntou à equipe permanente." },
      );
      break;
    case "refresh":
      await refresh(true);
      break;
  }
}
document.addEventListener("click", (e) => {
  const el = e.target.closest("button[data-action]");
  if (!el || el.disabled) return;
  if (!["sound", "keyword"].includes(el.dataset.action)) sound();
  handleAction(el).catch((err) => showError(err, MODAL.open));
});
document.addEventListener("submit", async (e) => {
  const form = e.target;
  if (!(form instanceof HTMLFormElement)) return;
  e.preventDefault();
  if (state.busy) return;
  if (!form.reportValidity()) return;
  try {
    switch (form.id) {
      case "new-game-form":
        await createGame(true);
        break;
      case "join-form":
        await joinGame(form);
        break;
      case "studio-form": {
        const fd = new FormData(form);
        await mutation(
          `/api/room/${state.session.code}/studio`,
          {
            secret: state.session.secret,
            studio: String(fd.get("studio")).trim(),
            origin: String(fd.get("origin")),
          },
          {
            message:
              "Seu estúdio está de portas abertas. Vamos criar a primeira história.",
          },
        );
        break;
      }
      case "offer-form": {
        const n = modalState;
        if (n?.type !== "negotiate") break;
        n.offer = Number($("offer-amount").value);
        n.share = Number($("offer-share").value);
        n.creativeControl = $("offer-control").checked;
        const name = n.name;
        const d = await play(
          "offer",
          {
            id: n.id,
            talent: n.name,
            offer: n.offer,
            share: n.share,
            creativeControl: n.creativeControl,
          },
          { local: true },
        );
        if (d) openNegotiation(name, true);
        break;
      }
      case "campaign-form": {
        const id = modalState?.id;
        if (!id) break;
        const fd = new FormData(form);
        const d = await play(
          "campaign",
          { id, format: fd.get("format"), cost: Number(fd.get("cost")) },
          {
            local: true,
            message: "Campanha no ar. Confira as reações na Imprensa.",
          },
        );
        if (d) openFilm(id);
        break;
      }
      case "schedule-form": {
        const fd = new FormData(form),
          id = form.dataset.id;
        const d = await play(
          "schedule",
          { id, releaseWeek: Number(fd.get("releaseWeek")) - 1 },
          {
            local: true,
            message:
              "A data está no calendário. A indústria já pode se preparar.",
          },
        );
        if (d) openFilm(id);
        break;
      }
      case "post-form": {
        const fd = new FormData(form);
        await play(
          "post",
          { message: String(fd.get("message")) },
          { message: "Publicado. A conversa já começou." },
        );
        break;
      }
      case "loan-form": {
        const fd = new FormData(form),
          op = e.submitter?.value || "loan";
        await play(
          op,
          { amount: Number(fd.get("amount")) },
          {
            message:
              op === "repay"
                ? "Amortização registrada."
                : "Crédito depositado no caixa do estúdio.",
          },
        );
        break;
      }
    }
  } catch (err) {
    showError(err, MODAL.open);
  }
});
document.addEventListener("input", (e) => {
  const el = e.target;
  if (el.closest("form") && !el.closest("dialog")) state.formDirty = true;
  if (el.dataset?.allocation != null) {
    adjustAllocation(Number(el.dataset.allocation), Number(el.value));
    return;
  }
  if (el.id === "talent-search") {
    state.talentSearch = el.value;
    if ($("talent-grid")) $("talent-grid").innerHTML = talentCards();
  }
  if (el.id === "project-budget") {
    const value = Number(el.value);
    if ($("budget-cost")) $("budget-cost").textContent = money(value);
    if ($("budget-left"))
      $("budget-left").textContent = money(me().cash - value);
  }
});
document.addEventListener("change", (e) => {
  const el = e.target;
  if (el.id === "talent-role") {
    state.talentRole = el.value;
    $("talent-grid").innerHTML = talentCards();
  }
  if (el.id === "talent-project") {
    state.talentProject = el.value;
    $("talent-grid").innerHTML = talentCards();
  }
  if (el.id === "project-parent" && modalState?.type === "wizard") {
    const parent = film(el.value);
    if (parent) {
      $("project-kind").value = parent.kind;
      $("project-genre").value = parent.genre;
      $("project-franchise").value = parent.franchise || parent.title;
      modalState.draft.tags = parent.tags
        ? [...parent.tags]
        : Array(5).fill("");
      modalState.draft.audienceTarget = parent.audienceTarget || "Geral";
    }
  }
});
document.addEventListener(
  "error",
  (e) => {
    if (e.target instanceof HTMLImageElement) {
      e.target.hidden = true;
      e.target.setAttribute("aria-hidden", "true");
    }
  },
  true,
);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && state.session) refresh();
});
window.addEventListener("online", () => {
  if (state.session) refresh();
});
setInterval(() => {
  if (!document.hidden && state.session && !state.menu) refresh();
}, 6000);
renderEntry();
try {
  const prior = JSON.parse(safeGet("cinema-session") || "null");
  if (validSession(prior)) resumeSession(prior);
} catch {}
