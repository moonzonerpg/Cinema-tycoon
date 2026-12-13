# Cinema Tycoon Online

**Alpha 0.8 · A indústria viva**

Um jogo de gestão de estúdio cinematográfico para navegador, em português, com carreira solo e salas privadas para até quatro jogadores.

**Jogar:** https://cinema-tycoon.moonzoneinc.workers.dev

## Como começar

1. Escolha a dificuldade e, opcionalmente, um código de universo. O mesmo código reproduz o mercado inicial.
2. Funde um estúdio independente, uma produtora comercial ou um coletivo autoral.
3. Crie um filme ou série escolhendo gênero, cinco palavras-chave, público e orçamento. Não é necessário escrever um roteiro.
4. Negocie roteiro, direção e elenco durante o desenvolvimento. Cachê, participação nas receitas e controle criativo têm consequências diferentes.
5. Direcione as etapas, divulgue e observe o calendário dos concorrentes.
6. Negocie distribuição, escolha a estreia e acompanhe as críticas, reações e receitas. Séries estreiam por contratos de streaming.
7. Pesquise o público, desenvolva franquias e expanda o estúdio. O balanço de carreira aparece após 104 semanas e a campanha pode continuar.

No multiplayer, todos precisam confirmar a semana. Antes de começar, todos os participantes da sala devem marcar que estão prontos. O progresso é salvo no servidor depois de cada ação; o navegador guarda o acesso e permite alternar entre campanhas em **Minhas partidas**.

## O que compõe a indústria

- 36 profissionais fictícios com retratos, personalidade, especialidade, disponibilidade e relacionamento.
- 12 estúdios concorrentes que financiam produções, contratam artistas, anunciam estreias e disputam o mesmo público.
- 9 gêneros e 66 palavras-chave em cinco categorias: 327.680 combinações possíveis antes de considerar gênero, público e produção.
- Tendências, sazonalidade, saturação, calendário, franquias, fadiga e diferentes dificuldades.
- Contratos de distribuição com alcance, participação e adiantamento recobrável; propostas de streaming sensíveis ao projeto.
- Etapas de produção, eventos com escolhas e prazo, campanhas, críticas, comentários, festivais, produtos licenciados e pesquisas.
- 8 pesquisas, 5 instalações, 4 níveis de estúdio e 8 objetivos de carreira.
- Interface responsiva, fotografias e fontes locais, som com opção de silenciar.

Todos os valores financeiros são expressos em milhões de dólares. Bilheteria bruta, receita recebida pelo estúdio e resultado do filme aparecem separados. Os demonstrativos reconstruídos de produções da Alpha 0.7 são identificados como estimativas; o saldo salvo é preservado.

## Desenvolvimento

Requisitos: Node.js 22 ou mais recente, npm e uma conta Cloudflare para publicação.

```bash
npm ci
npm run dev
```

O projeto usa um Worker Cloudflare, um Durable Object SQLite por sala e arquivos estáticos em `public/`. Não usa Supabase, serviço de IA, API de fotos em tempo de execução ou um servidor sempre ligado. Fotos e fontes acompanham a versão publicada.

```bash
npm run check
npm test
npm run test:api
npm run build
```

Para verificar a interface real em Chromium:

```bash
npx playwright install chromium
npm run test:browser
```

O runner de integração inicia o Worker, executa os testes e encerra o processo. `CHROMIUM_EXECUTABLE` permite escolher um Chromium já instalado. Os testes usam salas e armazenamento temporários, sem tocar nas partidas publicadas.

## Publicação

O projeto mantém o nome de Worker, o binding `ROOMS`, a classe `Room` e a migração SQLite `v1` para preservar as salas existentes. A publicação inclui os arquivos de `public/` pelo binding `ASSETS`.

```bash
npx wrangler deploy
```

Na integração existente do Cloudflare com GitHub: branch `main`, diretório raiz e comando de deploy `npx wrangler deploy`. A rota `/api/version` informa a versão servida. Nenhuma credencial deve ser adicionada ao repositório.

## Estrutura

| Local               | Responsabilidade                                                 |
| ------------------- | ---------------------------------------------------------------- |
| `src/worker.js`     | Rotas, autenticação da sessão, idempotência e transações de sala |
| `src/simulation.js` | Produção, contratos, dinheiro, progressão e migração de saves    |
| `src/market.js`     | Roteiros, tendências, concorrentes, calendário e audiência       |
| `src/narrative.js`  | Críticas, reações e eventos ligados ao estado da partida         |
| `src/catalog.js`    | Pessoas, palavras-chave, pesquisas, instalações e contratos      |
| `public/`           | Interface, imagens, fontes e áudio sintetizado no cliente        |
| `tests/`            | Cenários de simulação, API e navegador                           |

Os resultados e comentários são produzidos pelas regras do jogo. As publicações e profissionais são fictícios. As fotografias ilustram a simulação; as fontes estão em [Créditos das imagens](docs/ASSET_CREDITS.md). Referências de design: [Pesquisa e decisões](docs/DESIGN_SOURCES.md).
