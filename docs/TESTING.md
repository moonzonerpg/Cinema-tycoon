# Verificação da Alpha 0.8

## Resultado verificado

- 21 testes de simulação aprovados.
- 6 testes de API aprovados contra o Worker Cloudflare local e Durable Object reais.
- 7 grupos de verificação de interface aprovados no Chromium, sem erros de JavaScript ou respostas HTTP inesperadas.
- Compilação de publicação pelo Wrangler aprovada.

## Riscos cobertos

A suíte verifica migração da Alpha 0.7 sem alterar saldo ou identidade, aplicação única da origem, rejeição de valores inválidos, propriedade dos projetos e decisões de uma semana ou etapa antigas. Testa o calendário com quatro jogadores e a reprodução determinística dos resultados.

Os cenários financeiros verificam contratação, contrapropostas sem cobrança, pagamentos únicos, adiantamento recobrável, participação dos profissionais e conciliação das contas. Comparam filmes e séries adequados ou inadequados ao público, além de impedir ganho artificial por fracionar campanhas.

A produção é exercitada até distribuição, estreia, críticas, comentários, pesquisas, licenciamento e streaming. As campanhas prolongadas testam múltiplos universos, incluindo o balanço após 104 semanas.

A suíte de navegador percorre fundação e criação de roteiro por chips, negociações, produção, campanha, distribuição e estreia. Verifica que um rascunho permanece intacto durante uma atualização de outra aba, a retomada do save, o fallback de retratos e a ausência de overflow em larguras de 320 e 390 pixels. Dois contextos de navegador, com tamanhos de PC e celular, confirmam o lobby, o início da partida e o fechamento de semana sincronizado.

## Comandos reproduzíveis

```bash
npm ci
npm run check
npm test
npm run test:api
npx playwright install chromium
npm run test:browser
npm run build
```

`tests/browser-smoke.mjs` salva capturas e um resumo em `test-results/browser/`. O runner usa armazenamento temporário e não lê ou altera partidas de produção. Em ambientes de CI que não permitem enumerar interfaces de rede, o shim de teste restringe a descoberta ao loopback; ele não integra o Worker publicado.

Esses testes verificam os cenários descritos. Balanceamento e diversão ainda se beneficiam de partidas humanas com estratégias diferentes.
