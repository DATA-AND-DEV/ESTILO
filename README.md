# SEELE MOD ESTILO — 5.0.1

Requer **API de MOD 7**, e roda no **Servidor 2.0** (app 0.17 em diante; o app 2.0.2 aceita as APIs 8, 7 e 6). A linha do Servidor 1.0 (app 0.16) tem a 4.0.0, na API 6, e a do Servidor 0.15 tem a 3.1.1, na API 4. A 5.0.0 declara a permissão «Mudar a aparência do servidor» (`mudar-tema`): publicar e restaurar vão por `SeeleMods.acao`, e a metade de servidor só os executa quando o `contexto.acao` escrito pelo servidor é essa ação. **O que continua por `request`:** só a leitura (`view`), que qualquer pessoa pode fazer; as duas mutações (`save` e `reset`) são da ação. O contrato é o `api/v7.json`.

> **Esta variante é da API 7, e não é a API 6 migrada.** Ela só roda no app 0.17 (Servidor 2.0): a 0.16 a recusa. A 4.0.0 (API 6) segue sendo a do app 0.16 e **não ganha** a ação. Atualizar da 4.0.0 para a 5.0.0 mantém o quintal (o tema, a revisão e se está ligado); o que muda é que publicar e restaurar só valem pela ação, e um pedido comum que imite a escrita é negado pelo servidor. O cliente roda no executor de MODs do SEELE, sem acesso ao documento: ele declara o que quer ver e o produto monta.

## O que ele faz

Quem administra o servidor escolhe a aparência dele, e quem entra a recebe na própria sessão.

- **O tema é do servidor.** O manifesto declara `"tema": true`, a porta que o SEELE mostra no aceite. Ao publicar, a metade de servidor declara o tema com `mundo.tema`; o servidor o guarda e o manda a quem conecta, e o SEELE o aplica antes de desenhar a sessão. Quem entra recebe o tema sem abrir o ESTILO.
- **Uma entrada «Aparência do servidor»** na navegação abre um diálogo com a situação do tema no alto (ligado, desligado ou rascunho), a amostra de uma conversa, as seis cores em seletores, a forma (densidade, tipo de letra, cantos e brilho) e três conjuntos prontos. Para quem não administra, a entrada fica fora da barra (`listarNaBarra: false`) e o diálogo só mostra o tema em vigor, sem controles.
- **Prévia antes de publicar.** O que quem administra escolhe aparece só na sessão dela, com o selo de prévia do SEELE, até «Publicar para todos». Desligar «Prévia na minha sessão» volta ao tema publicado sem perder o rascunho; «Descartar», ou fechar descartando, volta ao que o servidor tem. Uma prévia que o SEELE recusa desliga «Publicar para todos» e diz o par no alto, com os campos marcados.
- **«Restaurar padrão»** pede confirmação, grava a aparência padrão e desliga o tema compartilhado. Fica desligado quando o tema já é o padrão, desligado.
- **Sem consulta em laço.** Quem grava faz a metade de servidor avisar as janelas (`mundo.avisar`), e cada uma consulta de novo só então: quem está com o diálogo aberto vê a revisão nova.

O tema vai ao SEELE com estes nomes:

| Campo salvo | Nome no tema do SEELE |
| --- | --- |
| background | fundo |
| panel | painel |
| text | texto |
| muted | apagado |
| accent | acento |
| border | borda |
| density | densidade (`compacta`, `confortavel`) |
| font | fonte (`mono`, `sans`) |
| radius | arredondamento (inteiro de 0 a 24) |
| glow | brilho (sim ou não) |
| — | modo (`claro` ou `escuro`), derivado do fundo |

O modo não é escolha: ele segue o fundo pela conta do SEELE, e o SEELE recusa um modo que discorda dele.

## O que é conferido, e onde

- **A metade de servidor** guarda o tema, a revisão e a autorização: só quem administra grava, e o texto, o texto apagado e o destaque precisam de 4,5:1 sobre o fundo e sobre o painel. O SEELE pede 3:1 para o apagado; o ESTILO mantém os 4,5:1 que exige desde a 1.0.0. Em servidor novo, o tema começa desligado.
- **O servidor do SEELE** confere a forma (`mundo.tema`): os nomes, as cores `#rrggbb`, os intervalos e o modo. A recusa volta ao campo dela.
- **Cada janela** confere o contraste, inclusive o dos tons que o SEELE deriva do tema, como o destaque fraco e as cores de estado. Por isso o ESTILO só publica o que passou pela prévia: um tema que as janelas recusassem deixaria o servidor inteiro com a aparência padrão. A recusa da prévia diz o par e a razão, e marca os campos, na aba deles.

O que o SEELE fez com o tema chega ao diálogo: aplicado, recusado com os pares, ou o desenho do SEELE, quando quem usa a máquina escolheu que o SEELE desenha a aparência (CONFIGURAÇÕES › MODS).

**Um tema por servidor.** Se outro MOD de tema é o escolhido, publicar é recusado com «A aparência deste servidor é de outro MOD». Quem administra escolhe qual na gestão de MODs.

## A 5.0.1: a interface nova

**Só o cliente muda.** O manifesto, a API (7), a permissão, a metade de servidor e o quintal são os da 5.0.0: quem tem a 5.0.0 publicada e atualiza não perde nada, e uma janela com a 5.0.0 e outra com a 5.0.1 no mesmo servidor falam o mesmo protocolo.

