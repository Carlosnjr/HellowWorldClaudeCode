// Liga as regras de logica.js à página: teclado, loop, desenho e recorde.
(() => {
  const CHAVE_RECORDE = 'jogo-da-cobra:recorde';
  const CORES = {
    casaClara: '#fbfefb',
    casaEscura: '#eff7f1',
    cabeca: '#2f7d4f',
    corpo: '#62b583',
    comida: '#f0705a',
  };
  const TECLAS = {
    arrowup: DIRECOES.cima,
    arrowdown: DIRECOES.baixo,
    arrowleft: DIRECOES.esquerda,
    arrowright: DIRECOES.direita,
    w: DIRECOES.cima,
    s: DIRECOES.baixo,
    a: DIRECOES.esquerda,
    d: DIRECOES.direita,
  };

  const porId = (id) => document.getElementById(id);
  const tela = porId('tela');
  const ctx = tela.getContext('2d');
  const casa = tela.width / TAMANHO;

  let estado = criarEstado();
  let jogando = false;
  let recorde = lerRecorde();

  // O localStorage pode estar bloqueado; nesse caso o recorde vale só na sessão.
  function lerRecorde() {
    try {
      const valor = Number(localStorage.getItem(CHAVE_RECORDE));
      return Number.isInteger(valor) && valor > 0 ? valor : 0;
    } catch {
      return 0;
    }
  }

  function salvarRecorde() {
    try {
      localStorage.setItem(CHAVE_RECORDE, String(recorde));
    } catch {
      // sem armazenamento disponível
    }
  }

  function desenhar() {
    for (let y = 0; y < TAMANHO; y++) {
      for (let x = 0; x < TAMANHO; x++) {
        ctx.fillStyle = (x + y) % 2 === 0 ? CORES.casaClara : CORES.casaEscura;
        ctx.fillRect(x * casa, y * casa, casa, casa);
      }
    }

    if (estado.comida) {
      ctx.fillStyle = CORES.comida;
      ctx.beginPath();
      ctx.arc((estado.comida.x + 0.5) * casa, (estado.comida.y + 0.5) * casa, casa * 0.38, 0, Math.PI * 2);
      ctx.fill();
    }

    estado.cobra.forEach((s, i) => {
      ctx.fillStyle = i === 0 ? CORES.cabeca : CORES.corpo;
      ctx.fillRect(s.x * casa + 1, s.y * casa + 1, casa - 2, casa - 2);
    });

    porId('pontos').textContent = estado.pontos;
    porId('nivel').textContent = estado.nivel;
    porId('recorde').textContent = recorde;
  }

  function iniciar() {
    if (jogando) return;
    estado = criarEstado();
    jogando = true;
    porId('mensagem').hidden = true;
    desenhar();
    agendarPasso();
  }

  // Reagendar a cada passo faz a velocidade acompanhar o nível.
  function agendarPasso() {
    setTimeout(passo, intervaloDoNivel(estado.nivel));
  }

  function passo() {
    avancar(estado);
    if (estado.pontos > recorde) {
      // Outra aba pode ter salvado um recorde maior depois que esta foi aberta.
      recorde = Math.max(estado.pontos, lerRecorde());
      salvarRecorde();
    }
    desenhar();
    if (estado.situacao === 'jogando') agendarPasso();
    else encerrar();
  }

  function encerrar() {
    jogando = false;
    porId('titulo').textContent = estado.situacao === 'vitoria' ? 'Você venceu!' : 'Fim de jogo';
    porId('detalhe').textContent = `Você fez ${estado.pontos} pontos e chegou ao nível ${estado.nivel}.`;
    porId('iniciar').textContent = 'Jogar de novo (Enter)';
    porId('mensagem').hidden = false;
  }

  document.addEventListener('keydown', (evento) => {
    if (evento.ctrlKey || evento.altKey || evento.metaKey) return;
    const tecla = evento.key.toLowerCase();
    if (tecla === 'enter') {
      evento.preventDefault();
      if (!evento.repeat) iniciar();
      return;
    }
    const direcao = TECLAS[tecla];
    if (!direcao) return;
    evento.preventDefault();
    if (jogando) mudarDirecao(estado, direcao);
  });

  porId('iniciar').addEventListener('click', iniciar);

  desenhar();
})();
