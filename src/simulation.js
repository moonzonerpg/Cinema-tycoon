import {
  genres,
  talent,
  upgrades,
  research,
  rooms,
  keywords,
  genreTargets,
  phaseTargets,
  originCatalog,
  difficultyCatalog,
  distributorCatalog,
  streamerCatalog,
} from "./catalog.js";
import {
  round,
  clamp,
  hash,
  pick,
  fail,
  text,
  amount,
  allocation,
  activeStages,
  unfinished,
  total,
  addNews,
} from "./game-utils.js";
import {
  scriptFrom,
  normalizeTags,
  evaluateScript,
  marketState,
  initRivals,
  prepareRivalWeek,
  theatricalWeek,
  calendarFor,
  chartsFor,
} from "./market.js";
import {
  filmReception,
  postReactions,
  makeEvent,
  publicEvent,
} from "./narrative.js";
export { genres, talent, upgrades, research, rooms };
const VERSION = 8;
const own = (object, key) => Object.prototype.hasOwnProperty.call(object, key);

function ledger(player, week, label, value) {
  player.ledger.unshift({ week, label, value: round(value) });
  player.ledger = player.ledger.slice(0, 240);
}
function spend(player, week, label, value) {
  if (!Number.isFinite(value) || value < 0) fail("Custo inválido.");
  if (player.cash + 0.000001 < value)
    fail("Saldo insuficiente. Reduza o investimento ou consulte o Financeiro.");
  player.cash = round(player.cash - value);
  if (value) ledger(player, week, label, -value);
}
function credit(player, week, label, value) {
  if (!Number.isFinite(value) || value < 0) fail("Receita inválida.");
  player.cash = round(player.cash + value);
  if (value) ledger(player, week, label, value);
}
function updateFinancials(film) {
  const f = film.financials;
  f.profit = round(f.revenue - f.production - f.talent - f.marketing - f.other);
  return f;
}
function creditFilm(player, film, week, label, grossReceipt) {
  const share = clamp(
    film.team.reduce((sum, t) => sum + (t.share || 0), 0),
    0,
    30,
  );
  const participation = round((grossReceipt * share) / 100);
  const net = round(grossReceipt - participation);
  film.participationPaid = round((film.participationPaid || 0) + participation);
  film.financials.revenue = round(film.financials.revenue + net);
  updateFinancials(film);
  credit(player, week, label, net);
  return net;
}
function addReport(player, type, title, message, projectId) {
  if (!player.weeklyReport) return;
  player.weeklyReport.items.push({
    type,
    title,
    text: message,
    ...(projectId ? { projectId } : {}),
  });
  player.weeklyReport.items = player.weeklyReport.items.slice(-14);
}
function findProject(player, id) {
  const film = player.projects.find((item) => item.id === id);
  if (!film) fail("Projeto não encontrado.");
  return film;
}
function legacyFinancials(film) {
  const revenue = round(
    (film.gross || 0) * 0.48 +
      (film.stream
        ? film.budget * (0.25 + (film.quality || 0) / 100) +
          (film.gross || 0) * 0.04
        : 0),
  );
  return {
    production: film.budget || 0,
    talent: total(film.team || [], "cost"),
    marketing: film.marketing || 0,
    other: 0,
    revenue,
    profit: 0,
    legacyEstimate: true,
  };
}

/** Additive migration: never rewrites a player's existing money, films, tokens or week. */
export function init(state) {
  state.week ??= 0;
  state.news ??= [];
  state.players ??= [];
  state.campaign ??= {};
  state.campaign.seed = String(
    state.campaign.seed ||
      `legacy-${state.created || state.players.map((p) => p.id).join("-") || "cinema"}`,
  ).slice(0, 64);
  state.campaign.difficulty = own(difficultyCatalog, state.campaign.difficulty)
    ? state.campaign.difficulty
    : "standard";
  state.campaign.startedWeek ??= 0;
  const difficulty = difficultyCatalog[state.campaign.difficulty];
  for (const [playerIndex, player] of state.players.entries()) {
    player.randomKey ??= `player-${playerIndex}`;
    if (player.originConfigured == null)
      player.originConfigured =
        typeof player.cash === "number" && Array.isArray(player.projects);
    player.cash ??= difficulty.cash;
    player.rep ??= 10;
    player.projects ??= [];
    player.ledger ??= [];
    player.posts ??= [];
    player.awards ??= [];
    player.debt ??= 0;
    player.voted ??= false;
    player.origin ??= "independent";
    player.xp ??= player.projects.filter((f) => f.quality > 0).length * 20;
    player.rp ??= 15;
    player.level ??= 0;
    player.tech ??= [];
    player.staff ??= 0;
    player.history ??= [];
    player.goals ??= [];
    player.event ??= null;
    player.rooms ??= [];
    player.fans ??= 0;
    player.reports ??= [];
    player.relationships ??= {};
    player.discoveries ??= [];
    player.eventHistory ??= [];
    player.nextEvent ??=
      state.week +
      3 +
      Math.floor(hash(state.campaign.seed + player.randomKey) * 3);
    player.weeklyReport ??= {
      week: state.week,
      title: "Um novo capítulo para seu estúdio",
      items: [
        {
          type: "welcome",
          title: "Sua próxima decisão",
          text: "Crie um projeto, monte a equipe e escolha quando disputar a atenção do público.",
        },
      ],
      income: 0,
      expenses: 0,
    };
    for (const film of player.projects) {
      film.focus ??= [34, 33, 33];
      film.duration ??= Math.max(4, Math.ceil(film.budget / 18) + 3);
      film.remaining ??= unfinished(film) ? film.duration : 0;
      film.gameSeed ??= `${state.campaign.seed}:legacy:${film.id}`;
      film.stageControl ??= {};
      film.risk ??= 0;
      film.merchWeeks ??= 0;
      film.polish ??= 0;
      film.stageFocus ??= {};
      film.audienceTarget ??= "Geral";
      film.negotiations ??= {};
      film.team ??= [];
      film.tags = normalizeTags(film.tags);
      film.marketing ??= 0;
      film.marketingMix ??= {};
      film.campaignWeeks ??= {};
      film.eventHype ??= 0;
      film.hype ??= 0;
      film.gross ??= 0;
      film.domestic ??= 0;
      film.international ??= 0;
      film.age ??= 0;
      film.quality ??= 0;
      film.critic ??= 0;
      film.audience ??= 0;
      film.stream ??= false;
      film.merch ??= false;
      film.financials ??= legacyFinancials(film);
      updateFinancials(film);
      film.reviews ??= [];
      film.reactions ??= [];
      film.last ??= 0;
      film.participationPaid ??= 0;
      if (film.quality && film.releaseWeek == null)
        film.releaseWeek = Math.max(0, state.week - (film.age || 0));
      if (film.quality && !film.story)
        film.story = evaluateScript(film, player);
      if (film.quality && !film.reviews.length)
        Object.assign(film, filmReception(state, film, film.story));
    }
    if (player.event && !player.event.choices) {
      player.event = {
        ...player.event,
        id: `legacy-event-${player.id}`,
        title: "Uma decisão de produção",
        description: player.event.text,
        expires: state.week + 2,
        defaultChoice: "accept",
        choices: [
          {
            id: "invest",
            label: "Financiar a solução",
            description: `Custa US$ ${player.event.cost || 1.5} mi e preserva a produção.`,
            cost: player.event.cost || 1.5,
            effect: { rep: 2 },
          },
          {
            id: "accept",
            label: "Adaptar o planejamento",
            description: "Sem custo; -3 de execução nos projetos em andamento.",
            cost: 0,
            effect: { quality: -3, rep: -2 },
          },
        ],
      };
    }
  }
  initRivals(state);
  state.schemaVersion = VERSION;
}

