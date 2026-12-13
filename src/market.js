import {
  genres,
  keywords,
  affinities,
  talent,
  difficultyCatalog,
} from "./catalog.js";
import {
  round,
  clamp,
  hash,
  pick,
  addNews,
  activeStages,
} from "./game-utils.js";
export { keywords };
export const extraTalent = talent.slice(6);
export const rivalsCatalog = [
  "Atlas Pictures",
  "Horizon Entertainment",
  "Silverline Films",
  "Meridian Studios",
  "Black Lantern",
  "Northstar Animation",
  "Crown Cinema",
  "Redwood Motion",
  "Pacific Gate",
  "Aurora Pictures",
  "Titan Entertainment",
  "Velvet Films",
];
const preferences = [
  "Ação",
  "Ficção científica",
  "Drama",
  "Comédia",
  "Terror",
  "Animação",
  "Fantasia",
  "Drama",
  "Suspense",
  "Romance",
  "Ação",
  "Suspense",
];
const styles = [
  "Espetáculo global",
  "Tecnologia e ficção",
  "Prestígio crítico",
  "Cinema popular",
  "Especialista em terror",
  "Animação para famílias",
  "Universos e franquias",
  "Cinema autoral",
  "Suspense internacional",
  "Romances de público",
  "Blockbusters de ação",
  "Histórias de mistério",
];
const titles = {
  Ação: [
    "Zona de Impacto",
    "O Último Resgate",
    "Linha de Fogo",
    "Código Vermelho",
    "Sem Retorno",
    "Operação Horizonte",
    "Alvo Invisível",
    "Corrida Contra o Sol",
  ],
  Drama: [
    "Depois da Chuva",
    "A Casa das Lembranças",
    "O Peso do Silêncio",
    "Cartas para Amanhã",
    "Um Lugar à Mesa",
    "O Que Ficou de Nós",
    "Dias de Vidro",
    "A Última Fotografia",
  ],
  Comédia: [
    "Quase Famosos",
    "Família por Acidente",
    "Um Plano Nada Perfeito",
    "Férias em Apuros",
    "Manual do Desastre",
    "O Vizinho do Ano",
    "Amigos por Contrato",
    "Casamento em Fuga",
  ],
  Terror: [
    "A Porta do Porão",
    "Não Olhe para Trás",
    "A Casa Respira",
    "O Último Visitante",
    "O Sinal",
    "Vozes no Lago",
    "A Noite Sem Fim",
    "Depois da Meia-Noite",
  ],
  Animação: [
    "O Pequeno Cometa",
    "A Ilha das Cores",
    "Luna e o Oceano",
    "O Jardim das Estrelas",
    "O Trem dos Sonhos",
    "A Cidade de Papel",
    "Além do Arco-Íris",
    "O Gigante Gentil",
  ],
  "Ficção científica": [
    "Órbita Zero",
    "Memórias do Futuro",
    "A Última Colônia",
    "O Sinal de Andrômeda",
    "Máquina de Sonhos",
    "Depois da Terra",
    "Código da Eternidade",
    "O Tempo Entre Nós",
  ],
  Fantasia: [
    "O Reino Esquecido",
    "A Coroa de Cinzas",
    "As Portas da Lua",
    "O Guardião do Inverno",
    "O Mapa das Estrelas",
    "A Torre dos Ventos",
    "O Nome da Magia",
    "O Vale dos Dragões",
  ],
  Romance: [
    "Enquanto Você Fica",
    "O Nosso Setembro",
    "Duas Estações",
    "Todas as Cartas",
    "Um Café em Paris",
    "A Distância do Amor",
    "Antes do Amanhecer",
    "O Verão de Nós Dois",
  ],
  Suspense: [
    "O Quarto Fechado",
    "A Testemunha",
    "Sob Suspeita",
    "O Retrato Desaparecido",
    "Cinco Minutos",
    "A Outra Verdade",
    "Um Nome no Escuro",
    "O Passageiro da Noite",
  ],
};
const subtitles = [
  "Um Novo Capítulo",
  "O Retorno",
  "Entre Sombras",
  "A Travessia",
  "O Recomeço",
  "A Fronteira",
  "O Legado",
  "O Despertar",
];

