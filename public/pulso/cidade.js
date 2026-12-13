// Posições do mapa narrativo, na mesma ordem do tabuleiro.
export const places = [
  [
    16,
    18,
    9,
    "Torre antiga",
    "O vento traz um pedido de socorro na frequência de uma rádio fechada há anos.",
  ],
  [
    48,
    24,
    20,
    "Garagem de ônibus",
    "O último circular leva ouvintes até uma estação que não aparece nos mapas.",
  ],
  [
    81,
    15,
    51,
    "Terminal de carga",
    "Malas continuam girando na esteira. Dentro delas, fitas de gente que nunca embarcou.",
  ],
  [
    17,
    48,
    18,
    "Galpão das bandas",
    "Um ensaio atravessa as paredes. A voz principal vem de um microfone desligado.",
  ],
  [
    52,
    50,
    25,
    "Banca do relógio",
    "Todo jornal daqui tem duas edições. Só uma delas traz o seu nome.",
  ],
  [
    83,
    44,
    50,
    "Fábrica de discos",
    "As prensas da fábrica voltaram a funcionar sem ninguém no turno da noite.",
  ],
  [
    22,
    78,
    17,
    "Estúdio flutuante",
    "Um barco leva uma mesa de som pelo rio. A tripulação procura um porto seguro.",
  ],
  [
    54,
    81,
    16,
    "Galeria subterrânea",
    "As lanternas piscam em código. Uma família espera notícias do outro lado da cidade.",
  ],
  [
    84,
    85,
    40,
    "Armazém do cais",
    "A maré trouxe um lote de gravadores ainda ligados. Um deles chama por Bia.",
  ],
];
export const storyStops = [3, 4, 1, 6, 8, 4];
export const jobsMap = [
  [
    "Acima das nuvens",
    "Restaure a torre antes que a neblina engula o bairro.",
    "Instale uma antena no Jaraguá e controle o distrito no fim.",
    "A primeira voz que volta ao ar é a do vigia da torre. Ele pede uma música.",
  ],
  [
    "Dois horizontes",
    "O vigia ouviu a irmã do outro lado da serra.",
    "Domine Jaraguá e Guarulhos juntos no fim de uma rodada.",
    "Os irmãos cantam a mesma música com dois segundos de atraso.",
  ],
  [
    "Linha da meia-noite",
    "Uma cobradora precisa ligar o bairro ao centro.",
    "Controle Santana e Sé em duas rodadas, mesmo separadas.",
    "Os letreiros voltam a mostrar o destino certo.",
  ],
  [
    "Passageiro sem nome",
    "Um menino esqueceu o caminho. Leve a equipe até as pistas.",
    "Termine rodadas com a equipe em Santana, Sé e Liberdade, em qualquer ordem.",
    "Ele reconhece uma lanterna e corre para casa.",
  ],
  [
    "Achados e perdidos",
    "Um despachante encontrou recados presos nas etiquetas.",
    "Receba ao menos 5 pontos com fitas.",
    "O alto-falante chama os donos das malas pelo nome.",
  ],
  [
    "Despacho expresso",
    "Dois mensageiros precisam de ajuda antes da decolagem.",
    "Conclua dois serviços marcados com $.",
    "A última mala chega com uma foto de toda a tripulação.",
  ],
  [
    "Palco improvisado",
    "Tem um palco, uma tomada e espaço para um novo nome.",
    "Recrute alguém em Rua e controle a Lapa no fim.",
    "O público transforma o nome da banda em coro.",
  ],
  [
    "Turnê clandestina",
    "A banda precisa transmitir para a cidade inteira.",
    "Tenha influência em sete distritos no fim de uma rodada.",
    "Sete rádios passam a tocar o show de graça.",
  ],
  [
    "Edição das seis",
    "O jornaleiro viu o mesmo anúncio em três jornais do futuro.",
    "Controle a Sé e ao menos dois vizinhos dela na última rodada.",
    "A manchete de amanhã desaparece. O jornal finalmente traz a data de hoje.",
  ],
  [
    "Hora parada",
    "O sino toca sempre que uma hora roubada volta ao dono.",
    "Domine o distrito em destaque três vezes.",
    "O relógio volta a andar. Um vendedor ganha a tarde de folga.",
  ],
  [
    "Prensagem dupla",
    "As matrizes do disco precisam de duas estações de transmissão.",
    "Instale duas antenas, uma delas na Mooca.",
    "Cada prensagem passa a trazer os nomes de quem trabalhou nela.",
  ],
  [
    "Turno da noite",
    "As operárias querem uma rota para sair pelo outro lado do mapa.",
    "Controle Lapa, Sé e Mooca juntas em uma rodada.",
    "A fábrica abre as portas. A rua recebe o turno da noite com café.",
  ],
  [
    "Som sobre a água",
    "Um estúdio montado em um barco precisa comprar combustível.",
    "Termine com 8 créditos e controle Pinheiros.",
    "O barco parte ao nascer do sol. Há uma dedicatória para você no casco.",
  ],
  [
    "Margem a margem",
    "O rio cortou os cabos que ligam os bairros.",
    "Faça uma diagonal completa em qualquer rodada.",
    "O eco cruza a cidade antes mesmo de a balsa sair.",
  ],
  [
    "Lanternas",
    "Uma rua inteira espera o sinal para acender as luzes.",
    "Domine a Liberdade no fim de duas rodadas seguidas.",
    "A luz desenha um caminho até a entrada da galeria.",
  ],
  [
    "Coral de bolso",
    "Um coral de comerciantes perdeu a sala de ensaio.",
    "Reúna dois especialistas e controle a Liberdade no fim.",
    "A galeria vira sala de ensaio todo domingo.",
  ],
  [
    "Maré de vidro",
    "Bia precisa alcançar um gravador antes da próxima onda.",
    "Termine com a equipe em Santos e controle o cais.",
    "Bia ouve a própria risada de infância.",
  ],
  [
    "Faróis gêmeos",
    "A última balsa navega guiada pelos sinais dos extremos da costa.",
    "Domine Santos e Pinheiros juntos em duas rodadas.",
    "A balsa atraca trazendo todas as famílias que faltavam.",
  ],
];
export function progress(g) {
  const p = g.people[0],
    logs = g.logs,
    held = (l, ...ids) => ids.every((z) => l.controls[z] === 0);
  const rounds = (...ids) => logs.filter((l) => held(l, ...ids)).length;
  const own = (...ids) => Number(!!logs[0] && held(logs[0], ...ids));
  const count = logs.map((l) => l.details[0]);
  switch (g.trip) {
    case 0:
      return [Number(p.towers.includes(0)) + own(0), 2];
    case 1:
      return [rounds(0, 2), 1];
    case 2:
      return [rounds(1, 4), 2];
    case 3:
      return [
        [1, 4, 7].filter((z) => count.some((d) => d.pos === z)).length,
        3,
      ];
    case 4:
      return [p.paid, 5];
    case 5:
      return [p.served, 2];
    case 6:
      return [Number(p.team.length > 0) + own(3), 2];
    case 7:
      return [
        Math.max(0, ...logs.map((l) => l.after.filter((r) => r[0] > 0).length)),
        7,
      ];
    case 8:
      return [
        own(4) +
          Math.min(
            2,
            [1, 3, 5, 7].reduce((n, j) => n + own(j), 0),
          ),
        3,
      ];
    case 9:
      return [count.filter((t) => t.spotlight > 0).length, 3];
    case 10:
      return [Number(p.towers.includes(5)) + Number(p.towers.length >= 2), 2];
    case 11:
      return [rounds(3, 4, 5), 1];
    case 12:
      return [Number(p.coins >= 8) + own(6), 2];
    case 13:
      return [rounds(0, 4, 8) + rounds(2, 4, 6), 1];
    case 14:
      return [
        logs.some((l, i) => i && held(l, 7) && held(logs[i - 1], 7))
          ? 2
          : own(7),
        2,
      ];
    case 15:
      return [p.team.length + own(7), 3];
    case 16:
      return [Number(p.pos === 8) + own(8), 2];
    case 17:
      return [rounds(6, 8), 2];
  }
}
export function met(g) {
  const [a, b] = progress(g);
  return a >= b;
}
export const lengthFor = (k) => (k % 2 ? 5 : 4);
export function configure(g, k) {
  g.trip = k;
  g.level = -3;
  g.max = lengthFor(k);
  g.mode = k === 13 ? 2 : 0;
  g.people.forEach((p) => (p.contract = null));
  const z = Math.floor(k / 2),
    p = g.people[0];
  p.pos = z;
  g.grid[z][0] += 1;
  g.order = g.order.filter((i) => i !== z);
  g.order.unshift(z);
  g.order = g.order.slice(0, g.max);
  if (k === 5) {
    g.jobs = [2, 4, 8];
    g.gigs = [0, 1, 3];
  }
  if (k === 4) p.tape = Math.max(1, p.tape);
  if (k === 15) p.coins += 2;
  return g;
}
