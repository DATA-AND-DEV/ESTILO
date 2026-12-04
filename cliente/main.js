/* Gerado por ferramentas/build.mjs. API 7. */
(() => {
"use strict";
// Executado exclusivamente no executor do MOD. Cada pacote inclui sua cópia.
//
// A casca dos MODs oficiais: o que os três fazem igual, num lugar só.
//
// # O que mudou com a API 6
//
// A casca da API 4 ainda sabia três coisas que a 6 tirou do MOD:
//
// - **a região**, a faixa de 240 px. A API 6 não a tem (`regiao` saiu das
//   capacidades), e nenhum dos oficiais a pintava;
// - **o retrato inteiro**, por `SeeleMods.snapshot`, que levava ao MOD o
//   veredito de conexão segura e os aparelhos da máquina. Na 6 o MOD lê um
//   retrato projetado (`SeeleUI.retrato`) e assina eventos;
// - **o laço**: uma consulta ao servidor a cada poucos segundos, porque não
//   havia outro jeito de saber que um dado mudou. Na 6 a metade de servidor
//   avisa as janelas (`mundo.avisar`), e a janela recebe o evento `servidor`.
//
// O que ficou é o que a 4 já tinha: as formas, as superfícies, as
// contribuições, o pedido ao servidor e o aviso curto.
function interfaceMod(id, titulo) {
  const api = globalThis.SeeleMods, ui = globalThis.SeeleUI;
  if (!api || !ui || !ui.superficies || !ui.contribuicoes) throw new Error('Este MOD exige a API 7 do SEELE.');

  // ---- as formas ----
  const texto = dentro => ({ forma: 'texto', dentro: String(dentro ?? '') });
  const cabecalho = dentro => ({ forma: 'titulo', dentro: String(dentro ?? '') });
  const lista = itens => ({ forma: 'lista', dentro: itens.map(dentro => ({ forma: 'item', dentro: String(dentro) })) });
  const campo = (chave, rotulo, valor, extra) => ({ forma: 'campo', chave, rotulo, valor: String(valor ?? ''), ...extra });
  const escolha = (chave, rotulo, valor, opcoes, extra) => ({ forma: 'escolha', chave, rotulo, valor: String(valor ?? ''), opcoes, ...extra });
  const botao = (chave, dentro, desligado = false, extra) => ({ forma: 'botao', chave, dentro: String(dentro), desligado, ...extra });
  const linha = (dentro, estilo) => ({ forma: 'linha', dentro, ...(estilo ? { estilo } : {}) });

  // ---- a composição ----
  //
  // **`estilo` e `extra` são argumentos separados, e isso não é arrumação.**
  // `classe`, `chave` e `nomeAcessivel` são do **nó**; `fundo` e `intervalo`
  // são do estilo dele. Misturá-los num objeto só faria `classe: 'editor'`
  // virar uma propriedade de estilo que o validador do produto recusa.
  const caixa = (dentro, estilo, extra) => ({ forma: 'caixa', dentro, ...(estilo ? { estilo } : {}), ...extra });
  const pilha = (dentro, estilo, extra) => ({ forma: 'pilha', dentro, ...(estilo ? { estilo } : {}), ...extra });
  const grade = (dentro, estilo, extra) => ({ forma: 'grade', dentro, ...(estilo ? { estilo } : {}), ...extra });
  const rolagem = (dentro, estilo, extra) => ({ forma: 'rolagem', dentro, ...(estilo ? { estilo } : {}), ...extra });
  const separador = (estilo, extra) => ({ forma: 'separador', ...(estilo ? { estilo } : {}), ...extra });
  const espaco = (estilo, extra) => ({ forma: 'espaco', ...(estilo ? { estilo } : {}), ...extra });

  // ---- os controles ----
  //
  // Os campos aceitam, em `extra`, o que o formulário da 6 declara: `inicial`
  // (o valor gravado, para o produto saber o que mudou), `erro` e as regras
  // (`obrigatorio`, `minimo`, `maximo`, `tamanhoMaximo`, `inteiro`). A marca e
  // o interruptor também: eles sujam a superfície como os outros, e um que o
  // MOD remonta com outro valor declara o `inicial`, ou o produto compara com
  // o da primeira montagem.
  const formulario = (chave, dentro, extra) => ({ forma: 'formulario', chave, dentro, ...extra });
  const acoes = (dentro, fixas = false) => ({ forma: 'acoes', dentro, ...(fixas ? { fixas: true } : {}) });
  const abas = (chave, valor, dentro) => ({ forma: 'abas', chave, valor, dentro });
  const aba = (chave, rotulo, dentro) => ({ forma: 'aba', chave, rotulo, dentro });
  const textoLongo = (chave, rotulo, valor, extra) => ({ forma: 'textoLongo', chave, rotulo, valor: String(valor ?? ''), ...extra });
  const numero = (chave, rotulo, valor, extra) => ({ forma: 'numero', chave, rotulo, valor, ...extra });
  const deslizante = (chave, rotulo, valor, extra) => ({ forma: 'deslizante', chave, rotulo, valor, ...extra });
  const marca = (chave, rotulo, valor, extra) => ({ forma: 'marca', chave, rotulo, valor: valor === true, ...extra });
  const interruptor = (chave, rotulo, valor, extra) => ({ forma: 'interruptor', chave, rotulo, valor: valor === true, ...extra });
  const cor = (chave, rotulo, valor, extra) => ({ forma: 'cor', chave, rotulo, valor: String(valor ?? '#000000'), ...extra });
  const retrato = (chave, extra) => ({ forma: 'retrato', chave, ...extra });
  const distintivo = (dentro, estilo) => ({ forma: 'distintivo', dentro, ...(estilo ? { estilo } : {}) });
  const link = (chave, dentro, endereco) => ({ forma: 'link', chave, dentro: String(dentro), endereco });
  const arquivo = (chave, dentro, extra) => ({ forma: 'arquivo', chave, dentro: String(dentro), ...extra });
  const midia = (chave, extra) => ({ forma: 'midia', chave, ...extra });

  /**
   * Escreve no registro de quem hospeda, **quando há registro**.
   *
   * O `console` do executor nativo existe desde a v0.15.1 do SEELE, e um
   * `console.error` num caminho de erro onde ele não existia virava
   * `ReferenceError` e derrubava justamente o que ele só queria contar.
   */
  const anotar = (nivel, mensagem) => {
    try { globalThis.console?.[nivel]?.(mensagem); } catch { /* sem registro, não há a quem dizer */ }
  };

  /**
   * Um pedido à metade de servidor deste MOD.
   *
   * O canal `0` é o escopo de servidor (`contexto.canal` chega `null` ao
   * `aoPedir`): um dado que é do servidor inteiro, como o tema ou o perfil, vai
   * por ele; um dado que é de um canal, com o canal.
   *
   * A recusa vira um `Error` com a frase de `error`. Quando ela é de campos, os
   * `erros` dela (a `chave` do controle e o motivo, a forma combinada entre os
   * MODs oficiais) vão presos no erro, para o formulário pô-los nos campos.
   */
  async function request(canal, valor) {
    const resposta = await api.request(id, canal, valor);
    if (!resposta?.ok) {
      const falha = new Error(resposta?.error || 'O servidor recusou a consulta.');
      if (resposta?.erros && typeof resposta.erros === 'object') falha.erros = resposta.erros;
      throw falha;
    }
    return resposta;
  }

  /**
   * Uma **ação declarada** (API 7): o pedido que o servidor só deixa passar a quem tem a permissão dela. `SeeleMods.acao` só
   * existe com a capacidade `acoes`. A recusa dos cargos chega como valor (`recusa`): `sem-permissao` ou `acao-nao-declarada`.
   * A janela não confere nada: quem confere é o servidor.
   */
  async function acao(canal, nome, valor) {
    if (typeof api.acao !== 'function') throw new Error('Este SEELE não oferece as ações de MOD (API 7).');
    const resposta = await api.acao(id, canal, nome, valor);
    if (resposta?.ok) return resposta;
    if (resposta?.recusa === 'sem-permissao') throw Object.assign(new Error('Você não tem a permissão «Mudar a aparência do servidor». Quem administra o servidor a concede por cargo.'), { recusa: 'sem-permissao' });
    if (resposta?.recusa === 'acao-nao-declarada') throw Object.assign(new Error('Este servidor não conhece a ação deste MOD. Atualize o SEELE de quem hospeda.'), { recusa: 'acao-nao-declarada' });
    const falha = new Error(resposta?.error || 'O servidor recusou a consulta.');
    if (resposta?.erros && typeof resposta.erros === 'object') falha.erros = resposta.erros;
    throw falha;
  }

  /** Uma atualização em voo e apenas o estado mais recente aguardando. */
  function agruparAtualizacoes(atualizar) {
    let emVoo = null;
    let proxima = null;
    return (...args) => {
      proxima = args;
      if (!emVoo) {
        // O `emVoo` zera NO FIM do laço, e não num `.finally` (um microtask depois): uma chamada que chegasse nesse intervalo
        // gravava `proxima` depois de o laço ter olhado, via `emVoo` ainda de pé e nunca era atendida (o aviso de uma recusa
        // rápida ficava sem pintar).
        emVoo = Promise.resolve().then(async () => {
          try {
            while (proxima) {
              const atuais = proxima;
              proxima = null;
              await atualizar(...atuais);
            }
          } finally { emVoo = null; }
        });
      }
      return emVoo;
    };
  }

  // ---- as superfícies ----
  //
  // Reabrir **não recria**: chamar com o mesmo `id` mostra a que já existe, e o
  // que estava escrito nos campos dela continua lá.
  const superficie = descricao => ui.superficies.criar(descricao);
  const pagina = (chaveDaTela, titulo, extra) => superficie({ id: chaveDaTela, tipo: 'pagina', titulo, ...extra });
  const folha = (chaveDaTela, titulo, extra) => superficie({ id: chaveDaTela, tipo: 'folha', titulo, ...extra });
  const dialogo = (chaveDaTela, titulo, extra) => superficie({ id: chaveDaTela, tipo: 'dialogo', modal: true, titulo, ...extra });

  /** Um aviso curto. A fila dele tem fim. */
  const avisar = (mensagem, tom) => ui.superficies.avisar(mensagem, tom);

  /** Registra uma contribuição e devolve o handle que a revoga. */
  const contribuir = pedido => ui.contribuicoes.registrar(pedido);
  const revogar = handle => ui.contribuicoes.revogar(handle);

  /**
   * Uma entrada na navegação do servidor: o gesto que abre a atividade. Sem
   * ela, desenhar ao conectar seria a única forma de existir.
   */
  const entrada = (rotulo, acao = 'abrir', extra) => contribuir({
    ponto: 'servidor.navegacao',
    modo: 'adicionar',
    rotulo,
    acaoPrincipal: acao,
    ...extra,
  });

  /**
   * Diz alguma coisa a quem está olhando, **sem ocupar a sessão**: um aviso,
   * que sai sozinho. A falha é dita, e não mandada para lugar nenhum.
   */
  const dizer = (mensagem, tom = 'normal') => avisar(mensagem, tom).then(() => {}, () => {});

  /**
   * Liga o MOD à janela, **sem laço**.
   *
   * - `aoComecar()` roda uma vez, quando o MOD sobe;
   * - `aoServidor(carga, evento)` roda a cada aviso da metade de servidor
   *   (`mundo.avisar`), que é o que a consulta em laço fazia por adivinhação;
   * - `aoEvento(evento)` recebe o resto: os controles, as superfícies, o
   *   `tema`, os eventos da tela.
   *
   * O erro de qualquer um deles fica com o MOD, e é dito em vez de sumir.
   */
  function iniciar({ aoComecar, aoServidor, aoEvento } = {}) {
    const falhou = erro => void dizer('Falhou: ' + (erro?.message || String(erro)), 'erro');
    const tratar = talvez => {
      if (talvez && typeof talvez.catch === 'function') talvez.catch(falhou);
    };
    ui.aoEvento(evento => {
      try {
        if (evento?.nome === 'servidor') {
          if (aoServidor) tratar(aoServidor(evento.carga, evento));
          return;
        }
        if (aoEvento) tratar(aoEvento(evento));
      } catch (erro) {
        falhou(erro);
      }
    });
    try {
      if (aoComecar) tratar(aoComecar());
    } catch (erro) {
      falhou(erro);
    }
  }

  return {
    texto, cabecalho, lista, campo, escolha, botao, linha, arquivo, midia,
    caixa, pilha, grade, rolagem, separador, espaco,
    formulario, acoes, abas, aba, textoLongo, numero, deslizante,
    marca, interruptor, cor, retrato, distintivo, link,
    request, acao, iniciar, dizer, anotar, agruparAtualizacoes,
    superficie, pagina, folha, dialogo, avisar,
    contribuir, revogar, entrada,
  };
}

// O ESTILO: a aparência do servidor, escolhida aqui e aplicada pelo SEELE.
//
// # O que a API 6 mudou
//
// Na API 4 este cliente aplicava o tema publicado em cada sessão, consultando o
// servidor a cada quatro segundos para saber se ele tinha mudado. Na 6 o tema
// é **dado do servidor**: a metade de servidor o declara (`mundo.tema`), o
// servidor o guarda e o manda a quem entra, e o produto o aplica antes de
// desenhar a sessão. Este cliente não aplica tema publicado nenhum.
//
// O que sobra para ele é o editor: uma entrada «Aparência do servidor», um
// diálogo com seletores, amostras e conjuntos, e a **prévia** de quem edita,
// que é do produto (`SeeleUI.tema(valores, { previa: true })`): vale só nesta
// máquina, com o selo «prévia não publicada», e sai quando o diálogo fecha.
//
// O que o produto fez com o tema chega pelo evento `tema` — aplicado, recusado
// com os pares, ou o desenho do SEELE por escolha de quem vê —, e é dele que
// sai a frase da página, e não de uma suposição sobre o que ele teria feito.

const {
  botao, escolha,
  caixa, pilha, grade, espaco,
  acoes, abas, aba, cor, interruptor, distintivo,
  request, acao, iniciar, dizer, dialogo, entrada, revogar, agruparAtualizacoes,
} = interfaceMod('seele/estilo', 'ESTILO');

/** A superfície do editor. */
const ID = 'estilo-aparencia';

/** As seis cores, na ordem em que fazem sentido de cima para baixo. */
//
// **Os rótulos vão em caixa de frase**, como o resto da interface da 2.0
// («Canais de texto», «Cancelar»). A caixa alta era o desenho da 0.19.
const CORES = [
  ['background', 'Fundo'],
  ['panel', 'Painel'],
  ['text', 'Texto'],
  ['muted', 'Texto secundário'],
  ['accent', 'Destaque'],
  ['border', 'Borda'],
];

const DENSIDADES = [
  { valor: 'compact', dentro: 'Compacta' },
  { valor: 'comfortable', dentro: 'Confortável' },
];

const FONTES = [
  { valor: 'mono', dentro: 'Monoespaçada' },
  { valor: 'sans', dentro: 'Sem serifa' },
];

/** O arredondamento: o mesmo intervalo que o servidor e o produto conferem. */
const RAIOS = [0, 2, 4, 8, 12, 16, 24].map(n => ({ valor: String(n), dentro: n === 0 ? 'Retos' : `${n} px` }));

const BRILHOS = [
  { valor: 'nao', dentro: 'Sem brilho' },
  { valor: 'sim', dentro: 'Com brilho' },
];

/** Os campos de cada aba, para uma recusa ir à aba dos campos dela. */
const CAMPOS_DA_ABA = {
  cores: CORES.map(([chave]) => chave),
  forma: ['density', 'font', 'radius', 'glow'],
};

/**
 * Conjuntos prontos, para quem não quer escolher seis cores.
 *
 * Um conjunto é a decisão já tomada, e continua editável depois — não é um
 * modo, é um ponto de partida.
 */
const PRESETS = [
  {
    id: 'seele',
    nome: 'SEELE',
    // O mesmo padrão do servidor, que é o com que o SEELE abre.
    tema: {
      background: '#050403', panel: '#0a0806', text: '#eae3cf',
      muted: '#908574', accent: '#f2521f', border: '#241f19',
      density: 'comfortable', font: 'mono', radius: 0, glow: false,
    },
  },
  {
    id: 'papel',
    nome: 'Papel',
    tema: {
      background: '#12100e', panel: '#1b1815', text: '#f2ece0',
      muted: '#a2988a', accent: '#c9a227', border: '#4a423a',
      density: 'comfortable', font: 'sans', radius: 4, glow: false,
    },
  },
  {
    id: 'profundo',
    nome: 'Profundo',
    tema: {
      background: '#03060b', panel: '#081019', text: '#dbe7f2',
      muted: '#7e94ab', accent: '#38bdf8', border: '#1f3347',
      density: 'compact', font: 'mono', radius: 8, glow: true,
    },
  },
];

/**
 * O modo do fundo, pela conta do produto (`modo_do_fundo`): claro de 0,18 de
 * luminância relativa para cima. O produto recusa um modo que discorda do
 * fundo, e por isso ele não é escolha: ele vem do fundo.
 */
function modoDoFundo(fundo) {
  const canal = i => {
    const c = parseInt(String(fundo).slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * canal(1) + 0.7152 * canal(3) + 0.0722 * canal(5) >= 0.18 ? 'claro' : 'escuro';
}

/** O tema na forma da API 6, a partir dos nomes que o servidor guarda. */
const paraOProduto = tema => ({
  fundo: tema.background,
  painel: tema.panel,
  texto: tema.text,
  apagado: tema.muted,
  acento: tema.accent,
  borda: tema.border,
  densidade: tema.density === 'comfortable' ? 'confortavel' : 'compacta',
  fonte: tema.font === 'sans' ? 'sans' : 'mono',
  // Número e booleano, e não texto: a API confere o intervalo e o tipo.
  arredondamento: Number(tema.radius) || 0,
  brilho: tema.glow === true,
  modo: modoDoFundo(tema.background),
});

/**
 * O campo do ESTILO de cada cor que o produto nomeia num par.
 *
 * As cores que a casca deriva não têm campo, e vão ao campo que as move:
 *
 * - o fundo do destaque (`acentoFraco`) sai do destaque;
 * - as cores de estado do produto (`fosforo`, `azul`, `vermelho`) e o segundo
 *   apagado (`apagadoSecundario`) saem das superfícies. A casca as recusa
 *   quando nenhuma luminosidade serve ao fundo e ao painel juntos, e o par só
 *   diz o painel: o fundo vai pelo lado da frente.
 *
 * Os nomes são os de `tema.cores-de-estado` no contrato, e só eles.
 */
const CAMPO_DO_TOKEN = {
  fundo: 'background', painel: 'panel', texto: 'text', apagado: 'muted', acento: 'accent', borda: 'border',
  acentoFraco: 'accent',
  fosforo: 'background', azul: 'background', vermelho: 'background', apagadoSecundario: 'background',
};

const NOME_DO_TOKEN = {
  fundo: 'o fundo', painel: 'o painel', texto: 'texto', apagado: 'texto secundário', acento: 'destaque', borda: 'borda',
  acentoFraco: 'o fundo do destaque',
  fosforo: 'o fósforo do SEELE', azul: 'o azul do SEELE', vermelho: 'o vermelho do SEELE',
  apagadoSecundario: 'o segundo tom de texto secundário do SEELE',
};

const numeroDito = n => String(Number(n)).replace('.', ',');

/** Um par recusado em palavras: «texto sobre o fundo dá 2,1:1, e precisa de 4,5:1». */
const fraseDoPar = ({ frente, fundo, razao, piso }) =>
  `${NOME_DO_TOKEN[frente] ?? frente} sobre ${NOME_DO_TOKEN[fundo] ?? fundo} dá ${numeroDito(razao)}:1, `
  + `e precisa de ${numeroDito(piso)}:1`;

/** Os pares recusados como `erros` por campo: cada lado no seu. */
function errosDosPares(pares) {
  const erros = {};
  for (const par of pares) {
    for (const lado of [par.frente, par.fundo]) {
      const campo = CAMPO_DO_TOKEN[lado];
      if (campo && !(campo in erros)) erros[campo] = fraseDoPar(par);
    }
  }
  return erros;
}

// ------------------------------------------------------------- o estado

/** O que o servidor disse por último (`view`), com `canEdit`. */
let ultimo = null;
/** O que está sendo editado, ou nada. Separado do que o servidor diz. */
let rascunho = null;
/** A prévia está ligada? Desligá-la mostra o tema publicado e guarda o rascunho. */
let previaLigada = true;
/** O produto tem uma prévia deste MOD de pé? */
let previaAplicada = false;
/** A aba aberta na página. */
let abaAberta = 'cores';
/** O punho do diálogo. */
let tela = null;
/** A entrada de navegação: `{ handle, podeEditar }`. */
let aEntrada = null;
/** A última recusa da entrada que foi dita, para não repeti-la. */
let entradaRecusada = '';
/** O recado da página: uma recusa, ou outra pessoa que publicou. */
let aviso = '';
/** O recado é uma recusa? (Outra pessoa publicando é só informação.) */
let avisoEErro = false;
/** Os pares que o produto recusou na última prévia, ou nada. Barra publicar. */
let recusaDaPrevia = null;
/** Por que a primeira consulta falhou, para a página dizer e oferecer de novo. */
let falhaAoCarregar = '';
/** O pedido de escrita na rede — `'gravar'` ou `'restaurar'` —, ou nada. */
let escrevendo = '';
/** A maior revisão avisada enquanto uma escrita estava na rede. */
let avisoPendente = -1;
/** O último evento `tema`: o que o produto fez, e não o que se supõe. */
let desfecho = null;
/** As chaves com erro na página, para limpá-las na próxima mudança. */
let comErro = false;
/** O que atravessou a ponte por último, para não mandar a mesma página. */
let montado = null;
let sujaMontada = null;

/** O tema que a tela mostra: o rascunho, se há um; senão, o do servidor. */
const emEdicao = () => rascunho ?? ultimo?.theme ?? null;
const mudou = () => rascunho !== null && JSON.stringify(rascunho) !== JSON.stringify(ultimo?.theme);
const podeEditar = () => ultimo?.canEdit === true;

/**
 * O rascunho levado para cima de uma revisão que outra pessoa publicou: o que
 * esta pessoa não tocou passa a ser o da revisão nova, e o que ela tocou
 * continua dela.
 */
function sobreARevisaoNova(meu, base, novo) {
  const resultado = { ...novo };
  for (const chave of Object.keys(meu)) {
    if (meu[chave] !== base?.[chave]) resultado[chave] = meu[chave];
  }
  return resultado;
}

/** Guarda o que o servidor disse, levando o rascunho junto se a revisão andou. */
function guardarEstado(estado) {
  // Só para a frente: uma resposta atrasada não é outra pessoa publicando.
  if (rascunho && ultimo && estado.revision > ultimo.revision) {
    rascunho = sobreARevisaoNova(rascunho, ultimo.theme, estado.theme);
    aviso = 'Outra pessoa publicou a revisão ' + estado.revision + ' enquanto você editava. '
      + 'O que você não tinha mudado passou a ser o dela; o que você mudou continua seu.';
    avisoEErro = false;
  }
  ultimo = estado;
}

// ------------------------------------------------------------ as amostras

/** Uma amostra de cor: o quadrado na cor, e a borda do tema em vigor. */
const amostraDeCor = (valor, tamanho = 28) => caixa([], {
  largura: tamanho,
  altura: tamanho,
  fundo: valor,
  borda: { largura: 1, cor: { tema: 'borda' } },
  raio: 4,
}, { nomeAcessivel: 'Amostra de cor ' + valor });

/**
 * Como a conversa vai ficar: um pedaço de tela desenhado com o tema escolhido.
 *
 * **As cores daqui são literais, e de propósito**: elas são o rascunho, e não
 * o tema em vigor. Todo o resto da página cita o tema (`{ tema: … }`).
 */
function aAmostraDaConversa(tema) {
  const raio = Number(tema.radius) || 0;
  return caixa([
    caixa([
      caixa([], { largura: 28, altura: 28, raio, fundo: tema.accent }),
      pilha([
        caixa(['Alguém'], { cor: tema.accent, peso: 'forte', corpo: 13 }),
        caixa(['Assim fica uma mensagem neste servidor.'], { cor: tema.text, corpo: 13 }),
        caixa(['há 2 minutos'], { cor: tema.muted, corpo: 11 }),
      ], { intervalo: 2, crescer: 1 }),
    ], { direcao: 'linha', intervalo: 10, alinhar: 'inicio' }),
    caixa([
      caixa(['Principal'], {
        cor: tema.accent, borda: { largura: 1, cor: tema.accent }, preenchimento: 6, raio, corpo: 12,
      }),
      caixa(['Secundário'], {
        cor: tema.muted, borda: { largura: 1, cor: tema.border }, preenchimento: 6, raio, corpo: 12,
      }),
    ], { direcao: 'linha', intervalo: 8, quebra: 'sim' }),
  ], {
    fundo: tema.panel,
    borda: { largura: 1, cor: tema.border },
    preenchimento: 14,
    intervalo: 12,
    raio,
    ...(tema.glow ? { sombra: { x: 0, y: 0, desfoque: 12, cor: tema.accent + '66' } } : {}),
  }, { nomeAcessivel: 'Amostra da conversa' });
}

// ------------------------------------------------------- os textos da página

/** Texto de apoio: menor, no tom secundário do tema em vigor. */
const nota = dentro => caixa([dentro], { corpo: 12, entrelinha: 1.45, cor: { tema: 'apagado' }, larguraMaxima: 640 });

/**
 * Um recado na página: uma recusa, ou outra pessoa que publicou.
 *
 * O tema do produto só deixa citar seis cores, e nenhuma é a de erro: o
 * destaque, na borda e no texto, é o que separa a recusa do resto. A palavra
 * vem junto, para não depender só da cor.
 */
const recado = (dentro, tipo = 'info') => caixa([dentro], {
  corpo: 12,
  entrelinha: 1.45,
  preenchimento: 12,
  raio: 8,
  fundo: { tema: 'painel' },
  borda: { largura: 1, cor: { tema: tipo === 'erro' ? 'acento' : 'borda' } },
  cor: { tema: tipo === 'erro' ? 'acento' : 'texto' },
}, { nomeAcessivel: tipo === 'erro' ? 'Erro' : 'Aviso' });

/** O selo de estado: «Publicado», «Desligado», «Rascunho». */
const selo = (dentro, forte = false) => distintivo([dentro], {
  borda: { largura: 1, cor: { tema: forte ? 'acento' : 'borda' } },
  cor: { tema: forte ? 'acento' : 'apagado' },
  corpo: 11,
  peso: 'forte',
});

/**
 * A linha de situação, no alto: o que vale agora, numa frase, e o selo.
 * Antes, o estado do tema era uma frase solta no meio da página.
 */
const situacao = (titulo, explicacao, seloDela) => caixa([
  pilha([
    caixa([titulo], { familia: 'sans', peso: 'forte', corpo: 15, cor: { tema: 'texto' } }),
    nota(explicacao),
  ], { intervalo: 4, crescer: 1, base: 0, larguraMinima: 220 }),
  ...(seloDela ? [seloDela] : []),
], { direcao: 'linha', alinhar: 'inicio', distribuir: 'entre', intervalo: 12, quebra: 'sim' });

// -------------------------------------------------------------- a página

/** O valor gravado de um campo, como o controle o mostra. */
const inicialDe = chave => {
  const t = ultimo?.theme ?? {};
  if (chave === 'radius') return String(t.radius ?? 0);
  if (chave === 'glow') return t.glow ? 'sim' : 'nao';
  return String(t[chave] ?? '');
};

function aAbaDeCores(tema) {
  return [
    nota('Texto, texto secundário e destaque precisam de contraste de 4,5:1 sobre o fundo e sobre o painel. '
      + 'A amostra mostra cada mudança.'),
    // Duas colunas num diálogo largo; uma, num contêiner estreito (o celular).
    grade(CORES.map(([chave, rotulo]) => cor(chave, rotulo, tema[chave], { inicial: inicialDe(chave) })),
      { intervalo: 20 }, { classe: 'duas-colunas' }),
  ];
}

function aAbaDeForma(tema) {
  return [
    nota('Espaçamento, tipo de letra e cantos. O padrão do SEELE é canto reto e sem brilho. '
      + 'A densidade vale também para o que os mods desenham.'),
    grade([
      escolha('density', 'Densidade', tema.density, DENSIDADES, { inicial: inicialDe('density') }),
      escolha('font', 'Tipo de letra', tema.font, FONTES, { inicial: inicialDe('font') }),
      escolha('radius', 'Cantos', String(tema.radius ?? 0), RAIOS, { inicial: inicialDe('radius') }),
      escolha('glow', 'Brilho', tema.glow ? 'sim' : 'nao', BRILHOS, { inicial: inicialDe('glow') }),
    ], { intervalo: 20 }, { classe: 'duas-colunas' }),
  ];
}

function aAbaDePresets(tema) {
  return [
    nota('Pontos de partida: um conjunto preenche as cores e a forma, e tudo continua editável.'),
    grade(PRESETS.map(preset => {
      const emUso = eOMesmoConjunto(preset, tema);
      return caixa([
        caixa([preset.nome], { familia: 'sans', peso: 'forte', corpo: 14 }),
        caixa(CORES.map(([chave]) => amostraDeCor(preset.tema[chave], 18)),
          { direcao: 'linha', intervalo: 4, quebra: 'sim' }),
        aAmostraDaConversa(preset.tema),
        acoes([botao('preset-' + preset.id, emUso ? 'Em uso' : 'Usar este', emUso)]),
      ], {
        intervalo: 10,
        preenchimento: 14,
        borda: { largura: 1, cor: { tema: emUso ? 'acento' : 'borda' } },
        raio: 10,
      });
    }), { intervalo: 12 }, { classe: 'presets' }),
  ];
}

/** Este conjunto já é o que está escolhido? Só as chaves que ele define. */
const eOMesmoConjunto = (preset, tema) =>
  Object.keys(preset.tema).every(chave => preset.tema[chave] === tema?.[chave]);

/**
 * As classes da página: o que muda quando a superfície aperta.
 *
 * **As colunas moram na classe, e não no estilo do nó.** O estilo do nó vira
 * estilo em linha no produto, e estilo em linha vence a consulta de contêiner:
 * com `colunas: 2` no nó, o celular a 390 px ficava com duas colunas de cores
 * e três cartões de conjunto espremidos, uma palavra por linha.
 */
const CLASSES_DA_PAGINA = {
  'duas-colunas': {
    base: { colunas: 2 },
    consultas: [{ ateLargura: 560, estilo: { colunas: 1 } }],
  },
  presets: {
    base: { colunas: 3 },
    consultas: [
      { ateLargura: 900, estilo: { colunas: 2 } },
      { ateLargura: 560, estilo: { colunas: 1 } },
    ],
  },
};

/** O que o servidor disse sobre a redeclaração do tema depois da subida. */
function aDeclaracao() {
  const erro = ultimo?.declaracao?.erro;
  if (!erro) return [];
  const porque = erro === 'tema-de-outro-mod'
    ? 'a aparência deste servidor é de outro mod. Quem administra escolhe qual na gestão de mods'
    : 'o SEELE recusou (' + erro + '). Ajuste e publique de novo';
  return [recado('O tema publicado não está valendo: ' + porque + '.', 'erro')];
}

/** O aviso de que a aparência não carregou, com o que fazer. */
function aFalha() {
  return [
    situacao('Não deu para carregar a aparência do servidor', falhaAoCarregar),
    acoes([botao('tentar', 'Tentar de novo', false, { variante: 'primaria' })]),
  ];
}

/**
 * O produto disse que aplicou o tema publicado nesta sessão (evento `tema`)?
 * Vai junto da frase da situação, e não solto na página.
 */
const aplicadoAqui = () => Boolean(desfecho) && !desfecho.previa && !['nativo', 'recusado'].includes(desfecho.estado);
const eAplicado = () => (aplicadoAqui() ? ' Aplicado nesta sessão.' : '');

/** O tema já é o padrão, desligado? Restaurar não mudaria nada. */
const jaEOPadrao = () => !ultimo?.enabled && !mudou() && eOMesmoConjunto(PRESETS[0], ultimo?.theme);

/** A situação de quem edita: o que vale para todos, e o que é só rascunho. */
function aSituacaoDeQuemEdita() {
  if (mudou()) {
    return situacao('Mudanças não publicadas',
      previaLigada
        ? 'Só você vê a prévia, nesta sessão. Publique para valer para todo mundo.'
        : 'A prévia está desligada: você vê o tema publicado, e o rascunho fica guardado.',
      selo('Rascunho', true));
  }
  if (ultimo.enabled) {
    return situacao('Tema do servidor ligado',
      'Todo mundo neste servidor vê este tema. Revisão ' + ultimo.revision + '.' + eAplicado(),
      selo('Publicado'));
  }
  return situacao('Tema do servidor desligado',
    'Quem entra vê a aparência padrão do SEELE. Publicar liga este tema para todo mundo.',
    selo('Desligado'));
}

function aPagina() {
  if (!ultimo) return falhaAoCarregar ? aFalha() : [nota('Carregando a aparência do servidor…')];
  const tema = emEdicao();

  // **Quem não tem a permissão recebe o tema, e não um formulário.**
  if (!podeEditar()) {
    return [
      situacao('Tema deste servidor',
        ultimo.enabled
          ? 'Todo mundo aqui vê este tema enquanto está no servidor.' + eAplicado()
          : 'Este servidor usa a aparência padrão do SEELE. A sua aparência pessoal continua valendo.',
        selo(ultimo.enabled ? 'Ligado' : 'Desligado')),
      // A amostra de um tema desligado mostraria cores que ninguém vê.
      ...(ultimo.enabled ? [aAmostraDaConversa(ultimo.theme)] : []),
      ...oResultadoDaAplicacao(),
      // A revisão 0 é a de um servidor onde ninguém publicou: não diz nada.
      nota((ultimo.revision > 0 ? 'Revisão ' + ultimo.revision + '. ' : '')
        + 'Para mudar, é preciso a permissão «Mudar a aparência do servidor», que quem administra concede por cargo.'),
    ];
  }

  // **Publicar também é ligar**: com o tema desligado, o que está guardado não
  // está em vigor, e dizer «Publicado» sobre ele seria dizer o contrário.
  const publicavel = mudou() || !ultimo.enabled;
  // Uma prévia recusada não vai ao servidor: os campos dizem o porquê.
  const barrado = Boolean(recusaDaPrevia);

  return [
    aSituacaoDeQuemEdita(),
    ...aDeclaracao(),
    ...(aviso ? [recado(aviso, avisoEErro ? 'erro' : 'info')] : []),
    ...(barrado ? [recado('O SEELE não aceita esta combinação: ' + recusaDaPrevia.map(fraseDoPar).join('; ')
      + '. Ajuste os campos marcados para publicar.', 'erro')] : []),
    ...oResultadoDaAplicacao(),

    pilha([
      aAmostraDaConversa(tema),
      caixa([
        // **Ver ou não a prévia não é alteração**: o inicial é o próprio valor.
        // Sem ele, o produto compara com o da primeira montagem, e desligar a
        // prévia faria fechar perguntar «fechar sem gravar?» por nada.
        interruptor('previa', 'Prévia na minha sessão', previaLigada, { inicial: previaLigada }),
        nota(previaLigada
          ? 'O que você escolher aparece só para você até publicar.'
          : 'Você vê o tema publicado, e não o que está editando.'),
      ], { direcao: 'linha', alinhar: 'centro', intervalo: 12, quebra: 'sim' }),
    ], { intervalo: 12 }),

    // **Só o conteúdo da aba aberta atravessa a ponte**: as três juntas não
    // cabiam numa mensagem de 12 KiB.
    abas('aba', abaAberta, [
      aba('cores', 'Cores', abaAberta === 'cores' ? aAbaDeCores(tema) : []),
      aba('forma', 'Forma', abaAberta === 'forma' ? aAbaDeForma(tema) : []),
      aba('presets', 'Conjuntos', abaAberta === 'presets' ? aAbaDePresets(tema) : []),
    ]),

    acoes([
      // O produto pergunta com as palavras dele, e o `botao` só chega depois
      // do sim.
      botao('restaurar', 'Restaurar padrão', Boolean(escrevendo) || jaEOPadrao(), {
        variante: 'discreta',
        confirmar: 'O tema volta ao padrão do SEELE e fica desligado para todo mundo neste servidor.',
        ...(escrevendo === 'restaurar' ? { emProgresso: true } : {}),
      }),
      espaco(),
      botao('descartar', 'Descartar', !mudou() || Boolean(escrevendo), { variante: 'discreta' }),
      botao('gravar', publicavel ? 'Publicar para todos' : 'Publicado', !publicavel || barrado || Boolean(escrevendo),
        { variante: 'primaria', ...(escrevendo === 'gravar' ? { emProgresso: true } : {}) }),
    ], true),
  ];
}

/**
 * O que o produto **fez**, pelo último evento `tema`: aplicado, recusado com
 * os pares, ou o desenho do SEELE por escolha de quem vê. Nada aqui é suposto.
 *
 * A prévia aplicada não se repete aqui: o selo «Prévia» é do produto, e a
 * situação no alto já a diz.
 */
function oResultadoDaAplicacao() {
  if (!desfecho) return [];
  if (desfecho.estado === 'nativo') {
    return [recado('Nesta máquina, este servidor aparece com o desenho do SEELE: é a escolha feita em '
      + 'Configurações › Mods.')];
  }
  if (desfecho.estado === 'recusado') {
    // A recusa da prévia já está no recado de cima, com os campos marcados.
    if (desfecho.previa && recusaDaPrevia) return [];
    return [recado('O SEELE recusou ' + (desfecho.previa ? 'a prévia' : 'o tema publicado') + ' nesta sessão: '
      + (desfecho.pares ?? []).map(fraseDoPar).join('; ') + '.', 'erro')];
  }
  // Aplicado: a situação no alto já o diz (`eAplicado`).
  return [];
}

// --------------------------------------------------------- montar a página

/** Manda a página só quando ela mudou; a sujeira, só quando muda. */
async function montarAPagina() {
  const alvo = tela;
  if (!alvo) return;
  const arvore = aPagina();
  const assinatura = JSON.stringify(arvore);
  if (assinatura !== montado) {
    await alvo.montar(arvore);
    montado = assinatura;
  }
  // **Suja é o que o MOD sabe**, além do que os campos mostram: o produto só vê
  // os campos da aba aberta, e um rascunho pode estar em outra.
  const suja = mudou();
  if (suja !== sujaMontada) {
    await alvo.suja(suja);
    sujaMontada = suja;
  }
}

const repintar = agruparAtualizacoes(() => montarAPagina());

/**
 * Põe os erros nos campos, na aba deles. O produto só marca o que está montado,
 * e recusa uma chave que não é de um campo à vista.
 */
async function marcarErros(erros) {
  if (!tela) return;
  const chaves = Object.keys(erros ?? {});
  const daAba = Object.keys(CAMPOS_DA_ABA).find(a => chaves.some(k => CAMPOS_DA_ABA[a].includes(k)));
  if (daAba && daAba !== abaAberta) {
    abaAberta = daAba;
    await repintar();
  }
  const aqui = Object.fromEntries(Object.entries(erros ?? {}).filter(([k]) => CAMPOS_DA_ABA[abaAberta]?.includes(k)));
  if (!Object.keys(aqui).length) return;
  comErro = true;
  await tela.formulario.erros(aqui);
}

async function limparErros() {
  if (!comErro || !tela) return;
  comErro = false;
  await tela.formulario.erros({});
}

// ---------------------------------------------------------------- a prévia

/** Tira a prévia deste MOD, se há uma. */
async function tirarPrevia() {
  recusaDaPrevia = null;
  if (!previaAplicada) return;
  previaAplicada = false;
  await SeeleUI.tema(null, { previa: true });
}

/**
 * Pede a prévia do rascunho ao produto, e devolve a recusa dele, se houver.
 *
 * A casca confere o que o servidor do ESTILO não confere — as cores de estado
 * que o produto deriva, por exemplo —, e uma recusa dela vai aos campos.
 */
async function pedirPrevia(tema) {
  try {
    await SeeleUI.tema(paraOProduto(tema), { previa: true, superficie: ID });
    previaAplicada = true;
    recusaDaPrevia = null;
    return null;
  } catch (falha) {
    if (falha?.erro === 'contraste' && Array.isArray(falha.pares)) {
      recusaDaPrevia = falha.pares;
      await marcarErros(errosDosPares(falha.pares));
      return falha.pares;
    }
    throw falha;
  }
}

/** A prévia que esta sessão deve ver agora: o rascunho, ou nenhuma. */
async function acertarAPrevia() {
  if (!tela || !podeEditar()) return;
  if (previaLigada && mudou()) await pedirPrevia(rascunho);
  else await tirarPrevia();
}

// ------------------------------------------------------- abrir e gravar

async function consultar() {
  guardarEstado(await request(0, { op: 'view' }));
  falhaAoCarregar = '';
  await registrarAEntrada();
}

/**
 * Consulta para a tela: a falha vira a página de erro, com «Tentar de novo»,
 * em vez de um diálogo que não abre e um aviso que some.
 */
async function consultarParaATela() {
  try {
    await consultar();
  } catch (erro) {
    const motivo = erro?.message || String(erro);
    if (ultimo) mostrarRecado('Não deu para atualizar a aparência do servidor: ' + motivo, true);
    else falhaAoCarregar = 'O servidor não respondeu à consulta (' + motivo + '). Confira a conexão e tente de novo.';
  }
}

function mostrarRecado(texto, eErro) {
  aviso = texto;
  avisoEErro = eErro;
}
const limparRecado = () => mostrarRecado('', false);

/** A entrada da navegação, fora da barra de quem não edita. */
async function registrarAEntrada() {
  const pode = podeEditar();
  if (aEntrada && aEntrada.podeEditar === pode) return;
  if (aEntrada) {
    await revogar(aEntrada.handle);
    aEntrada = null;
  }
  try {
    const { handle } = await entrada('Aparência do servidor', 'abrir-aparencia', { listarNaBarra: pode });
    aEntrada = { handle, podeEditar: pode };
    entradaRecusada = '';
  } catch (erro) {
    // **A porta recusada é dita a quem está aqui**, uma vez por motivo.
    const motivo = erro?.message || String(erro);
    if (motivo !== entradaRecusada) {
      entradaRecusada = motivo;
      void dizer('O SEELE recusou a entrada «Aparência do servidor»: ' + motivo, 'erro');
    }
  }
}

async function abrirAparencia() {
  // **Um diálogo amplo, e não uma página**: escolher tema é uma tarefa curta e
  // focada. No celular o produto o põe na tela cheia. Fechar com um rascunho
  // não publicado pergunta antes: é o produto, para toda superfície suja.
  tela ??= await dialogo(ID, 'Aparência do servidor', { tamanho: { largura: 980 } });
  await tela.classes(CLASSES_DA_PAGINA);
  await consultarParaATela();
  // Abrir monta sempre: é a única volta em que o produto pode não ter a árvore.
  montado = null;
  sujaMontada = null;
  await montarAPagina();
  await tela.mostrar();
  await acertarAPrevia();
}

async function gravar() {
  const tema = emEdicao();
  if (!tema) return;
  // **Publicar só o que a casca aceita.** O servidor guarda e manda o tema a
  // todos, e cada janela confere os pares de novo: um tema que elas recusam
  // deixaria o servidor inteiro com a aparência padrão.
  // A recusa fica no recado de cima, com os campos marcados.
  if (await pedirPrevia(tema)) return;
  limparRecado();
  try {
    const resposta = await acao(0, 'mudar-tema', { op: 'save', revision: ultimo.revision, theme: tema });
    ultimo = resposta;
    rascunho = null;
    // A situação no alto passa a dizer «Publicado»: não há recado a mais.
  } catch (falha) {
    if (falha.erros) await marcarErros(falha.erros);
    throw falha;
  } finally {
    // O tema publicado vem do servidor; a prévia não fica por cima dele.
    if (!previaLigada || !mudou()) await tirarPrevia();
  }
}

async function restaurar() {
  limparRecado();
  const resposta = await acao(0, 'mudar-tema', { op: 'reset', revision: ultimo.revision });
  ultimo = resposta;
  rascunho = null;
  await tirarPrevia();
}

/** Uma escrita de cada vez; o aviso que chega no meio espera o fim dela. */
async function escrever(qual) {
  if (escrevendo) return;
  escrevendo = qual;
  void repintar();
  try {
    await (qual === 'gravar' ? gravar() : restaurar());
  } catch (erro) {
    mostrarRecado((qual === 'gravar' ? 'Não foi publicado: ' : 'Não foi restaurado: ') + (erro.message || String(erro)), true);
  } finally {
    escrevendo = '';
  }
  if (ultimo && avisoPendente > ultimo.revision) await consultar();
  avisoPendente = -1;
  await repintar();
}

// --------------------------------------------------------------- os eventos

iniciar({
  aoComecar: consultar,

  // **O aviso da metade de servidor**, no lugar da consulta de 4 s: ele traz a
  // revisão, e a janela só pede o estado se ela andou.
  aoServidor: async carga => {
    const revisao = Number(carga?.revision);
    if (!Number.isInteger(revisao) || !ultimo || revisao <= ultimo.revision) return;
    if (escrevendo) {
      avisoPendente = Math.max(avisoPendente, revisao);
      return;
    }
    await consultar();
    await acertarAPrevia();
    await repintar();
  },

  aoEvento: async evento => {
    if (evento.nome === 'acao') {
      if (evento.acao === 'abrir-aparencia') await abrirAparencia();
      return;
    }

    // O que o produto fez com o tema: o publicado ou a prévia.
    if (evento.nome === 'tema') {
      desfecho = { estado: evento.estado, previa: evento.previa === true, pares: evento.pares ?? [] };
      await repintar();
      return;
    }

    // **DESCARTAR E FECHAR**: o produto disse que o que não foi publicado
    // «será perdido».
    if (evento.nome === 'fechar' && evento.descartou === true && evento.superficie === ID) {
      rascunho = null;
      limparRecado();
      await tirarPrevia();
      await repintar();
      return;
    }
    if (evento.nome === 'fechar' || evento.nome === 'fechar-pedido') return;

    if (evento.nome === 'aba') {
      abaAberta = evento.valor;
      await repintar();
      return;
    }

    // A prévia liga e desliga sem tocar no rascunho.
    if (evento.nome === 'marca' && evento.chave === 'previa') {
      previaLigada = evento.valor === true;
      await acertarAPrevia();
      await repintar();
      return;
    }

    if (evento.nome === 'escolha' || evento.nome === 'cor') {
      rascunho = { ...(rascunho ?? ultimo?.theme ?? {}) };
      // A escolha devolve texto, e o servidor guarda número e booleano.
      rascunho[evento.chave] =
        evento.chave === 'radius' ? Number(evento.valor) || 0
          : evento.chave === 'glow' ? evento.valor === 'sim'
            : evento.valor;
      limparRecado();
      recusaDaPrevia = null;
      await limparErros();
      await acertarAPrevia();
      await repintar();
      return;
    }

    if (evento.nome !== 'botao') return;

    if (evento.chave.startsWith('preset-')) {
      const preset = PRESETS.find(p => p.id === evento.chave.slice('preset-'.length));
      if (!preset) return;
      rascunho = { ...(ultimo?.theme ?? {}), ...preset.tema };
      limparRecado();
      recusaDaPrevia = null;
      await limparErros();
      await acertarAPrevia();
      await repintar();
      return;
    }

    if (evento.chave === 'descartar') {
      rascunho = null;
      limparRecado();
      await limparErros();
      await tirarPrevia();
      await repintar();
      return;
    }

    if (evento.chave === 'tentar') {
      await consultarParaATela();
      await acertarAPrevia();
      await repintar();
      return;
    }

    if (evento.chave === 'gravar' || evento.chave === 'restaurar') await escrever(evento.chave);
  },
});

})();