export function normalizeTags(tags) {
  return Array.isArray(tags)
    ? tags.map((tag) =>
        tag === "Metropole futurista" ? "Metrópole futurista" : tag,
      )
    : tags;
}
export function scriptFrom(tags) {
  const normalized = normalizeTags(tags);
  const groups = Object.values(keywords);
  if (
    !Array.isArray(normalized) ||
    normalized.length !== groups.length ||
    normalized.some((tag, index) => !groups[index].includes(tag))
  )
    throw new Error("Escolha uma palavra-chave de cada categoria do roteiro.");
  return normalized.join(" • ");
}

/** Familiarity is helpful, but an unusual premise can work when its execution is strong. */
export function evaluateScript(film, player = {}) {
  const tags = normalizeTags(film.tags);
  if (!tags || tags.length !== 5)
    return {
      coherence: 65,
      originality: 60,
      fit: 70,
      repetition: 0,
      insights: [],
      matches: 3,
    };
  const preferred = affinities[film.genre] || [];
  const matches = tags.map((tag, i) => preferred[i]?.includes(tag) || false);
  const count = matches.filter(Boolean).length;
  let coherence = 56 + count * 5;
  let fit = 78;
  const pairs = [
    ["Detetive", "Investigação"],
    ["Jornalista", "Conspiração"],
    ["Cientista", "Viagem no tempo"],
    ["Família", "Segredo de família"],
    ["Criminoso", "Último trabalho"],
    ["Artista em crise", "Ascensão e queda"],
    ["Inteligência artificial", "Identidade perdida"],
    ["Realeza", "Disputa de poder"],
    ["Sobrevivente", "Sobrevivência"],
    ["Dupla improvável", "Amizade"],
  ];
  if (pairs.some((pair) => pair.every((tag) => tags.includes(tag))))
    coherence += 6;
  if (tags[3] === "Surreal") coherence += count < 3 ? 7 : 0;
  if (tags[2] === "Amizade" && tags[4] === "Reconciliação") coherence += 4;
  if (film.audienceTarget === "Família") {
    if (["Sombrio", "Perturbador"].includes(tags[3])) fit -= 30;
    if (["Trágico", "Ciclo se repete"].includes(tags[4])) fit -= 12;
    if (["Esperançoso", "Irreverente"].includes(tags[3])) fit += 12;
    if (film.genre === "Terror") fit -= 12;
  }
  if (
    film.audienceTarget === "Adulto" &&
    ["Realista", "Contemplativo", "Sombrio", "Satírico"].includes(tags[3])
  )
    fit += 10;
  if (
    film.audienceTarget === "Jovem" &&
    ["Adolescente", "Herói relutante", "Dupla improvável"].includes(tags[1])
  )
    fit += 10;
  const previous = (player.projects || [])
    .filter((other) => other.id !== film.id && other.quality > 0)
    .slice(-8);
  const repetitions = previous.filter(
    (other) => other.tags?.join("|") === tags.join("|"),
  ).length;
  const nearRepetitions = previous.filter(
    (other) => other.tags?.slice(0, 3).join("|") === tags.slice(0, 3).join("|"),
  ).length;
  let repetition = repetitions * 9 + nearRepetitions * 3;
  if (player.tech?.includes("franchise") && film.parentId) repetition *= 0.5;
  const originality = clamp(
    91 - count * 6 - repetition + (tags[3] === "Surreal" ? 3 : 0),
    22,
    96,
  );
  coherence = clamp(coherence, 30, 95);
  fit = clamp(fit, 25, 95);
  const insights = tags.map((keyword, index) => ({
    category: Object.keys(keywords)[index],
    keyword,
    genre: film.genre,
    verdict: matches[index] ? "afinidade" : "ousadia",
    text: matches[index]
      ? `${keyword} ajudou o público a reconhecer a proposta de ${film.genre.toLowerCase()}.`
      : `${keyword} trouxe uma ideia menos habitual para ${film.genre.toLowerCase()}; equipe e execução tiveram mais peso para convencer o público.`,
  }));
  if (fit < 65)
    insights.push({
      category: "Público",
      keyword: film.audienceTarget,
      genre: film.genre,
      verdict: "atenção",
      text: `O tom ${tags[3].toLowerCase()} e o desfecho criaram uma distância em relação ao público ${film.audienceTarget.toLowerCase()}.`,
    });
  if (repetition > 0)
    insights.push({
      category: "Originalidade",
      keyword: tags[2],
      genre: film.genre,
      verdict: "repetição",
      text: "Ideias muito próximas de filmes anteriores do estúdio reduziram a sensação de novidade.",
    });
  return { coherence, originality, fit, repetition, insights, matches: count };
}
export const scriptScore = (film) =>
  Math.round((evaluateScript(film).coherence - 65) / 2);