export function configureStudio(state, player, options = {}) {
  init(state);
  const origin = options.origin || "independent";
  const selected = originCatalog.find((item) => item.id === origin);
  if (!selected) fail("Escolha uma origem válida para o estúdio.");
  if (player.originConfigured) return;
  player.origin = origin;
  player.originConfigured = true;
  player.cash = round(player.cash + selected.cashBonus);
  if (origin === "auteur") {
    player.rp += 15;
    player.rep += 5;
  }
  ledger(player, state.week, `Capital inicial: ${selected.name}`, player.cash);
}

function occupiedBy(state, name) {
  for (const player of state.players)
    for (const film of player.projects)
      if (unfinished(film) && film.team.some((person) => person.name === name))
        return {
          busyWith: `${player.studio}: ${film.title}`,
          busyUntil: state.week + film.remaining,
        };
  for (const rival of state.rivals)
    if (rival.production?.teamNames?.includes(name))
      return {
        busyWith: `${rival.name}: ${rival.production.title}`,
        busyUntil: rival.production.releaseWeek,
      };
  return null;
}
function talentQuote(state, player, film, person, terms = {}) {
  const relationship = clamp(player.relationships[person.name] || 0, -20, 30);
  const genreFit = film && person.specialty === film.genre;
  const movement =
    0.94 +
    hash(
      state.campaign.seed +
        person.name +
        ":demand:" +
        Math.floor(state.week / 12),
    ) *
      0.18;
  let ask =
    person.cost *
    movement *
    (genreFit ? 0.92 : 1.04) *
    (person.personality === "Estrela" ? 1.12 : 1);
  ask *= 1 - Math.min(0.17, player.rep * 0.0015) - relationship * 0.003;
  if (player.tech.includes("casting")) ask *= 0.92;
  if (terms.creativeControl)
    ask *=
      person.personality === "Artista"
        ? 0.78
        : person.role !== "Elenco"
          ? 0.92
          : 0.98;
  const expectedReceipt = film
    ? Math.max(film.budget * 0.9, Math.pow(film.budget, 0.63) * 8)
    : 0;
  const shareValue =
    ((expectedReceipt * (terms.share || 0)) / 100) *
    (person.personality === "Pragmático" ? 0.85 : 0.6);
  return {
    ask: round(Math.max(0.1, ask - shareValue)),
    baseAsk: round(Math.max(0.1, ask)),
    relationship,
  };
}
function negotiatedOffer(state, player, film, body) {
  const person = talent.find((item) => item.name === body.talent);
  if (!person || film.stage !== "Desenvolvimento")
    fail("Contrate a equipe durante o desenvolvimento do projeto.");
  if (film.team.some((item) => item.role === person.role))
    fail("Essa função já está preenchida neste projeto.");
  const occupied = occupiedBy(state, person.name);
  if (occupied)
    fail(
      `Profissional ocupado em ${occupied.busyWith} até a semana ${occupied.busyUntil + 1}.`,
    );
  const offer = amount(body.offer, 0.1, 50);
  const share = body.share == null ? 0 : amount(body.share, 0, 15);
  if (film.team.reduce((sum, item) => sum + (item.share || 0), 0) + share > 30)
    fail(
      "As participações da equipe podem somar no máximo 30% das receitas recebidas pelo estúdio.",
    );
  if (body.creativeControl != null && typeof body.creativeControl !== "boolean")
    fail("Termo de liberdade criativa inválido.");
  const creativeControl = body.creativeControl === true;
  const controlStage =
    person.role === "Roteiro" ? "Desenvolvimento" : "Filmagem";
  if (
    creativeControl &&
    film.stageControl[controlStage] &&
    film.stageControl[controlStage].name !== person.name
  )
    fail(
      `O controle criativo da etapa de ${controlStage.toLowerCase()} já pertence a ${film.stageControl[controlStage].name}. Negocie cachê ou participação nas receitas.`,
    );
  const record = film.negotiations[person.name];
  if (
    record?.status === "Recusado" &&
    (record.cooldownUntil ?? record.week + 1) > state.week
  )
    fail(
      `A negociação foi encerrada. Uma nova conversa será possível na semana ${(record.cooldownUntil ?? record.week + 1) + 1}.`,
    );
  const old = record?.week === state.week ? record : null;
  const quote = talentQuote(state, player, film, person, {
    share,
    creativeControl,
  });
  const sameTerms =
    old && old.share === share && old.creativeControl === creativeControl;
  const threshold =
    sameTerms && old.status === "Contraproposta" ? old.ask : quote.ask;
  if (offer >= threshold) {
    spend(player, state.week, `Contrato: ${person.name}`, offer);
    film.team.push({
      ...person,
      cost: offer,
      share,
      creativeControl,
      controlStage: creativeControl ? controlStage : null,
    });
    if (creativeControl) {
      film.stageFocus[controlStage] = [
        ...phaseTargets[controlStage][person.specialty],
      ];
      film.stageControl[controlStage] = {
        name: person.name,
        specialty: person.specialty,
      };
    }
    film.financials.talent = round(film.financials.talent + offer);
    updateFinancials(film);
    film.negotiations[person.name] = {
      status: "Assinado",
      ask: offer,
      week: state.week,
      round: (old?.round || 0) + 1,
      share,
      creativeControl,
      feedback: `Contrato fechado. ${share ? `${share}% dos recebimentos futuros do estúdio serão destinados a ${person.name}.` : "Cachê fixo, sem participação nas receitas."}${creativeControl ? ` ${person.name} define as prioridades de ${controlStage.toLowerCase()} segundo sua especialidade em ${person.specialty.toLowerCase()}.` : ""}`,
    };
    player.relationships[person.name] = clamp(quote.relationship + 2, -20, 30);
    return;
  }
  const attempts = (old?.round || 0) + 1;
  if (offer < quote.ask * 0.45 || attempts >= 3) {
    player.relationships[person.name] = clamp(
      quote.relationship - (offer < quote.ask * 0.45 ? 3 : 1),
      -20,
      30,
    );
    film.negotiations[person.name] = {
      status: "Recusado",
      ask: quote.ask,
      week: state.week,
      round: attempts,
      share,
      creativeControl,
      cooldownUntil: state.week + 1,
      feedback:
        "A proposta ficou longe de um acordo. Nenhum dinheiro foi cobrado. Você pode retomar a conversa na próxima semana, se a produção ainda estiver em desenvolvimento.",
    };
  } else {
    const concession =
      person.personality === "Parceiro"
        ? 0.1
        : person.personality === "Estrela"
          ? 0.025
          : 0.065;
    const counter = round(
      Math.max(0.1, quote.ask * (1 - concession * attempts)),
    );
    film.negotiations[person.name] = {
      status: "Contraproposta",
      ask: counter,
      week: state.week,
      round: attempts,
      share,
      creativeControl,
      feedback: `${person.name} pede US$ ${counter} mi com os termos atuais.${person.personality === "Artista" && !creativeControl ? " Liberdade criativa tornaria a proposta mais interessante." : person.personality === "Pragmático" && share === 0 ? " Uma participação nas receitas pode reduzir o cachê." : " Aceitar a contraproposta encerra a negociação."} Nenhum valor foi cobrado.`,
    };
  }
}

