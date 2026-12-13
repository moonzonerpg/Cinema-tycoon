import { hash, pick, round, clamp } from "./game-utils.js";

const criticNames = ["Plano Aberto", "Foco Crítico", "Sala 7", "CineRadar"];
const fans = [
  "@bia.assiste",
  "@cinejoao",
  "@planosequencia",
  "@luanateleira",
  "@mari.no.cinema",
  "@sessaoextra",
  "@pedroframes",
  "@ana.rebobina",
  "@ruanpipoca",
  "@lu.cineclube",
  "@corte.final",
  "@vivi.poster",
];
export function filmReception(state, film, story) {
  const seed = `${film.gameSeed || film.id}:reception`;
  const tags = film.tags || [
    "cenário",
    "protagonista",
    "conflito",
    "tom",
    "desfecho",
  ];
  const lead = film.team.find((t) => t.role === "Elenco");
  const director = film.team.find((t) => t.role === "Direção");
  const writer = film.team.find((t) => t.role === "Roteiro");
  const ending = tags[4].toLowerCase();
  const execution = film.execution ?? film.quality ?? 60;
  const craft =
    execution >= 74 ? "segura" : execution < 55 ? "irregular" : "competente";
  const reviews = [
    {
      outlet: criticNames[0],
      score: clamp(
        Math.round(film.critic + (story.coherence - 70) * 0.1),
        1,
        99,
      ),
      text:
        story.coherence >= 77
          ? `A combinação de ${tags[0].toLowerCase()} com ${tags[2].toLowerCase()} sustenta a proposta. ${writer ? writer.name + " encontra" : "O roteiro encontra"} uma linha clara, ainda que nem toda cena surpreenda.`
          : `O encontro entre ${tags[0].toLowerCase()} e ${tags[2].toLowerCase()} é ambicioso. ${film.quality >= 68 ? "A execução faz boa parte desse risco valer a pena." : "Faltou construir melhor a ponte entre as ideias."}`,
    },
    {
      outlet: criticNames[1],
      score: clamp(
        Math.round(film.critic + (story.originality - 65) * 0.12 - 2),
        1,
        99,
      ),
      text:
        story.originality >= 72
          ? `Existe uma voz própria neste ${film.genre.toLowerCase()}. O tom ${tags[3].toLowerCase()} ${film.quality >= 65 ? "dá identidade à experiência" : "pede uma execução mais consistente"}, mesmo quando divide a sala.`
          : `O filme reconhece bem suas referências. ${story.repetition > 5 ? "A repetição de ideias do próprio estúdio pesa." : "Funciona dentro de uma fórmula conhecida, com menos surpresa do que poderia ter."}`,
    },
    {
      outlet: criticNames[2],
      score: clamp(Math.round(film.critic + (execution - 70) * 0.1 + 2), 1, 99),
      text: `${director ? "A direção de " + director.name : "A direção"} é ${craft}. ${lead ? lead.name + (lead.skill >= 78 ? " sustenta os momentos mais fortes." : " cresce em algumas cenas e oscila em outras.") : "A ausência de um nome de destaque deixa o peso da produção sobre o conjunto."} O ${ending} ${film.audience >= 72 ? "rende discussão depois dos créditos." : "não conquista todo mundo."}`,
    },
    {
      outlet: criticNames[3],
      score: clamp(
        Math.round(film.critic + (story.fit - 75) * 0.13 - 1),
        1,
        99,
      ),
      text:
        story.fit < 65
          ? `A campanha procura o público ${film.audienceTarget.toLowerCase()}, mas o tom ${tags[3].toLowerCase()} aponta em outra direção. Essa diferença aparece na reação da plateia.`
          : `A proposta conversa com o público ${film.audienceTarget.toLowerCase()}. ${film.audience >= 75 ? "Há cenas com potencial para ficar na memória dos fãs." : "O resultado entretém em partes, sem esconder todas as suas limitações."}`,
    },
  ];
  const options = [
    {
      type: film.audience >= 65 ? "positivo" : "misto",
      text:
        film.audience >= 65
          ? `${film.title} me pegou pelo ${tags[2].toLowerCase()}. Fiquei pensando naquela história depois de sair da sessão.`
          : `Eu queria gostar mais de ${film.title}. A ideia de ${tags[2].toLowerCase()} é boa, mas algumas partes não chegam lá.`,
    },
    {
      type: lead && lead.skill >= 78 ? "positivo" : "misto",
      text: lead
        ? `${lead.name} ${lead.skill >= 78 ? "entregou. A cena mais quieta valeu mais do que qualquer explosão." : "tem presença, mas eu esperava uma atuação mais convincente."}`
        : "Fui sem conhecer o elenco. Gostei de ver rostos diferentes, mesmo com algumas cenas menos naturais.",
    },
    {
      type: "misto",
      text: `Vi gente reclamando do ${ending}. Pra mim a discussão faz parte, mas entendo quem saiu querendo outra conclusão.`,
    },
    {
      type: story.originality >= 70 ? "positivo" : "negativo",
      text:
        story.originality >= 70
          ? `Misturar ${tags[0].toLowerCase()} com esse protagonista foi uma escolha corajosa. Prefiro isso a assistir sempre à mesma coisa.`
          : film.parentId
            ? "Gosto desse universo, mas não quero uma continuação que só repita os mesmos momentos."
            : `Esse ${film.genre.toLowerCase()} parece conhecer a fórmula de cor. Eu queria uma surpresa de verdade.`,
    },
    {
      type: "negativo",
      text:
        film.quality >= 80
          ? `Sei que muita gente amou, mas o tom ${tags[3].toLowerCase()} não funcionou pra mim. Gostar da técnica não é o mesmo que se envolver.`
          : `Achei que ${tags[2].toLowerCase()} ia render muito mais. Fiquei esperando o filme dar aquele passo que o trailer prometia.`,
    },
    {
      type: film.hype > 70 && film.quality < 65 ? "negativo" : "positivo",
      text:
        film.hype > 70 && film.quality < 65
          ? "O trailer vendeu um filme melhor. Saí com a sensação de que já tinha visto os melhores minutos."
          : film.genre === "Animação"
            ? "O visual e os pequenos detalhes merecem outra sessão. Já estou indicando para os amigos."
            : `Valeu ver ${film.title} com uma sala cheia. Algumas reações da plateia foram melhores do que qualquer comentário na internet.`,
    },
    {
      type: "misto",
      text:
        story.fit < 65
          ? `Fica o aviso para quem vai com a família: esse tom ${tags[3].toLowerCase()} pode ser bem diferente do que a divulgação faz imaginar.`
          : `Quem gosta de ${film.genre.toLowerCase()} provavelmente vai aproveitar mais. Não acho que seja um filme para todo mundo, e tudo bem.`,
    },
    {
      type: "positivo",
      text: film.parentId
        ? `Voltar a esse universo foi especial. Agora quero ver o estúdio arriscar um caminho novo para a próxima história.`
        : `O estúdio está construindo uma identidade. Vou prestar atenção no próximo projeto deles.`,
    },
  ];
  const reactions = options.map((option, index) => ({
    author: fans[(index + Math.floor(hash(seed) * fans.length)) % fans.length],
    ...option,
    likes: Math.round(15 + hash(seed + index) * (300 + film.hype * 30)),
    replies: Math.round(hash(seed + ":replies:" + index) * 48),
  }));
  return { reviews, reactions };
}