export function marketState(state) {
  const week = state.week || 0;
  const period = Math.floor(week / 8);
  const seasonIndex = Math.floor((week % 52) / 13);
  const seasonNames = [
    "Temporada de descobertas",
    "Temporada de grandes estreias",
    "Temporada de festivais",
    "Temporada de férias",
  ];
  const released = [
    ...state.players.flatMap((p) => p.projects || []),
    ...(state.rivals || []).flatMap((r) => r.films || []),
  ];
  const trends = genres.map((genre) => {
    const recent = released.filter(
      (f) =>
        f.genre === genre &&
        Number.isInteger(f.releaseWeek ?? f.week) &&
        week - (f.releaseWeek ?? f.week) >= 0 &&
        week - (f.releaseWeek ?? f.week) < 8,
    ).length;
    const saturation = Math.min(90, recent * 13);
    const wave =
      0.9 + hash(`${state.campaign.seed}:trend:${period}:${genre}`) * 0.42;
    const seasonal =
      seasonIndex === 1 && ["Ação", "Ficção científica"].includes(genre)
        ? 0.14
        : seasonIndex === 2 && ["Drama", "Suspense"].includes(genre)
          ? 0.12
          : seasonIndex === 3 &&
              ["Animação", "Fantasia", "Comédia"].includes(genre)
            ? 0.16
            : 0;
    const demand = round(
      clamp(wave + seasonal - saturation * 0.0025, 0.66, 1.45),
    );
    return {
      genre,
      demand,
      saturation,
      label:
        demand >= 1.16
          ? "Em alta"
          : demand <= 0.88
            ? "Público seletivo"
            : "Estável",
      changeIn: 8 - (week % 8),
    };
  });
  const hot = [...trends].sort((a, b) => b.demand - a.demand)[0];
  return {
    trends,
    season: {
      name: seasonNames[seasonIndex],
      index: seasonIndex,
      week: (week % 13) + 1,
    },
    outlook: `${hot.genre} encontra um público receptivo. O excesso de estreias parecidas pode mudar esse cenário.`,
    nextShift: week + (8 - (week % 8)),
  };
}

function rivalTitle(seed, genre, sequence) {
  const base = pick(titles[genre], seed + ":title");
  return sequence < 8
    ? base
    : `${base}: ${pick(subtitles, seed + ":subtitle")}`;
}
function occupiedTalent(state, name) {
  return (
    state.players.some((player) =>
      (player.projects || []).some(
        (f) =>
          activeStages.includes(f.stage) &&
          f.team?.some((t) => t.name === name),
      ),
    ) ||
    (state.rivals || []).some((r) => r.production?.teamNames?.includes(name))
  );
}
function planRival(state, rival, index, initial = false) {
  if (rival.production || rival.cash < 5) return;
  const sequence = rival.sequence || 0;
  const seed = `${state.campaign.seed}:rival:${rival.name}:${sequence}`;
  const market = marketState(state);
  const trending = [...market.trends]
    .sort((a, b) => b.demand - a.demand)
    .slice(0, 3);
  const genre =
    hash(seed + ":adapt") < 0.64
      ? rival.specialty
      : pick(trending, seed + ":trend").genre;
  const spendable = Math.max(2, rival.cash - 3);
  const desired = 4 + hash(seed + ":budget") * (index % 3 === 0 ? 45 : 25);
  const budget = round(
    Math.min(desired, spendable / 1.2, Math.max(4, rival.cash * 0.45)),
  );
  const marketing = round(budget * (0.1 + hash(seed + ":ads") * 0.08));
  const investment = round(budget + marketing);
  if (investment > rival.cash) return;
  const releaseWeek =
    state.week +
    (initial ? 2 + (index % 10) : 6 + Math.floor(hash(seed + ":duration") * 5));
  const available = talent.filter(
    (t) => t.role === "Elenco" && !occupiedTalent(state, t.name),
  );
  const performer =
    budget >= 12 && available.length && hash(seed + ":star") > 0.35
      ? pick(available, seed + ":cast")
      : null;
  rival.production = {
    id: `r-${index}-${sequence}`,
    title: rivalTitle(seed, genre, sequence),
    genre,
    budget,
    marketing,
    critic: Math.round(
      44 + hash(seed + ":critic") * 42 + (genre === rival.specialty ? 4 : 0),
    ),
    audience: Math.round(47 + hash(seed + ":audience") * 40),
    releaseWeek,
    week: releaseWeek,
    hype: round(15 + Math.log1p(marketing) * 14),
    teamNames: performer ? [performer.name] : [],
    stage: "Em produção",
    gross: 0,
    last: 0,
    age: 0,
    studio: rival.name,
  };
  rival.cash = round(rival.cash - investment);
  rival.sequence = sequence + 1;
  rival.nextPlan = releaseWeek + 2 + (index % 3);
  if (!initial)
    addNews(
      state,
      `${rival.name} anunciou ${rival.production.title}, ${genre.toLowerCase()}, para a semana ${releaseWeek + 1}.`,
      { type: "rival", studio: rival.name, projectId: rival.production.id },
    );
}