function distributionOffers(player, film) {
  if (film.kind !== "Filme" || film.stage !== "Pronto" || film.distribution)
    return [];
  return distributorCatalog.map((deal) => ({
    ...deal,
    advance: round(film.budget * deal.advance),
    recoupable: deal.advance > 0,
    description: deal.description,
  }));
}
function streamingOffers(state, player, film) {
  if (
    film.stream ||
    !(
      film.stage === "Encerrado" ||
      (film.kind === "Série" && film.stage === "Pronto")
    )
  )
    return [];
  const screening = film.quality ? film : structuredClone(film);
  if (!screening.quality) score(state, player, screening);
  // Acquirers see a private screening. Bigger budgets do not guarantee a profitable license.
  const qualityValue = 0.2 + Math.pow(screening.quality / 100, 2.1) * 1.5;
  const audienceFit = 0.75 + (screening.story?.fit ?? 75) / 300;
  const trend =
    marketState(state).trends.find((item) => item.genre === film.genre)
      ?.demand || 1;
  const base =
    Math.pow(film.budget, 0.78) *
      (film.kind === "Série" ? 2.65 : 0.7) *
      qualityValue *
      audienceFit *
      (0.9 + trend * 0.1) +
    film.gross * 0.025;
  return streamerCatalog
    .map((partner) => {
      const affinity = partner.genres.includes(film.genre) ? 1.14 : 0.92;
      const demand =
        0.94 +
        hash(
          `${film.gameSeed || film.id}:license:${partner.partner}:${Math.floor(state.week / 4)}`,
        ) *
          0.13;
      const fee = round(
        base *
          partner.multiplier *
          affinity *
          demand *
          (player.tech.includes("restoration") ? 1.15 : 1),
      );
      return {
        id: partner.partner,
        partner: partner.partner,
        fee,
        description: `${partner.description} Licença única; não pode ser vendida novamente.`,
        expires: state.week + (4 - (state.week % 4)),
      };
    })
    .sort((a, b) => b.fee - a.fee);
}
function focusFit(points, target) {
  return clamp(
    100 -
      points.reduce(
        (sum, value, index) => sum + Math.abs(value - target[index]),
        0,
      ) *
        0.65,
    15,
    100,
  );
}
function score(state, player, film) {
  if (film.quality) return;
  const story = evaluateScript(film, player);
  const specialists = ["Direção", "Elenco", "Roteiro"].map((role) =>
    film.team.find((person) => person.role === role),
  );
  const teamScore =
    specialists.reduce(
      (sum, person) =>
        sum +
        (person
          ? person.skill +
            (person.specialty === film.genre ? 5 : 0) +
            ((player.relationships[person.name] || 0) > 5 ? 2 : 0)
          : 47),
      0,
    ) / 3;
  const focus = focusFit(film.focus, genreTargets[film.genre]);
  const phases =
    activeStages.reduce(
      (sum, stage) =>
        sum +
        focusFit(
          film.stageFocus[stage] || [34, 33, 33],
          phaseTargets[stage][film.genre],
        ),
      0,
    ) / 3;
  const expensive = [
    "Ação",
    "Animação",
    "Fantasia",
    "Ficção científica",
  ].includes(film.genre);
  const scale = clamp(
    Math.log1p(film.budget) / Math.log1p(expensive ? 18 : 8),
    0.25,
    1.15,
  );
  let infrastructure =
    (player.tech.includes("writing") ? 4 : 0) +
    (player.tech.includes("camera") ? 4 : 0) +
    (player.tech.includes("casting") && film.team.length === 3 ? 3 : 0) +
    (player.rooms.includes("sound") ? 3 : 0) +
    (player.rooms.includes("visual") ? (expensive ? 4 : 1) : 0) +
    Math.min(5, player.staff * 0.75) +
    (player.origin === "auteur" ? 4 : 0);
  infrastructure = Math.min(17, infrastructure);
  const control = film.team
    .filter((person) => person.creativeControl)
    .reduce(
      (sum, person) => sum + (person.personality === "Artista" ? 2 : 1),
      0,
    );
  const execution = clamp(
    teamScore * 0.4 +
      focus * 0.22 +
      phases * 0.12 +
      scale * 16 +
      infrastructure +
      film.polish * 3 +
      control -
      film.risk,
    18,
    96,
  );
  const luck = (hash(`${film.gameSeed || film.id}:quality`) - 0.5) * 12;
  film.execution = Math.round(execution);
  film.story = story;
  film.quality = clamp(
    Math.round(
      story.coherence * 0.24 +
        story.originality * 0.14 +
        execution * 0.54 +
        story.fit * 0.08 +
        luck,
    ),
    8,
    98,
  );
  film.critic = clamp(
    Math.round(
      film.quality +
        (story.originality - 65) * 0.08 +
        (hash(`${film.gameSeed || film.id}:critic`) - 0.5) * 10,
    ),
    5,
    99,
  );
  film.audience = clamp(
    Math.round(
      film.quality +
        (story.fit - 75) * 0.16 +
        (hash(`${film.gameSeed || film.id}:audience`) - 0.5) * 12 -
        (film.hype > 80 && film.quality < 65 ? 5 : 0),
    ),
    5,
    99,
  );
  Object.assign(film, filmReception(state, film, story));
}
function registerRelease(state, player, film) {
  if (film.rewardedRelease) return;
  film.rewardedRelease = true;
  player.xp += 20;
  player.rp += 10;
  player.rep = clamp(player.rep + Math.round((film.critic - 62) / 9), 0, 100);
  for (const person of film.team)
    player.relationships[person.name] = clamp(
      (player.relationships[person.name] || 0) +
        (film.quality >= 72 ? 3 : film.quality < 50 ? -2 : 1),
      -20,
      30,
    );
  addNews(
    state,
    `${player.studio} lançou ${film.title}: ${film.critic}/100 na crítica e ${film.audience}/100 entre o público.`,
    { type: "release", projectId: film.id, studio: player.studio },
  );
  addReport(
    player,
    "release",
    `${film.title} chegou ao público`,
    `${film.critic}/100 na crítica; ${film.audience}/100 entre o público. Veja as opiniões e a ficha financeira do filme.`,
    film.id,
  );
}
function releaseFilm(state, player, film) {
  if (film.kind !== "Filme")
    fail("Séries estreiam por um contrato de streaming.");
  if (film.stage !== "Pronto") fail("Conclua a produção antes de estrear.");
  score(state, player, film);
  film.stage = "Em cartaz";
  film.age = 0;
  film.releaseWeek = state.week;
  film.scheduledWeek = null;
  registerRelease(state, player, film);
}
function franchiseState(player, name, week) {
  const films = player.projects.filter(
    (f) => f.franchise === name && f.quality > 0,
  );
  const reputation = films.length
    ? Math.round(films.reduce((sum, f) => sum + f.audience, 0) / films.length)
    : 50;
  const recent = films.filter((f) => week - (f.releaseWeek || 0) < 16).length;
  return {
    name,
    films: films.length,
    reputation,
    fatigue: Math.min(85, Math.max(0, recent - 1) * 24),
    gross: total(films, "gross"),
  };
}
function createProject(state, player, body) {
  if (player.projects.filter(unfinished).length >= upgrades[player.level].slots)
    fail(
      "Todos os espaços de produção estão ocupados. Aguarde uma conclusão ou expanda o estúdio.",
    );
  if (player.projects.length >= 150)
    fail(
      "Esta campanha atingiu 150 projetos. Comece outra campanha para experimentar uma nova indústria.",
    );
  const title = text(body.title),
    genre = body.genre,
    kind = body.kind;
  if (!title || !genres.includes(genre) || !["Filme", "Série"].includes(kind))
    fail("Defina título, gênero e formato do projeto.");
  const budget = amount(body.budget, 1, 300);
  const tags = normalizeTags(body.tags);
  const script = scriptFrom(tags);
  const focus = allocation(body.focus);
  const audienceTarget = body.audienceTarget || "Geral";
  if (!["Geral", "Família", "Adulto", "Jovem"].includes(audienceTarget))
    fail("Escolha um público válido.");
  let parent = null,
    franchise = text(body.franchise);
  if (body.parentId) {
    parent = findProject(player, body.parentId);
    if (!parent.quality)
      fail("Uma continuação precisa de um filme anterior já lançado.");
    if (parent.kind !== kind)
      fail("A continuação deve manter o formato da obra anterior.");
    franchise = parent.franchise || parent.title;
  }
  const duration =
    Math.max(4, Math.ceil(budget / 18) + 3) -
    (player.tech.includes("workflow") && budget > 18 ? 1 : 0);
  const series = franchise
    ? franchiseState(player, franchise, state.week)
    : null;
  const franchiseBoost = series?.films
    ? clamp(
        1 +
          (series.reputation - 50) * 0.003 -
          Math.max(0, series.fatigue) * 0.003,
        0.78,
        1.18,
      )
    : 1;
  spend(player, state.week, `Produção: ${title}`, budget);
  if (parent && !parent.franchise) parent.franchise = franchise;
  const film = {
    id: crypto.randomUUID(),
    gameSeed: `${state.campaign.seed}:project:${player.randomKey}:${player.projects.length}`,
    title,
    genre,
    kind,
    budget,
    script,
    tags: [...tags],
    negotiations: {},
    franchise,
    parentId: parent?.id || null,
    franchiseBoost,
    stage: "Desenvolvimento",
    focus,
    audienceTarget,
    stageFocus: {},
    stageControl: {},
    polish: 0,
    duration,
    remaining: duration,
    risk: 0,
    team: [],
    marketing: 0,
    marketingMix: {},
    campaignWeeks: {},
    hype: series?.films
      ? Math.max(
          0,
          Math.round((series.reputation - 40) * 0.35 - series.fatigue * 0.15),
        )
      : 0,
    eventHype: 0,
    gross: 0,
    domestic: 0,
    international: 0,
    age: 0,
    quality: 0,
    critic: 0,
    audience: 0,
    stream: false,
    merch: false,
    merchWeeks: 0,
    reviews: [],
    reactions: [],
    last: 0,
    participationPaid: 0,
    createdWeek: state.week,
    financials: {
      production: budget,
      talent: 0,
      marketing: 0,
      other: 0,
      revenue: 0,
      profit: -budget,
    },
  };
  player.projects.push(film);
  addNews(
    state,
    `${player.studio} anunciou ${title}, ${kind.toLowerCase()} de ${genre.toLowerCase()}.`,
    { type: "production", projectId: film.id, studio: player.studio },
  );
}
function post(state, player, message, film, format) {
  const seed = `${state.campaign.seed}:${player.randomKey}:${message}:${state.week}`;
  const reach =
    (player.fans * 0.8 + player.rep * 95 + (film?.hype || 3) * 180 + 500) *
    (0.8 + hash(seed) * 0.45);
  const views = Math.round(reach);
  const likes = Math.round(views * (0.035 + hash(seed + ":likes") * 0.035));
  player.posts.unshift({
    id: crypto.randomUUID(),
    week: state.week,
    message,
    projectId: film?.id || null,
    format: format || "Publicação",
    views,
    likes,
    comments: Math.round(likes * (0.07 + hash(seed + ":comments") * 0.1)),
    shares: Math.round(likes * 0.08),
    reactions: postReactions(state, player, message, film, format),
  });
  player.posts = player.posts.slice(0, 100);
}
function campaign(state, player, film, body) {
  if (["Encerrado", "Em cartaz", "Streaming"].includes(film.stage))
    fail("A campanha de pré-lançamento já terminou.");
  if (!["Trailer", "Pôster", "Pré-venda", "Anúncio"].includes(body.format))
    fail("Escolha um formato de campanha válido.");
  if (film.campaignWeeks[body.format] === state.week)
    fail(
      "Esse formato já recebeu verba nesta semana. Avance o calendário antes de reforçá-lo.",
    );
  if (body.format === "Pré-venda" && film.stage !== "Pronto")
    fail("A pré-venda abre quando o filme está pronto para estrear.");
  const cost = amount(body.cost, 0.1, 50);
  spend(player, state.week, `${body.format}: ${film.title}`, cost);
  film.marketing = round(film.marketing + cost);
  film.financials.marketing = film.marketing;
  updateFinancials(film);
  film.marketingMix[body.format] = round(
    (film.marketingMix[body.format] || 0) + cost,
  );
  film.campaignWeeks[body.format] = state.week;
  const diversity = Object.keys(film.marketingMix).length;
  const posterFit =
    body.format === "Pôster" &&
    ["Animação", "Fantasia", "Terror"].includes(film.genre)
      ? 1.08
      : 1;
  const efficiency =
    (player.tech.includes("marketing") ? 1.2 : 1) *
    (player.origin === "commercial" ? 1.15 : 1) *
    posterFit;
  const base =
    16 * Math.log1p(film.marketing) * efficiency +
    Math.max(0, diversity - 1) * 3;
  film.hype = round(
    clamp(
      base +
        film.eventHype +
        (film.parentId ? (film.franchiseBoost - 1) * 60 : 0),
      0,
      140,
    ),
  );
  if (body.format === "Pré-venda")
    film.preorders = Math.round(Math.max(0, film.hype) * 1100); // reservations, no early cash; final tickets are counted only at release.
  post(
    state,
    player,
    `${film.title} • ${body.format}. ${body.format === "Pré-venda" ? "Reservas abertas para a estreia." : `Uma nova história de ${film.genre.toLowerCase()} está chegando.`}`,
    film,
    body.format,
  );
}

