const test = require('node:test');
const assert = require('node:assert/strict');
const {
  TAMANHO,
  DIRECOES,
  sortearComida,
  criarEstado,
  mudarDirecao,
  avancar,
  intervaloDoNivel,
} = require('./logica.js');

const zero = () => 0; // a comida cai sempre na primeira casa livre

function estadoCom(mudancas) {
  return { ...criarEstado(zero), ...mudancas };
}

test('movimento: avança uma casa e mantém o tamanho', () => {
  const e = criarEstado(zero);
  avancar(e, zero);
  assert.deepEqual(e.cobra, [{ x: 11, y: 10 }, { x: 10, y: 10 }, { x: 9, y: 10 }]);
});

test('comida: cresce, pontua e sorteia outra', () => {
  const e = estadoCom({ comida: { x: 11, y: 10 } });
  avancar(e, zero);
  assert.equal(e.cobra.length, 4);
  assert.equal(e.pontos, 10);
  assert.deepEqual(e.comida, { x: 0, y: 0 });
});

test('colisão: as quatro paredes encerram a partida', () => {
  const fim = TAMANHO - 1;
  const casos = [
    [{ x: 5, y: 0 }, DIRECOES.cima],
    [{ x: 5, y: fim }, DIRECOES.baixo],
    [{ x: 0, y: 5 }, DIRECOES.esquerda],
    [{ x: fim, y: 5 }, DIRECOES.direita],
  ];
  for (const [cabeca, direcao] of casos) {
    const e = estadoCom({ cobra: [cabeca], direcao, comida: { x: 10, y: 10 } });
    avancar(e, zero);
    assert.equal(e.situacao, 'derrota');
    assert.deepEqual(e.cobra, [cabeca]);
  }
});

test('colisão: bater no corpo encerra a partida', () => {
  const e = estadoCom({
    cobra: [{ x: 5, y: 5 }, { x: 5, y: 6 }, { x: 6, y: 6 }, { x: 6, y: 5 }, { x: 6, y: 4 }],
    direcao: DIRECOES.direita,
  });
  avancar(e, zero);
  assert.equal(e.situacao, 'derrota');
});

test('cauda: pode entrar na casa que a cauda está deixando', () => {
  const e = estadoCom({
    cobra: [{ x: 5, y: 5 }, { x: 5, y: 6 }, { x: 6, y: 6 }, { x: 6, y: 5 }],
    direcao: DIRECOES.direita,
  });
  avancar(e, zero);
  assert.equal(e.situacao, 'jogando');
  assert.deepEqual(e.cobra[0], { x: 6, y: 5 });
  assert.equal(e.cobra.length, 4);
});

test('direção: inversão de 180° é ignorada', () => {
  const e = criarEstado(zero);
  mudarDirecao(e, DIRECOES.esquerda);
  avancar(e, zero);
  assert.deepEqual(e.cobra[0], { x: 11, y: 10 });
});

test('direção: duas teclas rápidas viram duas curvas, uma por passo', () => {
  const e = criarEstado(zero);
  mudarDirecao(e, DIRECOES.cima);
  mudarDirecao(e, DIRECOES.esquerda);
  mudarDirecao(e, DIRECOES.baixo); // fila cheia: descartada
  avancar(e, zero);
  assert.deepEqual(e.cobra[0], { x: 10, y: 9 });
  avancar(e, zero);
  assert.deepEqual(e.cobra[0], { x: 9, y: 9 });
  avancar(e, zero);
  assert.deepEqual(e.cobra[0], { x: 8, y: 9 });
  assert.equal(e.situacao, 'jogando');
});

test('comida: nasce só em casa livre', () => {
  const cobra = [{ x: 0, y: 0 }, { x: 1, y: 0 }];
  assert.deepEqual(sortearComida(cobra, zero), { x: 2, y: 0 });
  assert.deepEqual(sortearComida(cobra, () => 0.9999), { x: TAMANHO - 1, y: TAMANHO - 1 });
});

test('vitória: comer na última casa livre enche o tabuleiro', () => {
  const cobra = [];
  for (let y = 0; y < TAMANHO; y++) {
    for (let x = 0; x < TAMANHO; x++) {
      if (x !== 0 || y !== 0) cobra.push({ x, y });
    }
  }
  const e = estadoCom({ cobra, direcao: DIRECOES.esquerda, comida: { x: 0, y: 0 } });
  avancar(e, zero);
  assert.equal(e.situacao, 'vitoria');
  assert.equal(e.comida, null);
});

test('nível: sobe a cada 5 comidas', () => {
  const e = estadoCom({ cobra: [{ x: 0, y: 5 }] });
  const niveis = [];
  for (let i = 1; i <= 10; i++) {
    e.comida = { x: i, y: 5 };
    avancar(e, zero);
    niveis.push(e.nivel);
  }
  assert.deepEqual(niveis, [1, 1, 1, 1, 2, 2, 2, 2, 2, 3]);
});

test('velocidade: aumenta com o nível até o limite', () => {
  assert.equal(intervaloDoNivel(1), 160);
  assert.equal(intervaloDoNivel(2), 148);
  assert.equal(intervaloDoNivel(50), 60);
});