export function initRivals(state) {
  state.rivals ??= [];
  for (const [index, name] of rivalsCatalog.entries()) {
    let rival = state.rivals.find((r) => r.name === name);
    if (!rival) {
      rival = {
        name,
        cash: round(55 + hash(state.campaign.seed + name) * 80),
        total: 0,
        films: [],
      };
      state.rivals.push(rival);
    }
    rival.specialty ??= preferences[index];
    rival.style ??= styles[index];
    rival.films ??= [];
    rival.cash ??= 70;
    rival.total ??= 0;
    rival.sequence ??= rival.films.length;
    rival.nextPlan ??= state.week;
    rival.logo ??= name
      .split(" ")
      .map((word) => word[0])
      .slice(0, 2)
      .join("");
    for (const film of rival.films) {
      film.releaseWeek ??= film.week ?? state.week;
      film.audience ??= film.critic || 60;
      film.marketing ??= round(film.budget * 0.15);
      film.hype ??= 25;
      film.age ??= Math.max(0, state.week - film.releaseWeek);
      film.last ??= 0;
      film.id ??= `legacy-${index}-${film.title}-${film.week}`;
    }
    if (!rival.production && !rival.initialized08)
      planRival(state, rival, index, true);
    rival.initialized08 = true;
  }
}

export function prepareRivalWeek(state) {
  for (const [index, rival] of state.rivals.entries()) {
    // Small commercial work keeps minor studios afloat without financing free blockbusters.
    const serviceIncome = rival.cash < 7 ? 0.8 : 0.12;
    rival.cash = round(Math.max(0, rival.cash + serviceIncome - 0.1));
    if (rival.production && rival.production.releaseWeek <= state.week) {
      const film = rival.production;
      film.stage = "Em cartaz";
      film.age = 0;
      rival.films.unshift(film);
      rival.production = null;
      addNews(
        state,
        `${rival.name} estreou ${film.title}. A crítica deu ${film.critic}/100.`,
        { type: "rival", studio: rival.name, projectId: film.id },
      );
    }
    if (!rival.production && state.week >= rival.nextPlan)
      planRival(state, rival, index);
    rival.films = rival.films.slice(0, 40);
    for (const film of rival.films) film.last = 0;
  }
}