function resolveEvent(state, player, choiceId, expired = false) {
  const event = player.event;
  if (!event) fail("Nenhuma decisão pendente.");
  const choice = event.choices?.find((item) => item.id === choiceId);
  if (!choice) fail("Escolha uma das respostas disponíveis.");
  spend(player, state.week, `Decisão: ${event.title}`, choice.cost || 0);
  const effect = choice.effect || {};
  const affected = event.projectId
    ? player.projects.filter((f) => f.id === event.projectId)
    : player.projects.filter(unfinished);
  for (const film of affected) {
    if (choice.cost) {
      film.financials.other = round(film.financials.other + choice.cost);
      updateFinancials(film);
    }
    if (effect.quality && !film.quality)
      film.risk = clamp(film.risk - effect.quality, -15, 30);
    if (effect.delay && unfinished(film)) {
      film.remaining += effect.delay;
      film.duration += effect.delay;
      if (
        film.scheduledWeek != null &&
        film.scheduledWeek < state.week + film.remaining
      ) {
        film.scheduledWeek = state.week + film.remaining;
        addReport(
          player,
          "schedule",
          "Estreia reagendada",
          `${film.title} passou para a semana ${film.scheduledWeek + 1} após a mudança na produção.`,
          film.id,
        );
      }
    }
    if (effect.hype) {
      film.eventHype = round(film.eventHype + effect.hype);
      film.hype = clamp(round(film.hype + effect.hype), 0, 140);
    }
    if (effect.income)
      creditFilm(
        player,
        film,
        state.week,
        `Parceria: ${film.title}`,
        effect.income,
      );
  }
  player.rep = clamp(player.rep + (effect.rep || 0), 0, 100);
  player.fans = Math.max(0, player.fans + (effect.fans || 0));
  const outcomes = [];
  if (effect.quality)
    outcomes.push(
      `${effect.quality > 0 ? "+" : ""}${effect.quality} de execução`,
    );
  if (effect.delay) outcomes.push(`${effect.delay} semana a mais de produção`);
  if (effect.hype)
    outcomes.push(`${effect.hype > 0 ? "+" : ""}${effect.hype} de interesse`);
  if (effect.rep)
    outcomes.push(`${effect.rep > 0 ? "+" : ""}${effect.rep} de reputação`);
  if (effect.fans) outcomes.push(`+${effect.fans} fãs`);
  if (effect.income)
    outcomes.push(
      `US$ ${effect.income} mi recebidos antes das participações da equipe`,
    );
  if (choice.cost) outcomes.push(`US$ ${choice.cost} mi investidos`);
  const outcomeText = outcomes.length
    ? outcomes.join("; ") + "."
    : "Planejamento preservado, sem custo adicional.";
  const result = {
    week: state.week,
    title: event.title,
    choice: choice.label,
    text: outcomeText,
    expired,
  };
  player.eventHistory.unshift(result);
  player.eventHistory = player.eventHistory.slice(0, 40);
  addReport(
    player,
    "decision",
    event.title,
    `${expired ? "O prazo terminou. " : ""}${choice.label}: ${outcomeText}`,
    event.projectId,
  );
  player.event = null;
}

