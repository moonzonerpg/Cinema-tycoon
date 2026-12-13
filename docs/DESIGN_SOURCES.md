# Pesquisa e decisões de design

Consultas a fontes primárias em 12 de dezembro de 2026. As referências orientam as decisões, sem reproduzir arte, textos ou código dos jogos.

## Referências

- [Game Dev Tycoon, Greenheart Games](https://www.greenheartgames.com/app/game-dev-tycoon/): escolhas de desenvolvimento com efeito no sucesso, equipe e expansão como parte da progressão.
- [Apresentação oficial de Game Dev Tycoon no Google Play](https://play.google.com/store/apps/details?id=com.greenheartgames.gdt): experimentação de combinações e aprendizado por relatórios.
- [Discussão do desenvolvedor sobre sliders](https://forum.greenheartgames.com/t/development-phase-sliders/44): prioridades relativas durante uma etapa de desenvolvimento.
- [Mad Games Tycoon 2, página do desenvolvedor no Steam](https://store.steampowered.com/app/1342330/Mad_Games_Tycoon_2/): franquias persistentes, contratos, tendências, datas de lançamento, concorrentes, configurações de dificuldade e multiplayer para quatro pessoas.

## Aplicação em Cinema Tycoon

O núcleo é um ciclo: tomar uma decisão, produzir, observar o resultado, aprender e escolher uma estratégia diferente. O filme existe dentro de um mercado e deixa consequências no catálogo, nas finanças, na reputação e nas relações do estúdio.

As palavras-chave definem identidade; o roteiro é avaliado por coerência, originalidade, adequação ao público e execução. Não há uma condenação automática de combinações incomuns. O relatório revela pistas depois do lançamento, sem oferecer uma nota final antecipada no criador.

Os contratos representam troca de interesses: dinheiro imediato, receita futura ou autonomia. O controle criativo realmente transfere uma decisão, e o adiantamento de distribuição é recuperado antes dos novos repasses. A divulgação tem retornos decrescentes e não substitui a qualidade.

O calendário permite antecipar concorrência. A audiência semanal é compartilhada por jogadores e rivais. Tendências, saturação, características do estúdio e histórias anteriores das franquias fazem a mesma estratégia produzir resultados diferentes ao longo da campanha.

A apresentação aproxima o jogo da simulação narrativa pelo chat usando acontecimentos causais, críticas e reações específicas ao projeto, com opiniões positivas, negativas e mistas. Esses textos usam dados do jogo e não exigem um serviço externo de IA.

## Fontes técnicas

- [Cloudflare: assets estáticos e bindings](https://developers.cloudflare.com/workers/static-assets/binding/)
- [Cloudflare: armazenamento SQLite dos Durable Objects](https://developers.cloudflare.com/durable-objects/api/sqlite-storage-api/)
- [Cloudflare: limites de Durable Objects](https://developers.cloudflare.com/durable-objects/platform/limits/)

O Worker continua com o mesmo namespace e classe de salas. A mudança de interface para arquivos estáticos não exige reiniciar os dados existentes.