export function postReactions(state, player, message, film, format) {
  const seed = `${state.campaign.seed}:${player.randomKey || player.id}:${state.week}:${message}`;
  const tags = film?.tags;
  const genre = film?.genre?.toLowerCase();
  const snippets = film
    ? [
        [
          "positivo",
          `${film.title} entrou na minha lista. ${tags ? "A ideia de " + tags[2].toLowerCase() + " nesse cenário chamou minha atenção." : "Quero ver como esse projeto vai ficar."}`,
        ],
        [
          "misto",
          `Gosto de ${genre}, mas quero ver se ${format === "Trailer" ? "o filme sustenta o ritmo do trailer" : "essa proposta aparece na tela"}. Vou esperar as primeiras opiniões.`,
        ],
        [
          "positivo",
          film.team.find((t) => t.role === "Elenco")
            ? `Vi ${film.team.find((t) => t.role === "Elenco").name} no elenco e já fiquei interessado.`
            : "Bom ver o estúdio apostando em uma ideia nova. Torcendo para surpreender.",
        ],
        [
          "negativo",
          film.parentId
            ? "Mais uma continuação? Eu ainda quero ver uma ideia completamente nova desse estúdio."
            : `Só espero que a divulgação não entregue as melhores cenas de ${film.title}.`,
        ],
        [
          "misto",
          `A promessa é boa. Agora ${player.studio} precisa entregar no lançamento.`,
        ],
        [
          "positivo",
          format === "Pré-venda"
            ? "Já estou combinando a sessão com o pessoal. Quero sala cheia!"
            : "Mandei para os amigos. Esse tipo de filme rende conversa depois da sessão.",
        ],
      ]
    : [
        [
          "positivo",
          `${player.studio} aparecendo mais por aqui. Quero acompanhar os próximos filmes.`,
        ],
        [
          "misto",
          "Gosto de acompanhar o processo, mas o que decide mesmo é o filme na tela.",
        ],
        [
          "positivo",
          player.projects.some((f) => f.quality >= 75)
            ? "O último lançamento bom de vocês ainda está na minha cabeça. Continuem arriscando."
            : "Bom ver uma produtora conversando com o público desde o começo.",
        ],
        ["negativo", "Só peço menos promessa e mais novidade de verdade."],
        [
          "misto",
          `Espero que vocês continuem dando espaço a ${pick(["histórias originais", "novos atores", "diretoras", "filmes de baixo orçamento"], seed)}.`,
        ],
        ["positivo", "Acompanhando. Quando sai a próxima novidade?"],
      ];
  return snippets.map(([type, content], index) => ({
    author: fans[(index + Math.floor(hash(seed) * fans.length)) % fans.length],
    type,
    text: content,
    likes: Math.round(8 + hash(seed + index) * (60 + player.fans / 100)),
    replies: Math.round(hash(seed + index + ":r") * 18),
  }));
}