function objectiveList(player) {
  const released = player.projects.filter((f) => f.quality > 0),
    profitable = released.filter((f) => f.financials.profit > 0);
  const defs = [
    {
      id: "debut",
      title: "Luzes, câmera, estreia",
      description: "Lance seu primeiro filme ou série.",
      progress: released.length,
      target: 1,
      reward: "+10 pontos de pesquisa",
      grant: { rp: 10 },
    },
    {
      id: "profit",
      title: "Uma aposta que se pagou",
      description: "Leve um projeto ao lucro líquido.",
      progress: profitable.length,
      target: 1,
      reward: "US$ 3 mi de prêmio de carreira",
      grant: { cash: 3 },
    },
    {
      id: "voice",
      title: "Uma voz reconhecida",
      description: "Alcance 80/100 da crítica em um lançamento.",
      progress: Math.max(0, ...released.map((f) => f.critic)),
      target: 80,
      reward: "+3 de reputação",
      grant: { rep: 3 },
    },
    {
      id: "range",
      title: "Além da zona de conforto",
      description: "Lance filmes de três gêneros diferentes.",
      progress: new Set(released.map((f) => f.genre)).size,
      target: 3,
      reward: "+20 de experiência",
      grant: { xp: 20 },
    },
    {
      id: "universe",
      title: "Um universo para chamar de seu",
      description: "Lance uma continuação conectada a um filme anterior.",
      progress: released.filter((f) => f.parentId).length,
      target: 1,
      reward: "+15 pontos de pesquisa",
      grant: { rp: 15 },
    },
    {
      id: "fans",
      title: "Uma plateia fiel",
      description: "Conquiste 50 mil fãs para o estúdio.",
      progress: player.fans,
      target: 50000,
      reward: "+25 de experiência",
      grant: { xp: 25 },
    },
    {
      id: "award",
      title: "Sob os holofotes",
      description: "Conquiste um prêmio do júri.",
      progress: player.awards.length,
      target: 1,
      reward: "+20 pontos de pesquisa",
      grant: { rp: 20 },
    },
    {
      id: "empire",
      title: "O próximo patamar",
      description: "Construa uma reserva de US$ 150 mi.",
      progress: player.cash,
      target: 150,
      reward: "+5 de reputação",
      grant: { rep: 5 },
    },
  ];
  return defs.map((item) => ({
    ...item,
    progress: Math.max(0, item.progress),
    completed: player.goals.includes(item.id),
  }));
}
function settleObjectives(state, player) {
  for (const goal of objectiveList(player))
    if (!goal.completed && goal.progress >= goal.target) {
      player.goals.push(goal.id);
      if (goal.grant.cash)
        credit(
          player,
          state.week,
          `Marco de carreira: ${goal.title}`,
          goal.grant.cash,
        );
      if (goal.grant.rp) player.rp += goal.grant.rp;
      if (goal.grant.xp) player.xp += goal.grant.xp;
      if (goal.grant.rep)
        player.rep = clamp(player.rep + goal.grant.rep, 0, 100);
      addReport(player, "milestone", goal.title, goal.reward);
    }
  if (state.week >= 104 && !player.campaignSummary) {
    const released = player.projects.filter((f) => f.quality > 0);
    const profit = round(
      released.reduce((sum, f) => sum + f.financials.profit, 0),
    );
    const score = Math.round(
      Math.max(0, player.cash - player.debt) * 2 +
        player.fans / 250 +
        player.rep * 6 +
        player.awards.length * 90 +
        player.goals.length * 40,
    );
    player.campaignSummary = {
      week: state.week,
      score,
      title:
        score >= 1900
          ? "Uma lenda do cinema"
          : score >= 1000
            ? "Um estúdio de referência"
            : score >= 500
              ? "Uma carreira promissora"
              : "Uma história de resistência",
      films: released.length,
      profit,
      awards: player.awards.length,
      fans: player.fans,
      seed: state.campaign.seed,
      description:
        "Dois anos de cinema. A campanha continua livre: transforme sua próxima decisão em um novo capítulo.",
    };
    addReport(
      player,
      "career",
      player.campaignSummary.title,
      `Seu balanço de dois anos: ${score} pontos. Você pode continuar o estúdio ou experimentar outra origem em uma nova campanha.`,
    );
  }
}

