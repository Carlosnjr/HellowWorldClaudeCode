// Regras do jogo, sem acesso à tela. Carregado como script comum no navegador
// (funções globais) e via require() nos testes.

const TAMANHO = 20;
const PONTOS_POR_COMIDA = 10;
const COMIDAS_POR_NIVEL = 5;
const MAX_DIRECOES_NA_FILA = 2;

const DIRECOES = {
  cima: { x: 0, y: -1 },
  baixo: { x: 0, y: 1 },
  esquerda: { x: -1, y: 0 },
  direita: { x: 1, y: 0 },
};

function mesmaCasa(a, b) {
  return a.x === b.x && a.y === b.y;
}

// Devolve uma casa livre, ou null se a cobra ocupa o tabuleiro inteiro.
function sortearComida(cobra, aleatorio = Math.random) {
  const ocupadas = new Set(cobra.map((s) => s.y * TAMANHO + s.x));
  const livres = [];
  for (let i = 0; i < TAMANHO * TAMANHO; i++) {
    if (!ocupadas.has(i)) livres.push(i);
  }
  if (livres.length === 0) return null;
  const casa = livres[Math.floor(aleatorio() * livres.length)];
  return { x: casa % TAMANHO, y: Math.floor(casa / TAMANHO) };
}

function criarEstado(aleatorio = Math.random) {
  const meio = TAMANHO / 2;
  // A cabeça é sempre o primeiro segmento.
  const cobra = [
    { x: meio, y: meio },
    { x: meio - 1, y: meio },
    { x: meio - 2, y: meio },
  ];
  return {
    cobra,
    direcao: DIRECOES.direita,
    fila: [],
    comida: sortearComida(cobra, aleatorio),
    comidas: 0,
    pontos: 0,
    nivel: 1,
    situacao: 'jogando', // 'jogando' | 'derrota' | 'vitoria'
  };
}

// Compara com a última direção pedida, não com a atual: assim duas teclas
// rápidas no mesmo passo não fazem a cobra virar sobre si mesma.
function mudarDirecao(estado, direcao) {
  const { fila } = estado;
  if (fila.length >= MAX_DIRECOES_NA_FILA) return;
  const ultima = fila.length > 0 ? fila[fila.length - 1] : estado.direcao;
  const mesmoEixo = (ultima.x === 0) === (direcao.x === 0);
  if (mesmoEixo) return; // repetida ou inversão de 180°
  fila.push(direcao);
}

function avancar(estado, aleatorio = Math.random) {
  if (estado.situacao !== 'jogando') return;
  if (estado.fila.length > 0) estado.direcao = estado.fila.shift();

  const { cobra, direcao } = estado;
  const cabeca = { x: cobra[0].x + direcao.x, y: cobra[0].y + direcao.y };
  const comeu = estado.comida !== null && mesmaCasa(cabeca, estado.comida);

  const foraDoTabuleiro =
    cabeca.x < 0 || cabeca.y < 0 || cabeca.x >= TAMANHO || cabeca.y >= TAMANHO;
  // Sem comer, a cauda sai da casa neste mesmo passo, então ela não bloqueia.
  const corpo = comeu ? cobra : cobra.slice(0, -1);
  if (foraDoTabuleiro || corpo.some((s) => mesmaCasa(s, cabeca))) {
    estado.situacao = 'derrota';
    return;
  }

  cobra.unshift(cabeca);
  if (!comeu) {
    cobra.pop();
    return;
  }

  estado.comidas += 1;
  estado.pontos += PONTOS_POR_COMIDA;
  estado.nivel = Math.floor(estado.comidas / COMIDAS_POR_NIVEL) + 1;
  estado.comida = sortearComida(cobra, aleatorio);
  if (estado.comida === null) estado.situacao = 'vitoria';
}

// Milissegundos entre passos; o piso mantém o jogo jogável em níveis altos.
function intervaloDoNivel(nivel) {
  return Math.max(60, 160 - (nivel - 1) * 12);
}

if (typeof module !== 'undefined') {
  module.exports = {
    TAMANHO,
    DIRECOES,
    sortearComida,
    criarEstado,
    mudarDirecao,
    avancar,
    intervaloDoNivel,
  };
}