/** Every theatrical title competes in the same weekly audience pool. */
export function theatricalWeek(state) {
  const active = [];
  for (const player of state.players)
    for (const film of player.projects)
      if (film.stage === "Em cartaz")
        active.push({ film, player, studio: player.studio, isPlayer: true });
  for (const rival of state.rivals)
    for (const film of rival.films)
      if (film.age < 8 && film.releaseWeek <= state.week)
        active.push({ film, rival, studio: rival.name, isPlayer: false });
  const market = marketState(state);
  const difficulty =
    difficultyCatalog[state.campaign.difficulty] || difficultyCatalog.standard;
  const offers = active.map((entry) => {
    const { film, player } = entry;
    const trend = market.trends.find((t) => t.genre === film.genre);
    const age = film.age || 0;
    const sameGenre = active
      .filter((other) => other !== entry && other.film.genre === film.genre)
      .reduce((sum, other) => sum + Math.pow(0.68, other.film.age || 0), 0);
    const openingRivals = active.filter(
      (other) => other !== entry && (other.film.age || 0) === 0,
    ).length;
    const competition = 1 / (1 + sameGenre * 0.13 + openingRivals * 0.025);
    const quality = 0.12 + Math.pow(film.audience / 100, 2.2) * 1.7;
    const targeting = film.story
      ? clamp(0.55 + film.story.fit / 150, 0.65, 1.15)
      : 1;
    const marketing =
      0.64 + Math.log1p(film.marketing || 0) * 0.17 + (film.hype || 0) / 300;
    const legs = clamp(
      0.46 +
        film.audience * 0.0022 +
        (film.audience - (film.critic || film.audience)) * 0.0005,
      0.45,
      0.72,
    );
    const budgetScale = 6.3 * Math.pow(Math.max(0.5, film.budget), 0.63);
    const cast =
      1 +
      (film.team || [])
        .filter((t) => t.role === "Elenco")
        .reduce((sum, t) => sum + (t.popularity || 0) / 1000, 0);
    const reach =
      (film.distribution?.reach || 1) *
      (player?.tech.includes("distribution") ? 1.15 : 1) *
      (player?.rooms.includes("publicity") ? 1.1 : 1);
    const franchise = film.franchiseBoost || 1;
    const variation =
      0.91 +
      hash(
        `${film.gameSeed || state.campaign.seed + film.id}:box:${state.week}`,
      ) *
        0.18;
    const request =
      budgetScale *
      quality *
      targeting *
      marketing *
      (trend?.demand || 1) *
      competition *
      Math.pow(legs, age) *
      cast *
      reach *
      franchise *
      variation *
      (player ? difficulty.market : 1);
    return {
      ...entry,
      request: Math.max(0, request),
      competition: round(competition),
      demand: trend?.demand || 1,
    };
  });
  const totalDemand = offers.reduce((sum, entry) => sum + entry.request, 0);
  const marketCapacity =
    250 +
    (market.season.index === 1 || market.season.index === 3 ? 70 : 0) +
    Math.min(80, state.week * 0.3);
  const capacityFactor = Math.min(1, marketCapacity / Math.max(1, totalDemand));
  return offers.map((entry) => ({
    ...entry,
    gross: round(entry.request * capacityFactor),
  }));
}

export function calendarFor(state) {
  const calendar = [];
  for (const rival of state.rivals)
    if (rival.production)
      calendar.push({
        id: rival.production.id,
        title: rival.production.title,
        genre: rival.production.genre,
        week: rival.production.releaseWeek,
        studio: rival.name,
        budget: rival.production.budget,
        isPlayer: false,
      });
  for (const player of state.players)
    for (const film of player.projects)
      if (film.scheduledWeek != null && !film.quality)
        calendar.push({
          id: film.id,
          title: film.title,
          genre: film.genre,
          week: film.scheduledWeek,
          studio: player.studio,
          budget: film.budget,
          isPlayer: true,
        });
  return calendar
    .filter((entry) => entry.week >= state.week)
    .sort((a, b) => a.week - b.week || b.budget - a.budget)
    .slice(0, 40);
}
export function chartsFor(state) {
  const entries = [];
  for (const player of state.players)
    for (const film of player.projects)
      if (film.last > 0 && film.lastWeek === state.week)
        entries.push({
          id: film.id,
          title: film.title,
          genre: film.genre,
          studio: player.studio,
          last: film.last,
          gross: film.gross,
          critic: film.critic,
          audience: film.audience,
          isPlayer: true,
          week: film.releaseWeek,
        });
  for (const rival of state.rivals)
    for (const film of rival.films)
      if (film.last > 0)
        entries.push({
          id: film.id,
          title: film.title,
          genre: film.genre,
          studio: rival.name,
          last: film.last,
          gross: film.gross,
          critic: film.critic,
          audience: film.audience,
          isPlayer: false,
          week: film.releaseWeek,
        });
  return entries
    .sort((a, b) => b.last - a.last)
    .slice(0, 30)
    .map((entry, index) => ({ ...entry, rank: index + 1 }));
}
// Compatibility export for old callers. New simulation uses the shared theatrical pool.
export function rivalStep(state) {
  prepareRivalWeek(state);
}