export function command(state, player, body) {
  if (!state.started || !player.studio)
    fail("Funde seu estúdio antes de tomar decisões de produção.");
  init(state);
  if (body.week !== state.week)
    fail("A semana mudou. Atualize a tela e tente novamente.");
  if (player.voted && body.op !== "vote")
    fail("Cancele sua confirmação da semana antes de fazer outra escolha.");
  const week = state.week;
  switch (body.op) {
    case "project":
      createProject(state, player, body);
      break;
    case "offer":
      negotiatedOffer(state, player, findProject(player, body.id), body);
      break;
    case "hire":
      fail(
        "Escolha um profissional no mercado e negocie os termos do contrato.",
      );
      break;
    case "focus": {
      const film = findProject(player, body.id);
      if (!unfinished(film) || film.stageFocus[film.stage])
        fail("Esta etapa já foi definida ou está concluída.");
      const focus = allocation(body.focus);
      if (body.stage && body.stage !== film.stage)
        fail("A etapa de produção mudou. Reabra a decisão criativa.");
      film.stageFocus[film.stage] = focus;
      break;
    }
    case "campaign":
      campaign(state, player, findProject(player, body.id), body);
      break;
    case "post": {
      const message = text(body.message, 280);
      if (!message) fail("Escreva a publicação.");
      if (
        player.posts.filter(
          (item) => item.week === week && item.format === "Publicação",
        ).length >= 3
      )
        fail("Você já fez três publicações nesta semana.");
      post(state, player, message);
      break;
    }
    case "release":
      releaseFilm(state, player, findProject(player, body.id));
      break;
    case "schedule": {
      const film = findProject(player, body.id);
      if (film.kind !== "Filme" || film.quality)
        fail("Agende um filme que ainda não estreou.");
      const releaseWeek = body.releaseWeek;
      if (
        !Number.isInteger(releaseWeek) ||
        releaseWeek < week + 1 ||
        releaseWeek > week + 26
      )
        fail(
          "Escolha uma estreia entre a próxima semana e as próximas 26 semanas.",
        );
      if (releaseWeek < week + film.remaining)
        fail("A produção não estará pronta nessa data.");
      film.scheduledWeek = releaseWeek;
      break;
    }
    case "distribute": {
      const film = findProject(player, body.id);
      const deal = distributionOffers(player, film).find(
        (item) => item.id === body.dealId,
      );
      if (!deal) fail("Este contrato de distribuição não está disponível.");
      film.distribution = {
        ...deal,
        recoupRemaining: deal.advance,
        signedWeek: week,
      };
      if (deal.advance)
        creditFilm(
          player,
          film,
          week,
          `Adiantamento de ${deal.partner}: ${film.title}`,
          deal.advance,
        );
      break;
    }
    case "stream": {
      const film = findProject(player, body.id);
      const deal = streamingOffers(state, player, film).find(
        (item) => item.partner === body.partner || item.id === body.dealId,
      );
      if (!deal) fail("Esta licença de streaming não está disponível.");
      if (!film.quality) score(state, player, film);
      film.stream = deal.partner;
      film.streamingDeal = { ...deal, signedWeek: week };
      film.stage = "Streaming";
      film.releaseWeek ??= week;
      film.remaining = 0;
      creditFilm(
        player,
        film,
        week,
        `Licença ${deal.partner}: ${film.title}`,
        deal.fee,
      );
      registerRelease(state, player, film);
      const newFans =
        film.kind === "Série"
          ? Math.round((deal.fee * 180 * film.audience) / 100)
          : Math.round(deal.fee * 30);
      player.fans += newFans;
      break;
    }
    case "merch": {
      const film = findProject(player, body.id);
      if (
        film.merch ||
        film.merchWeeks >= 12 ||
        !["Em cartaz", "Encerrado", "Streaming"].includes(film.stage)
      )
        fail("Licenciamento indisponível para este projeto.");
      spend(player, week, `Produtos licenciados: ${film.title}`, 2);
      film.financials.other = round(film.financials.other + 2);
      updateFinancials(film);
      film.merch = true;
      break;
    }
    case "festival": {
      const film = findProject(player, body.id);
      if (film.entered || !film.quality)
        fail("O projeto já está inscrito ou ainda não foi lançado.");
      spend(player, week, `Inscrição em festival: ${film.title}`, 0.2);
      film.financials.other = round(film.financials.other + 0.2);
      updateFinancials(film);
      film.entered = true;
      film.festivalWeek = week + (13 - (week % 13));
      break;
    }
    case "polish": {
      const film = findProject(player, body.id);
      if (
        film.stage !== "Pronto" ||
        film.polish >= 2 ||
        !player.rooms.includes("qa")
      )
        fail(
          "Sessão de testes indisponível. É necessária uma sala de exibição, e cada projeto pode passar por duas sessões.",
        );
      if (
        player.projects.filter(unfinished).length >=
        upgrades[player.level].slots
      )
        fail(
          "Uma sessão de testes ocupa um espaço de produção por uma semana.",
        );
      spend(player, week, `Sessão de testes: ${film.title}`, 0.6);
      film.polish++;
      film.remaining = 1;
      film.duration++;
      film.stage = "Pós-produção";
      film.financials.other = round(film.financials.other + 0.6);
      updateFinancials(film);
      break;
    }
    case "report": {
      const film = findProject(player, body.id);
      if (!film.quality || film.report)
        fail("Relatório indisponível ou já adquirido.");
      const cost = player.rooms.includes("archive") ? 0 : 0.2;
      spend(player, week, `Pesquisa de público: ${film.title}`, cost);
      film.financials.other = round(film.financials.other + cost);
      updateFinancials(film);
      film.report = true;
      player.rp += 8;
      const story = film.story || evaluateScript(film, player);
      const notes = `Coerência ${Math.round(story.coherence)}/100; originalidade ${Math.round(story.originality)}/100; execução ${film.execution || film.quality}/100. ${story.fit < 65 ? "O público escolhido não combinou bem com o tom. " : ""}${film.lastCompetition < 0.85 ? "A estreia disputou atenção com vários concorrentes. " : ""}${film.financials.profit < 0 ? "O projeto ainda precisa recuperar parte dos investimentos." : "O projeto já recuperou o investimento registrado."}`;
      player.reports.unshift({
        id: film.id,
        title: film.title,
        genre: film.genre,
        critic: film.critic,
        focus: film.focus,
        notes,
        insights: story.insights,
        coherence: story.coherence,
        originality: story.originality,
        execution: film.execution || film.quality,
        fit: story.fit,
      });
      player.reports = player.reports.slice(0, 150);
      for (const insight of story.insights)
        if (
          !player.discoveries.some(
            (item) =>
              item.genre === film.genre &&
              item.category === insight.category &&
              item.keyword === insight.keyword,
          )
        )
          player.discoveries.push({ ...insight });
      break;
    }
    case "upgrade": {
      const upgrade = upgrades[player.level + 1];
      if (!upgrade || player.xp < upgrade.xp)
        fail("Experiência insuficiente para a próxima expansão.");
      spend(player, week, upgrade.name, upgrade.cost);
      player.level++;
      break;
    }
    case "research": {
      const item = research.find((entry) => entry.id === body.tech);
      if (!item || player.tech.includes(item.id) || player.rp < item.cost)
        fail("Pesquisa indisponível. Confira os pontos necessários.");
      spend(player, week, item.name, item.price);
      player.rp -= item.cost;
      player.tech.push(item.id);
      break;
    }
    case "room": {
      const room = rooms.find((entry) => entry.id === body.room);
      if (!room || player.rooms.includes(room.id) || player.level < room.level)
        fail("Instalação indisponível. Confira a expansão necessária.");
      spend(player, week, room.name, room.cost);
      player.rooms.push(room.id);
      break;
    }
    case "staff": {
      if (player.staff >= 3 + player.level * 2)
        fail("A equipe atingiu a capacidade desta sede.");
      spend(player, week, "Contratação da equipe fixa", 1);
      player.staff++;
      break;
    }
    case "event":
      resolveEvent(state, player, body.choice);
      break;
    case "loan": {
      const value = amount(body.amount, 1, 50);
      if (player.debt + value > 100)
        fail("O limite de crédito total é US$ 100 mi.");
      player.debt = round(player.debt + value);
      credit(player, week, "Empréstimo bancário", value);
      break;
    }
    case "repay": {
      const value = amount(body.amount, 0.01, player.debt);
      spend(player, week, "Amortização de empréstimo", value);
      player.debt = round(player.debt - value);
      break;
    }
    case "vote": {
      if (typeof body.value !== "boolean")
        fail("Confirmação de semana inválida.");
      player.voted = body.value;
      if (
        state.players.length &&
        state.players.every((item) => item.studio && item.voted)
      )
        advance(state);
      break;
    }
    default:
      fail("Ação inválida.");
  }
  for (const member of state.players) settleObjectives(state, member);
}