export function makeEvent(state, player) {
  const active = player.projects.filter((f) => f.remaining > 0);
  if (!active.length) return null;
  const seed = `${state.campaign.seed}:${player.randomKey || player.id}:event:${state.week}`;
  const film = pick(active, seed + ":film");
  const price = round(clamp(film.budget * 0.045, 0.25, 2));
  const choices = [
    {
      title: "A locação mudou de planos",
      description: `A equipe de ${film.title} perdeu a data de uma locação importante. O plano precisa mudar.`,
      choices: [
        {
          id: "relocate",
          label: "Trocar a locação",
          description: `Custa US$ ${price} mi. Preserva o prazo e a qualidade.`,
          cost: price,
          effect: { quality: 1 },
        },
        {
          id: "wait",
          label: "Esperar a nova data",
          description: "Atrasa a produção em uma semana, sem custo adicional.",
          cost: 0,
          effect: { delay: 1 },
        },
        {
          id: "adapt",
          label: "Adaptar a cena",
          description: "Mantém o prazo e o caixa, com -4 de execução.",
          cost: 0,
          effect: { quality: -4 },
        },
      ],
      defaultChoice: "adapt",
    },
    {
      title: "Uma cena fora do roteiro",
      description: `Durante ${film.title}, surgiu uma improvisação que pode mudar a identidade do filme.`,
      choices: [
        {
          id: "trust",
          label: "Dar liberdade à equipe",
          description:
            "O risco criativo pode render +5 ou -2 de execução. O resultado depende desta campanha.",
          cost: 0,
          effect: { quality: hash(seed + ":risk") > 0.38 ? 5 : -2 },
        },
        {
          id: "rehearse",
          label: "Testar em ensaio",
          description: "Custa US$ 0,35 mi e garante +2 de execução.",
          cost: 0.35,
          effect: { quality: 2 },
        },
        {
          id: "original",
          label: "Manter o plano",
          description: "Mantém o filme como estava.",
          cost: 0,
          effect: { quality: 0 },
        },
      ],
      defaultChoice: "original",
    },
    {
      title: "A trilha que faltava",
      description: `Um compositor enviou uma proposta marcante para ${film.title}. Ela não estava prevista no orçamento.`,
      choices: [
        {
          id: "license",
          label: "Fechar com o compositor",
          description: "Custa US$ 0,8 mi e dá +4 de execução.",
          cost: 0.8,
          effect: { quality: 4 },
        },
        {
          id: "record",
          label: "Produzir uma trilha própria",
          description:
            "Uma semana a mais, +3 de execução e nenhum custo extra.",
          cost: 0,
          effect: { quality: 3, delay: 1 },
        },
        {
          id: "stock",
          label: "Usar a seleção atual",
          description: "Mantém orçamento e cronograma.",
          cost: 0,
          effect: { quality: 0 },
        },
      ],
      defaultChoice: "stock",
    },
    {
      title: "O primeiro corte vazou",
      description: `Um trecho inacabado de ${film.title} começou a circular. Há curiosidade e críticas antes de o trabalho terminar.`,
      choices: [
        {
          id: "context",
          label: "Mostrar os bastidores",
          description:
            "Custa US$ 0,3 mi. Recupera o contexto e adiciona 6 pontos de interesse.",
          cost: 0.3,
          effect: { hype: 6, rep: 1 },
        },
        {
          id: "tease",
          label: "Aproveitar a conversa",
          description:
            "+12 de interesse, mas -2 de reputação pela campanha agressiva.",
          cost: 0,
          effect: { hype: 12, rep: -2 },
        },
        {
          id: "silence",
          label: "Esperar passar",
          description: "Sem custo. Perde 4 pontos de interesse.",
          cost: 0,
          effect: { hype: -4 },
        },
      ],
      defaultChoice: "silence",
    },
    {
      title: "Uma sessão para o cineclube",
      description: `Um cineclube quer conversar com a equipe de ${film.title}. O encontro toma tempo, mas aproxima o estúdio do público.`,
      choices: [
        {
          id: "visit",
          label: "Levar a equipe",
          description: "Custa US$ 0,25 mi, +2 de reputação e 350 fãs.",
          cost: 0.25,
          effect: { rep: 2, fans: 350 },
        },
        {
          id: "remote",
          label: "Fazer uma conversa online",
          description: "Sem custo. +1 de reputação e 120 fãs.",
          cost: 0,
          effect: { rep: 1, fans: 120 },
        },
        {
          id: "decline",
          label: "Concentrar na produção",
          description: "Mantém o planejamento.",
          cost: 0,
          effect: {},
        },
      ],
      defaultChoice: "decline",
    },
    {
      title: "Uma marca quer entrar na história",
      description: `Uma marca oferece verba para aparecer em ${film.title}. A cena exigiria uma mudança no tom do filme.`,
      choices: [
        {
          id: "integrate",
          label: "Integrar a marca",
          description: `Recebe US$ ${round(price * 1.6)} mi. -3 de execução pelo ajuste comercial.`,
          cost: 0,
          effect: { income: round(price * 1.6), quality: -3 },
        },
        {
          id: "subtle",
          label: "Negociar uma presença discreta",
          description: `Recebe US$ ${round(price * 0.6)} mi, sem afetar a execução.`,
          cost: 0,
          effect: { income: round(price * 0.6) },
        },
        {
          id: "reject",
          label: "Preservar a visão artística",
          description: "+1 de reputação. Sem dinheiro adicional.",
          cost: 0,
          effect: { rep: 1 },
        },
      ],
      defaultChoice: "reject",
    },
    {
      title: "O teste dividiu a equipe",
      description: `Na discussão de ${film.title}, parte da equipe defende mudar o final. Há uma chance de lapidar o filme antes da estreia.`,
      choices: [
        {
          id: "refine",
          label: "Refinar sem trocar a ideia",
          description: "Custa US$ 0,5 mi. +3 de execução.",
          cost: 0.5,
          effect: { quality: 3 },
        },
        {
          id: "debate",
          label: "Dar uma semana à discussão",
          description: "Uma semana a mais. +4 de execução.",
          cost: 0,
          effect: { quality: 4, delay: 1 },
        },
        {
          id: "keep",
          label: "Confiar na escolha inicial",
          description: "Mantém a produção no prazo, sem custo adicional.",
          cost: 0,
          effect: {},
        },
      ],
      defaultChoice: "keep",
    },
    {
      title: "Um programa quer uma entrevista",
      description: `A equipe de ${film.title} recebeu um convite para apresentar a produção a uma audiência maior.`,
      choices: [
        {
          id: "show",
          label: "Preparar uma apresentação",
          description: "Custa US$ 0,4 mi. +10 de interesse e 200 fãs.",
          cost: 0.4,
          effect: { hype: 10, fans: 200 },
        },
        {
          id: "brief",
          label: "Enviar um depoimento",
          description: "Sem custo. +3 de interesse.",
          cost: 0,
          effect: { hype: 3 },
        },
        {
          id: "skip",
          label: "Guardar a surpresa",
          description: "Sem alteração na campanha.",
          cost: 0,
          effect: {},
        },
      ],
      defaultChoice: "brief",
    },
  ];
  const source = pick(choices, seed + ":type");
  return {
    id: `event-${state.week}-${film.id}`,
    title: source.title,
    description: source.description,
    text: source.description,
    projectId: film.id,
    expires: state.week + 2,
    defaultChoice: source.defaultChoice,
    choices: source.choices,
    cost: price,
  };
}

export function publicEvent(event) {
  if (!event) return null;
  const defaultChoice = event.choices?.find(
    (choice) => choice.id === event.defaultChoice,
  );
  return {
    ...event,
    defaultLabel: defaultChoice?.label || "Aceitar o imprevisto",
    choices: event.choices?.map(({ effect, ...choice }) => choice),
  };
}
