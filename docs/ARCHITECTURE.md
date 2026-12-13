# Continuidade do projeto

## Direção do produto

Cinema Tycoon deve transportar a densidade da simulação cinematográfica por chat para um jogo de gestão jogável. As prioridades são consequências compreensíveis, personagens e filmes que acumulam história, concorrência ativa, negociação, experimentação criativa, replay e apresentação visual cuidada.

O público inicial é o criador e seus amigos, em partidas solo ou salas privadas de até quatro pessoas. Preservar essa simplicidade de acesso e evitar adicionar serviços pagos como requisito do ciclo principal. O roteiro nasce de escolhas de palavras-chave; não exigir uma sinopse digitada para criar um projeto.

A interface deve explicar a próxima decisão e apresentar custos antes de executá-la. Novos sistemas precisam influenciar o jogo e ser refletidos no fechamento semanal, nas finanças ou na história do projeto. Evitar recursos apenas decorativos ou números sem consequência.

## Infraestrutura e saves

O Worker `cinema-tycoon` usa o binding `ROOMS` e a classe Durable Object SQLite `Room`. A migração existente `v1` deve permanecer. Cada sala guarda um estado na chave `room`, migrado de forma aditiva por `init`.

A interface está em `public/`, servida por `ASSETS`. O servidor controla regras, resultados, dinheiro e turnos. O cliente apenas envia decisões e apresenta o estado autorizado. Não expor segredos de outros participantes ou notas finais de obras ainda não lançadas.

| Endpoint POST            | Função                                                             |
| ------------------------ | ------------------------------------------------------------------ |
| `/api/create`            | Criar uma carreira solo ou uma sala privada com seed e dificuldade |
| `/api/room/:code/join`   | Entrar em uma sala ainda não iniciada                              |
| `/api/room/:code/state`  | Consultar a própria sessão                                         |
| `/api/room/:code/ready`  | Confirmar presença no lobby                                        |
| `/api/room/:code/studio` | Fundar o estúdio e aplicar a origem uma vez                        |
| `/api/room/:code/play`   | Executar uma decisão validada na semana atual                      |
| `/api/room/:code/leave`  | Sair do lobby antes do início                                      |

Pedidos autenticados levam `secret` no corpo. Mutations aceitam `requestId` para impedir aplicação duplicada. A revisão da sala cresce a cada mutação. No multiplayer, a semana avança quando todos os estúdios estão fundados e todos os jogadores confirmam.

O cliente conserva acesso compatível com `cinema-session` e um histórico em `cinema-sessions`. Polling não deve apagar formulários nem aplicar respostas de uma sala que já deixou de ser a sessão ativa. As mensagens de erro permanecem visíveis até serem fechadas ou substituídas.

## Regras financeiras

Todos os valores estão em milhões de dólares. `gross` é bilheteria bruta; `financials.revenue` é a receita efetivamente recebida pelo estúdio para aquele filme, depois de recobro e participação dos talentos. O lucro é receita menos produção, cachês, divulgação e outros custos do projeto. Despesas gerais e juros ficam no extrato do estúdio.

Saves antigos preservam caixa e informações existentes. Demonstrativos reconstruídos são marcados `legacyEstimate`; não inventar precisão retroativa. Novos contratos e licenças só podem ser concluídos uma vez.

## Antes de publicar outra atualização

Ler o estado atual, preservar os saves e concluir um ciclo real do recurso alterado. Usar os testes descritos em `TESTING.md`, ampliando apenas para riscos concretos. Publicar o conjunto coerente numa única alteração de branch e conferir `/api/version` na aplicação ao vivo. Distinguir uma mudança no GitHub de um deploy efetivamente confirmado.