- **Os textos em caixa de frase**, como o resto da interface da 2.0 («Publicar para todos», «Cores», «Texto secundário»). A caixa alta era o desenho da 0.19.
- **A situação no alto**: o que vale agora para todo mundo, numa frase, e um selo («Publicado», «Desligado», «Rascunho»). Antes, o estado do tema era uma frase solta no meio da página.
- **Os estados que faltavam**: a consulta que falha ao abrir mostra o erro e «Tentar de novo», em vez de um diálogo que não abria; a prévia recusada barra publicar e diz o par no alto; restaurar o que já é o padrão fica desligado; a revisão 0 não é dita.
- **Menos ruído**: sai a lista técnica «arredondamento 8 px · com brilho · …» e o recado «publicado para todo mundo» (a situação já o diz). Os recados que ficam (uma recusa, outra pessoa que publicou) vão num quadro, no alto.
- **As colunas no celular**: as grades declaravam `colunas` no estilo do nó, que o produto escreve em linha, e o estilo em linha vence a consulta de contêiner da classe. A 390 px, as cores ficavam em duas colunas e os três conjuntos espremidos, uma palavra por linha. As colunas passaram para a base da classe.
- **O laboratório volta a subir sobre a UI da 2.0** (`temOPoderPorta`, da API 8, recortado quando existe), e `ferramentas/retratos.cjs` semeia por ação (`"acao": "mudar-tema"` no passo).

## Saída do servidor

O tema é do servidor e sai com a sessão: o servidor seguinte abre com o tema dele, ou com a aparência do SEELE. A prévia sai quando o diálogo fecha, e com a sessão.

## Subida da 3.1.1 para a 4.0.0

**Maior pela API, e não pelos dados.** Mantenha o ID `seele/estilo` e os dados do servidor: o tema continua em `dados.theme`, no mesmo formato desde a 1.0.0. Não apague bancos, perfis, campanhas ou arquivos para trocar o pacote.

- O tema guardado pelo servidor é novo na API 6, e começa vazio quando o Servidor 0.15 sobe para o 1.0. O primeiro a entrar com a 4.0.0 faz a metade de servidor declarar o tema que a 3.x tinha publicado, e ele chega a todos. Até lá, o servidor abre com a aparência do SEELE.
- Um tema da 3.x pode não passar na conferência da 6. Nesse caso ele fica sem efeito para todo mundo, e o diálogo de quem administra diz o motivo: ajuste e publique de novo.
- A 4.0.0 grava em `dados.declarado` a revisão que o servidor já tem. A 3.1.1 ignora esse campo.

## Desenvolvimento e validação

```sh
npm ci
npm run build
npm run check
npm test
npx playwright install chromium
SEELE_RAIZ=/caminho/do/SEELE npm run test:ui
npm run preview
cargo run --manifest-path ferramentas/quickjs-check/Cargo.toml
```

Edite `ferramentas/interface.js` e `ferramentas/estilo.js`; o build reproduz `cliente/main.js`, autocontido e sem dependências de execução. O handler do servidor está em `servidor/main.js`.

O laboratório (`npm run preview`, e o `test:ui` que o usa) recorta o prelúdio de `crates/seele-motor/src/preludio.rs` e usa o renderer e a casca do tema de `apps/seele-app/ui`, de um checkout do SEELE na linha da API 6. Por padrão ele procura o SEELE em `../../SEELE` a partir de `ferramentas/`; defina `SEELE_RAIZ` para outro checkout, ou `SEELE_UI` para outra pasta de interface. A metade de servidor roda no mundo de mentira dos testes (`test/mundo-da-api6.cjs`), e o tema que ela declara e os avisos dela vão a todas as janelas daquele servidor. Ele oferece identidades simuladas e dados temporários, servido apenas em loopback. Use `MOD_PORT` para mudar a porta. `ferramentas/retratos.cjs` fotografa o laboratório, para comparar a aparência entre versões.

Os testes cobrem o cliente final sem DOM, o escopo de servidor, o aviso, o evento `tema`, a prévia, a recusa nos campos, a concorrência entre quem administra, a redeclaração depois da subida, as regras e a privacidade do servidor, e o contrato (`test/contrato/v6.json`, preso ao hash da cópia do SEELE). O teste em Chromium usa o pacote de distribuição, o renderer e a casca do tema do SEELE, no desktop e a 390 px: o tema pintado ao conectar, os três conjuntos na prévia, a publicação chegando a outra janela, a saída e a reconexão. O QuickJS exercita as duas metades com o prelúdio da 6. Isso não substitui homologação em duas janelas Tauri conectadas ao servidor nativo.

## Preparar o pacote

```sh
npm run build
npm run package -- /caminho/absoluto/novo/pacote
```

O destino precisa ser novo. O pacote contém somente `mod.json`, `cliente/main.js` e `servidor/main.js`. Instale os mesmos bytes no host e nos clientes pelo fluxo de MODs do SEELE, habilite no servidor de teste e reconecte para conferir o novo conjunto. Não use a raiz Git com ferramentas e dependências como pacote.

Antes da distribuição, valide instalação, hash, aceite, consulta, saída, reconexão e preservação de dados no SEELE nativo. Publicar uma nova versão requer avaliação do novo commit, atualização do catálogo e assinatura pelo indexador; mudar o código local não atualiza instalações existentes.

Referência: o contrato da API 6 está em `api/v7.json` no repositório do SEELE.
