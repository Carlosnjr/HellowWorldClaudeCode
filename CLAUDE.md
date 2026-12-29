# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## O projeto

Jogo da cobra (Snake) em JavaScript puro e HTML, sem dependências nem build. Os requisitos originais estão em `.llm/prd.md`: cores claras, placar de pontuação máxima e mais velocidade a cada nível.

## Comandos

- Jogar: abrir `index.html` no navegador.
- Todos os testes: `node --test`
- Um só teste: `node --test --test-name-pattern="nome do teste"`

## Arquitetura

- `logica.js` tem todas as regras e não acessa o DOM. As funções alteram o objeto `estado` recebido, e o gerador aleatório é um parâmetro para que os testes sejam determinísticos.
- `jogo.js` cuida do que depende do navegador: teclado, loop, desenho no canvas e recorde no `localStorage`. Regra nova do jogo vai em `logica.js`, com teste em `logica.test.js`.
- Os arquivos são scripts comuns, não módulos ES, porque o navegador bloqueia módulos em `file://`. `index.html` precisa carregar `logica.js` antes de `jogo.js`, que usa suas funções como globais. Os testes usam o `module.exports` condicional no fim de `logica.js`.

## Regras decididas (não estão no PRD)

- O nível sobe a cada 5 comidas; a velocidade aumenta até um limite.
- Bater na parede encerra a partida; a cobra não atravessa as bordas.
- O recorde persiste entre sessões.
- Controles: setas e WASD. Pausa e controle por toque foram oferecidos e não escolhidos.
