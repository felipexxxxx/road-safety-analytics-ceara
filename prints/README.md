# Evidências do painel PRF

A capa foi capturada no Power BI Desktop com o botão nativo. As demais imagens registram interações na prévia HTML do mesmo painel, com o recorte PRF de 2021 a 2025.

| Cenário | Evidência |
|---|---|
| Capa com tendência, variação mensal, vítimas, período, fonte e navegação | [01 · Capa](01-capa.png) |
| Análise completa com sparklines, gráfico mensal, rankings, tabela e leitura de decisão | [02 · Análise](02-analise-completa.png) |
| Visão geral com 5.513 ocorrências, 35,0% graves ou fatais e 574 mortes | [03 · Visão geral](03-visao-geral.png) |
| Seleção dos anos 2024 e 2025, com 2.281 ocorrências | [04 · Anos](04-anos-2024-2025.png) |
| BR-116, km 0 a menos de 10, de 2021 a 2025, com 842 ocorrências | [05 · Trecho](05-br116-km0-10.png) |
| Mesmo trecho, com 97 de 264 graves ou fatais à noite e 103 de 515 de dia. Diferença de 16,7 pontos percentuais | [06 · Noite e dia](06-comparacao-noite-dia.png) |
| Clique em Atropelamento de Pedestre, com 398 ocorrências | [07a · Clique no ranking](07a-filtragem-cruzada-pedestre.png) |
| Ctrl+clique em Colisão frontal, com 756 ocorrências nos dois tipos e atualização de municípios, causas, trechos e gráfico mensal | [07b · Seleção combinada](07b-filtragem-cruzada-ctrl-clique.png) |
| Clique em um trecho da tabela e leitura de “Onde agir e por quê” | [08 · Investigação](08-investigacao-do-trecho.png) |

Para reproduzir o clique combinado, abra **Ver todos os tipos** no ranking. A lista expandida mantém a referência sem o filtro de tipo para que o segundo item fique disponível. Os demais componentes acompanham a seleção.

As capturas da análise podem ser reproduzidas com `node scripts/capturar_cenarios_prf.mjs`, usando Playwright instalado e Microsoft Edge. Se necessário, indique o caminho do pacote Playwright na variável `PRF_PLAYWRIGHT`.