function finishProduction(state, player, film) {
  film.remaining = Math.max(0, film.remaining - 1);
  const before = film.stage;
  if (!film.remaining) {
    film.stage = "Pronto";
    if (!film.completedOnce) {
      player.xp += 12;
      player.rp += 8;
      film.completedOnce = true;
    }
    addNews(state, `${player.studio} concluiu ${film.title}.`, {
      type: "production",
      projectId: film.id,
      studio: player.studio,
    });
    addReport(
      player,
      "production",
      `${film.title} está pronto`,
      film.kind === "Série"
        ? "Compare as propostas de streaming e escolha a melhor estreia."
        : "Escolha a distribuição e a semana de estreia. O calendário mostra as apostas dos concorrentes.",
      film.id,
    );
  } else {
    const elapsed = film.duration - film.remaining;
    film.stage =
      elapsed < Math.max(1, Math.ceil(film.duration * 0.25))
        ? "Desenvolvimento"
        : film.remaining <= Math.max(1, Math.ceil(film.duration * 0.3))
          ? "Pós-produção"
          : "Filmagem";
    if (film.stage !== before)
      addReport(
        player,
        "production",
        `${film.title}: ${film.stage.toLowerCase()}`,
        "Uma nova etapa está aberta. Você pode definir as prioridades da equipe.",
        film.id,
      );
  }
}
function festivalAwards(state) {
  if (state.week % 13 !== 0) return;
  const candidates = [];
  for (const player of state.players)
    for (const film of player.projects)
      if (film.entered && !film.judged)
        candidates.push({
          player,
          film,
          score:
            film.critic * 0.8 +
            (film.story?.originality || 65) * 0.2 +
            hash(`${film.gameSeed || film.id}:festival`) * 12,
        });
  const strongestRival = Math.max(
    70,
    ...state.rivals
      .flatMap((r) => r.films)
      .filter((f) => state.week - f.releaseWeek < 13)
      .map((f) => f.critic + hash(f.id + ":jury") * 8),
  );
  candidates.sort((a, b) => b.score - a.score);
  for (const [index, { player, film, score }] of candidates.entries()) {
    film.judged = true;
    film.festivalResult =
      score >= Math.max(78, strongestRival - 7) && index < 2
        ? "Premiado"
        : "Seleção oficial";
    if (film.festivalResult === "Premiado") {
      const award = {
        title: film.title,
        week: state.week,
        name: "Prêmio do júri",
        projectId: film.id,
      };
      player.awards.push(award);
      player.xp += 25;
      player.rep = clamp(player.rep + 5, 0, 100);
      player.fans += 1200;
      addNews(
        state,
        `${film.title}, de ${player.studio}, recebeu o prêmio do júri.`,
        { type: "award", projectId: film.id },
      );
      addReport(
        player,
        "award",
        "O júri escolheu seu filme",
        `${film.title} recebeu o prêmio do júri. +5 de reputação e 1.200 fãs.`,
        film.id,
      );
    } else
      addReport(
        player,
        "festival",
        "O resultado do festival",
        `${film.title} participou da seleção oficial. O prêmio ficou com uma produção mais bem avaliada pelo júri.`,
        film.id,
      );
  }
}

function advance(state) {
  state.week++;
  const week = state.week;
  const difficulty = difficultyCatalog[state.campaign.difficulty];
  for (const player of state.players) {
    player.voted = false;
    player.weeklyReport = {
      week,
      title: `Fechamento da semana ${week + 1}`,
      items: [],
      income: 0,
      expenses: 0,
    };
    player.rp +=
      2 +
      Math.floor(player.staff / 2) +
      (player.rooms.includes("archive") ? 2 : 0);
    player.xp++;
    for (const film of player.projects) film.last = 0;
    if (player.event && week >= player.event.expires)
      resolveEvent(state, player, player.event.defaultChoice, true);
    const overhead = round(
      (0.18 +
        player.level * 0.24 +
        player.staff * 0.12 +
        player.projects.filter(unfinished).length * 0.08) *
        difficulty.overhead *
        (player.origin === "independent" ? 0.75 : 1) +
        player.debt * 0.002,
    );
    player.cash = round(player.cash - overhead);
    ledger(player, week, "Despesas operacionais e juros", -overhead);
    for (const film of player.projects)
      if (unfinished(film)) finishProduction(state, player, film);
    for (const film of player.projects)
      if (
        film.stage === "Pronto" &&
        film.scheduledWeek != null &&
        film.scheduledWeek <= week
      )
        releaseFilm(state, player, film);
  }
  prepareRivalWeek(state);
  for (const item of theatricalWeek(state)) {
    const { film, player, rival, gross } = item;
    film.last = gross;
    film.lastWeek = week;
    film.gross = round(film.gross + gross);
    film.age++;
    if (player) {
      const domesticRatio = player.tech.includes("distribution") ? 0.38 : 0.49;
      film.domestic = round(film.domestic + gross * domesticRatio);
      film.international = round(film.gross - film.domestic);
      film.lastCompetition = item.competition;
      film.lastDemand = item.demand;
      let studioReceipt = round(gross * (film.distribution?.share || 0.48));
      if (film.distribution?.recoupRemaining > 0) {
        const recouped = Math.min(
          film.distribution.recoupRemaining,
          studioReceipt,
        );
        film.distribution.recoupRemaining = round(
          film.distribution.recoupRemaining - recouped,
        );
        studioReceipt = round(studioReceipt - recouped);
      }
      const net = creditFilm(
        player,
        film,
        week,
        `Bilheteria líquida: ${film.title}`,
        studioReceipt,
      );
      const fans = Math.round(
        (gross * (film.age === 1 ? 180 : 70) * film.audience) / 100,
      );
      player.fans += fans;
      if (film.age === 1)
        addReport(
          player,
          "boxoffice",
          `A estreia de ${film.title}`,
          `US$ ${gross} mi de bilheteria; US$ ${net} mi chegaram ao estúdio após o contrato. ${item.competition < 0.82 ? "A concorrência reduziu o alcance desta semana." : "O espaço no calendário ajudou o filme a encontrar público."}`,
          film.id,
        );
      if (film.age >= 8 || gross < 0.08) {
        film.stage = "Encerrado";
        addReport(
          player,
          "catalog",
          `${film.title} encerrou a exibição`,
          `Acumulado de US$ ${film.gross} mi. Agora há propostas de streaming para o catálogo.`,
          film.id,
        );
      }
    } else {
      rival.cash = round(rival.cash + gross * 0.48);
      rival.total = round(rival.total + gross);
      if (film.age >= 8) film.stage = "Encerrado";
    }
  }
  festivalAwards(state);
  for (const player of state.players) {
    for (const film of player.projects)
      if (film.merch && film.merchWeeks < 12) {
        const affinity = ["Animação", "Fantasia", "Ficção científica"].includes(
          film.genre,
        )
          ? 1.35
          : film.genre === "Drama" || film.genre === "Romance"
            ? 0.65
            : 1;
        const royalty = round(
          (0.1 + film.gross * 0.003) * (film.audience / 100) * affinity,
        );
        creditFilm(
          player,
          film,
          week,
          `Produtos licenciados: ${film.title}`,
          royalty,
        );
        film.merchWeeks++;
        if (film.merchWeeks >= 12) film.merch = false;
      }
    if (
      !player.event &&
      week >= player.nextEvent &&
      player.projects.some(unfinished)
    ) {
      player.event = makeEvent(state, player);
      player.nextEvent =
        week +
        4 +
        Math.floor(
          hash(
            `${state.campaign.seed}:${player.randomKey}:${week}:next-event`,
          ) * 4,
        );
      if (player.event)
        addReport(
          player,
          "decision",
          player.event.title,
          "Uma decisão aguarda sua resposta. Confira o prazo e as consequências de cada escolha.",
          player.event.projectId,
        );
    }
    if (week % 8 === 0) {
      const market = marketState(state);
      addReport(
        player,
        "market",
        "O interesse do público mudou",
        market.outlook,
      );
    }
    settleObjectives(state, player);
    const entries = player.ledger.filter((entry) => entry.week === week);
    player.weeklyReport.income = round(
      entries
        .filter((entry) => entry.value > 0)
        .reduce((sum, entry) => sum + entry.value, 0),
    );
    player.weeklyReport.expenses = round(
      -entries
        .filter((entry) => entry.value < 0)
        .reduce((sum, entry) => sum + entry.value, 0),
    );
    if (player.cash < 5)
      addReport(
        player,
        "finance",
        "O caixa precisa de atenção",
        player.cash < 0
          ? "O saldo ficou negativo. Consulte o crédito, conclua seus projetos ou negocie o catálogo para recuperar o estúdio."
          : "O estúdio tem menos de US$ 5 mi disponíveis. Planeje a próxima obrigação antes de iniciar outra produção.",
      );
    if (!player.weeklyReport.items.length)
      addReport(
        player,
        "studio",
        "O trabalho continua",
        "A equipe avançou a produção. Você ganhou pontos de pesquisa e pode preparar as próximas decisões.",
      );
    player.history.push({
      week,
      cash: player.cash,
      gross: total(player.projects, "gross"),
      profit: round(
        player.projects.reduce((sum, f) => sum + f.financials.profit, 0),
      ),
    });
    player.history = player.history.slice(-104);
  }
  state.news = state.news.slice(0, 120);
}

function publicProject(state, player, film) {
  const { story, gameSeed, ...visible } = film;
  const result = {
    ...visible,
    financials: { ...film.financials },
    distributionOffers: distributionOffers(player, film),
    streamingOffers: streamingOffers(state, player, film),
  };
  if (film.report) result.story = story;
  // Quality is discovered on release; public views must not expose the hidden evaluation.
  if (!film.quality) {
    delete result.execution;
    delete result.story;
  }
  result.merchForecast = round(
    12 *
      (0.1 + film.gross * 0.003) *
      (film.audience / 100) *
      (["Animação", "Fantasia", "Ficção científica"].includes(film.genre)
        ? 1.35
        : film.genre === "Drama" || film.genre === "Romance"
          ? 0.65
          : 1),
  );
  return result;
}
export function view(state, player) {
  init(state);
  const projects = player.projects.map((film) =>
    publicProject(state, player, film),
  );
  const franchiseNames = [
    ...new Set(player.projects.map((film) => film.franchise).filter(Boolean)),
  ];
  const publicTalent = talent.map((person) => {
    const busy = occupiedBy(state, person.name);
    const quote = talentQuote(state, player, null, person);
    return {
      ...person,
      relationship: quote.relationship,
      available: !busy,
      busyUntil: busy?.busyUntil || null,
      busyWith: busy?.busyWith || null,
      askingPrice: quote.ask,
    };
  });
  const campaign = {
    ...state.campaign,
    year: 2027 + Math.floor(state.week / 52),
    season: marketState(state).season.name,
    checkpointWeek: 104,
  };
  const me = {
    cash: player.cash,
    rep: player.rep,
    projects,
    ledger: player.ledger,
    posts: player.posts,
    awards: player.awards,
    debt: player.debt,
    voted: player.voted,
    xp: player.xp,
    rp: player.rp,
    level: player.level,
    tech: player.tech,
    staff: player.staff,
    history: player.history,
    event: publicEvent(player.event),
    rooms: player.rooms,
    fans: player.fans,
    reports: player.reports,
    origin: player.origin,
    originConfigured: player.originConfigured,
    weeklyReport: player.weeklyReport,
    objectives: objectiveList(player).map(({ grant, ...goal }) => goal),
    campaignSummary: player.campaignSummary || null,
    franchises: franchiseNames.map((name) =>
      franchiseState(player, name, state.week),
    ),
    discoveries: player.discoveries,
    eventHistory: player.eventHistory,
    relationships: player.relationships,
  };
  return {
    week: state.week,
    me,
    campaign,
    market: marketState(state),
    calendar: calendarFor(state),
    charts: chartsFor(state),
    news: state.news,
    rivals: state.rivals.map(({ production, ...rival }) => ({
      ...rival,
      production: production
        ? {
            id: production.id,
            title: production.title,
            genre: production.genre,
            budget: production.budget,
            releaseWeek: production.releaseWeek,
            week: production.releaseWeek,
            stage: production.stage,
            teamNames: production.teamNames,
          }
        : null,
    })),
    standings: state.players.map((member) => ({
      id: member.id,
      name: member.studio || member.name,
      cash: member.cash,
      total: total(member.projects, "gross"),
      profit: round(
        member.projects.reduce((sum, film) => sum + film.financials.profit, 0),
      ),
      fans: member.fans,
      rep: member.rep,
      voted: member.voted,
    })),
    talent: publicTalent,
    genres,
    upgrades,
    research,
    rooms,
    keywords,
    origins: originCatalog.map((origin) => ({
      ...origin,
      startingCash:
        difficultyCatalog[state.campaign.difficulty].cash + origin.cashBonus,
    })),
    difficulties: Object.entries(difficultyCatalog).map(([id, item]) => ({
      id,
      ...item,
    })),
    phaseLabels: {
      Desenvolvimento: ["Roteiro", "Visual", "Ritmo"],
      Filmagem: ["Atuação", "Cenários", "Câmera"],
      "Pós-produção": ["Montagem", "Som", "Efeitos"],
    },
    phaseDescriptions: {
      Desenvolvimento:
        "Estabeleça a identidade do roteiro, a linguagem visual e o ritmo.",
      Filmagem: "Distribua a atenção entre atuação, cenários e câmera.",
      "Pós-produção":
        "Equilibre montagem, desenho de som e efeitos para concluir o filme.",
    },
  };
}
