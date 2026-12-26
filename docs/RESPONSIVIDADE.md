# Responsividade e acessibilidade da interface

## Diretriz mobile-first

Abordagem validada em 25/12/2026: projetar primeiro para celulares, ampliando a
interface em telas maiores sem perder a identidade visual do Sinalize. Em uma
plataforma de Libras, a área útil dos vídeos e a visibilidade completa dos sinais
são especialmente importantes.

- Priorizar conteúdo e mídia, com margens proporcionais à largura disponível.
- Evitar alturas e larguras rígidas que possam cortar textos ou controles.
- Preservar a proporção dos vídeos e evitar recortes de sinais.
- Dar destaque ao conteúdo principal e distinguir as atividades complementares
  por espaçamento, peso tipográfico e níveis de títulos coerentes.
- Manter controles principais com pelo menos 44 px de altura e espaço entre eles.
- Permitir quebra de texto e tags, sem rolagem horizontal da página.
- Preservar os temas e a interação por teclado; respeitar redução de movimento.

## Plano de implementação

| Tarefa | Escopo | Prioridade | Estado |
| --- | --- | --- | --- |
| RESP-01 | Flashcards: dimensões, tipografia e controles | Alta | Implementada e aprovada pelo usuário |
| RESP-02 | Cards e vídeos dos cursos | Alta | Implementada e aprovada; refinamento de hierarquia aguardando validação |
| RESP-03 | Busca do dicionário | Alta | Implementada e aprovada pelo usuário |
| RESP-04 | Margens, tabelas e links dos artigos | Média | Implementada e aprovada pelo usuário |
| RESP-05 | Modais de vídeo em orientação horizontal | Média | Implementada e aprovada pelo usuário |
| RESP-06 | Espaçamento, tipografia e alvos de toque gerais | Média | Implementada; aguardando validação visual e interativa |

## RESP-01 — Flashcards

O componente `src/shared/flashcard/Flashcard.tsx` usa uma grade com as duas faces
na mesma célula. Ambas participam do cálculo da altura, evitando recortes e saltos
ao virar um cartão. A altura depende do conteúdo, com mínimo de 524 px a partir do
breakpoint `sm` (640 px) para manter a apresentação em telas maiores.

- A margem horizontal duplicada foi removida; o cartão usa 12 px de padding
  interno em celulares e mantém 32 px em telas maiores.
- Tags quebram em múltiplas linhas e têm 12 px de espaço abaixo.
- O vídeo ocupa a largura útil, em uma área proporcional 16:10, com
  `object-contain` e `playsInline` (sem recortar a mídia).
- Texto de resposta usa 24 px em celulares, 36 px em telas maiores, quebra de
  palavras longas e altura livre.
- Alternância de idioma, resposta e navegação têm altura mínima de 44 px;
  a face oculta é `inert`, e o foco acompanha a mudança de face. O verso tem um
  botão explícito de retorno. A animação 3D é preservada, sem transição quando o
  usuário prefere movimento reduzido.

Em um viewport de 360 px, com o `PageContent` atual, a largura útil esperada do
vídeo sobe de aproximadamente 230 px para 302 px. O cálculo é estrutural, não uma
medição visual em navegador.

## RESP-02 — Cards e vídeos dos cursos

O componente `src/shared/module-index/ModuleDetails.tsx` passa a ser o card de
módulo tanto em `/cursos` quanto ao final de uma aula. O layout de navegação das
demais páginas permanece inalterado.

- Cards em uma coluna, com largura fluida, limite de 768 px e espaçamento interno
  de 12 px no celular e 24 px a partir de 640 px. Cabeçalho compacto com ícone,
  badge no fluxo do documento, título e duração, sem margens negativas.
- O novo componente `src/shared/course-video/CourseVideo.tsx` é compartilhado
  entre os vídeos introdutórios e as videoaulas. Reserva uma área 16:9, usa
  `object-contain` e reprodução inline, com controles nativos; não recorta
  os sinais e não depende de largura fixa. A videoaula tem limite de 896 px
  para evitar que ocupe toda a largura em monitores grandes.
- Cada aula tem um link visível de largura útil do card, com altura mínima de
  44 px, texto que pode quebrar e 8 px de separação. Ao estudar, a aula atual
  é destacada visualmente, rotulada e identificada por `aria-current="page"`.
- As URLs das aulas, a ordem do conteúdo, os temas e o comportamento dos
  flashcards foram preservados. Os modais explicativos ficam para RESP-05.

Validação automatizada: `npm run build`, `npm run check:ssg` e `npm run lint`.
O teste SSG verifica os dois cards de cursos e todas as oito aulas, incluindo
URLs, estado atual, classes de largura e espaçamento, proporção, controles, reprodução
inline e área mínima de toque. A validação geométrica em navegador permanece
pendente, pois o ambiente de execução bloqueou a inicialização dos navegadores Chrome e Firefox e a
abertura da porta do servidor de preview.

Para validar visualmente, abrir `/cursos` e
`/aulas?modulo=1&video=104` (título de aula longo), além de
`/aulas?modulo=2&video=108`:

- [ ] Cards em uma coluna, com largura uniforme, sem rolagem horizontal.
- [ ] Vídeos sem cortes ou extravasamento; controles nativos em toque e
  reprodução inline, inclusive na orientação horizontal.
- [ ] Links de aula legíveis e fáceis de tocar, inclusive quando quebram linha.
- [ ] Destinos corretos e identificação da aula atual ao final da videoaula.
- [ ] Temas claro e escuro, navegação por teclado e convivência com VLibras.

### Refinamento — Hierarquia da videoaula e da prática

Após a aprovação visual dos cards e vídeos dos cursos pelo usuário, foi
identificada uma oportunidade de melhorar a separação entre a videoaula e os
flashcards em `/aulas`. O refinamento de espaçamento e tipografia, relacionado
também à RESP-06, foi antecipado para este ponto do plano.

- O título da aula permanece em destaque (24 px no celular, 30 px em telas
  maiores, negrito e cor da marca).
- A atividade ganha uma seção própria, identificada pelo título de nível
  `h3` “Pratique com os cartões de estudo”, em 18/20 px, semibold e cor de
  texto neutra. Comunica a ação sem competir com o título da aula.
- Entre o vídeo e a atividade, uma linha divisória no tema ativo e margens
  de 32/40 px acima e padding de 20/24 px abaixo da linha criam uma transição
  visual perceptível, sem modificar a mídia ou a interação dos cartões.

O teste SSG verifica a separação, a ordem das seções e a hierarquia dos
títulos em todas as aulas. Validar visualmente o espaçamento em celulares e
tablets nos dois temas, em particular em `/aulas?modulo=2&video=108`.

### Carregamento de vídeos

Durante a RESP-02, a aula 108 e o primeiro flashcard apresentaram falhas de
reprodução incorporada no Firefox. O usuário confirmou que as versões
reorganizadas com FFmpeg, publicadas sob novas chaves, funcionaram. Ao voltar
à chave 108.mp4, o erro reapareceu; a aula mantém o ID público 108 e usa o
arquivo 401.mp4 pela propriedade opcional `videoFilename`.
O diagnóstico completo, as evidências, as limitações da conclusão e o procedimento
preventivo estão no [guia de preparação e diagnóstico de vídeos](VIDEOS.md).

Permanecem as medidas preventivas implementadas durante a investigação:

- Videoaulas mantêm autoplay, controles e `preload="metadata"`.
- Flashcards declaram `preload="metadata"`.
- A introdução do módulo no final da aula começa com `preload="none"`.
  Próxima da área visível (120 px), a introdução passa a usar metadados via
  `IntersectionObserver`; em `/cursos`, mantém o comportamento anterior.
- `src/shared/media/reportVideoError.ts` registra falhas de mídia no console
  local, sem enviar dados a terceiros.

Essas mudanças ajudam a controlar o pré-carregamento e diagnosticar falhas,
mas não foram suficientes para resolver o incidente. Os testes SSG conferem
a estrutura e os atributos dos players; a validação real da reprodução precisa
acontecer no navegador.

## RESP-03 — Busca do dicionário

Implementada em 25/12/2026 na rota `/dicionario`, preservando a integração com
VLibras e a consulta ao mapa de vídeos do Acessibilidade Brasil. Aprovada pelo
usuário em 26/12/2026.

- O painel da busca e dos resultados usa largura fluida com limite de 512 px,
  alinhamento comum e espaçamento de 16/24 px. A altura mínima de um viewport
  foi removida, evitando espaço vazio antes dos recursos complementares.
- O campo e o botão de busca ficam empilhados abaixo de 640 px; em telas
  maiores, compartilham a mesma linha, sem impor uma largura mínima ao campo.
  O card usa padding de 12/24 px; os controles têm altura mínima de 44 px e
  o campo usa fonte de 16 px e teclado móvel com ação de pesquisa.
- O botão tem o texto “Buscar”, além do ícone, e o campo sugere “Olá”, palavra
  disponível no mapa do dicionário. O formulário aceita submissão
  pelo teclado e o clique confirmado continua tratado na fase de captura
  para conviver com o VLibras. Não executa busca ao tocar antes de terminar
  um gesto de rolagem. O erro de campo vazio está associado ao input e é
  anunciado por leitores de tela.
- Palavras longas podem quebrar linha no resultado, inclusive sem espaços.
  Os avisos de carregamento/indisponibilidade ficam fora da área de proporção
  fixa do vídeo e são anunciados em uma região de status. Enquanto o mapa
  está carregando, não se apresenta a palavra como indisponível.
- A mídia usa uma área 16:9 fluida com `object-contain`, sem recortar sinais.
  Autoplay silencioso, loop e `playsInline` são preservados; controles nativos
  permitem pausar e retomar a reprodução. Uma nova palavra reinicia o estado
  de mídia do resultado. A normalização de maiúsculas e acentos e o fallback
  do sufixo `1` continuam funcionando.

Validação automatizada: `npm run build`, `npm run check:ssg` e `npm run lint`
concluídos com sucesso. O teste SSG confere o formulário pré-renderizado e
renderiza os componentes de resultado com uma palavra longa, consulta direta,
fallback de sufixo, mapa em carregamento e palavra não cadastrada. Conferência
visual e interativa não realizada: a abertura da porta do Vite foi bloqueada
pelo ambiente de execução (`EPERM`).

Para validar em `/dicionario`, nos dois temas e em celulares/tablets:

- [ ] Campo e botão sem extravasamento em 320, 360 e 390 px; em 640/768 px,
  busca em linha e painel centralizado. Conferir também zoom e texto ampliado.
- [ ] Tela inicial sem espaço vazio excessivo antes do card do Dicionário INES.
- [ ] Pesquisar `Olá`, `ola` e `obrigado` (fallback `obrigado1`), por toque, clique,
  Enter e teclado virtual; ativar o VLibras e repetir a busca.
- [ ] Testar palavra vazia, palavra inexistente e uma cadeia longa sem espaços;
  conferir os avisos e a ausência de rolagem horizontal.
- [ ] Pesquisar palavras consecutivas, pausar/retomar a mídia e confirmar a
  visibilidade integral do sinal nos dois temas e em orientação horizontal.

## RESP-04 — Margens, tabelas e links dos artigos

Implementada em 26/12/2026 na leitura dos artigos (`/artigos/<slug>`). A
listagem mantém os cards de largura uniforme, bordas, espaçamento de 12 px
e transições anteriormente aprovados. Na implementação inicial, o conteúdo editorial foi preservado;
apenas o link inicial de retorno passou a ser renderizado pela interface.
Posteriormente, o artigo Estratégias para Aprender Libras recebeu a revisão
editorial aprovada, documentada em [Investigação editorial](REVISAO_ESTRATEGIAS_LIBRAS.md).
A implementação de responsividade foi aprovada pelo usuário em 26/12/2026.

- `ReadArticle.tsx` usa uma coluna central de largura fluida, limitada a
  52 rem (832 px com fonte raiz de 16 px), com margens internas de 16 px em
  celulares, 24 px a partir de 640 px e 32 px a partir de 1024 px.
  O corpo usa a tipografia de leitura base (16 px) e passa à versão grande
  (18 px) em telas maiores. Os títulos mantêm hierarquia e quebram linha.
  Em 320 px, a largura interna esperada é 288 px, ante 224 px com o layout
  anterior (`90vw` menos 64 px); cálculo estrutural, não medição em navegador.
- `ArticleMarkdown.tsx` encapsula cada tabela GFM em uma região rotulada,
  navegável por teclado, com rolagem horizontal local. O cabeçalho e o conteúdo
  preservam a semântica de tabela e alinhamento das colunas. Células têm
  padding confortável, largura mínima de 8 rem e quebra de texto; a indicação
  de rolagem só aparece quando a região realmente extravasa (medida com
  `ResizeObserver`). A página não precisa rolar lateralmente para ler uma tabela.
- Links no corpo permanecem sublinhados e URLs longas podem quebrar. Links
  internos relativos à raiz usam `Link` do React Router, preservando as queries
  das aulas e a política de rolagem/histórico do Sinalize. Referências externas
  continuam sendo links comuns, no mesmo separador/aba. Imagens respeitam
  a largura disponível e mantêm a proporção.
- O link “Voltar à lista de artigos” agora faz parte do leitor, fora da
  tipografia do Markdown, com alvo mínimo de 44 px; não precisa ser inserido
  manualmente em cada artigo. Links dentro de frases continuam inline para
  não comprometer a leitura.
- Cores, bordas e cabeçalhos de tabelas usam os tokens dos temas existentes.

Validação automatizada: `npm run build`, `npm run check:ssg` e `npm run lint`
aprovados na implementação inicial. Os testes conferem os dois artigos e as
tabelas existentes (quatro inicialmente; cinco após a revisão editorial),
incluindo o layout, os cabeçalhos, a região de rolagem com acesso por teclado,
o CSS gerado, o link de retorno e os destinos internos cadastrados. O servidor
de preview foi bloqueado pelo ambiente de execução (`EPERM`), portanto falta
validar geometria, rolagem, foco e interação reais em navegador.

Para validar visualmente, confira `/artigos`,
`/artigos/por-onde-comecar-a-aprender-libras` e
`/artigos/estrategias-para-aprender-libras` em ambos os temas:

- [ ] Em 320/360/390 px, textos legíveis, sem extravasamento, e margens menores;
  em tablets e desktop, coluna central de leitura sem linhas excessivamente longas.
- [ ] Tabelas preservam cabeçalhos/linhas, com rolagem local somente quando
  necessária; a indicação de rolagem acompanha a largura. As tabelas atuais
  têm duas colunas. Para verificar três ou mais colunas, usar uma amostra
  de teste temporária, sem acrescentar conteúdo fictício aos artigos.
- [ ] Se uma tabela extravasar (por exemplo, com zoom ou fonte ampliada),
  rolar por toque e teclado, sem deslocar lateralmente o restante da página.
- [ ] Títulos longos e eventuais URLs da seção de referências quebram dentro
  da coluna; os links
  internos das aulas mantêm os parâmetros e levam ao topo da página de destino.
- [ ] Link de retorno fácil de tocar, foco visível, zoom/fonte ampliada e
  convivência com VLibras nas orientações vertical e horizontal.

## RESP-05 — Modais de vídeo em orientação horizontal

Implementada em 26/12/2026 no componente compartilhado
`src/shared/video-explainer/VideoExplainer.tsx` e em seu CSS. Aplica-se à
home, aos cursos, ao dicionário e aos dois vídeos explicativos da página de
aula. Mantém os textos dos gatilhos, os títulos e as URLs de mídia existentes.
Aprovada pelo usuário em 26/12/2026.

- O modal tem largura fluida, limite de 800 px e altura máxima baseada no
  viewport dinâmico (`100dvh`, com fallback para `100vh`). As margens respeitam
  as áreas seguras do dispositivo. Em telas baixas, inclusive celulares
  deitados, o cabeçalho não encolhe: a área de mídia se adapta ao espaço
  restante. Em alturas extremas ou com texto ampliado, o próprio modal pode
  rolar; não é necessário rolar a página por trás.
- O player tem proporção preferencial 16:9, mas pode reduzir sua altura.
  `object-fit: contain` mantém o enquadramento integral dos sinais. Controles
  nativos, autoplay e reprodução inline foram preservados. O elemento de vídeo
  só é montado ao abrir o modal e é removido ao fechar.
- Os botões de abrir e fechar têm pelo menos 44 px de altura; o de fechar
  tem também 44 px de largura, não encolhe se o título quebrar linha e
  contém um ícone de 24 px. Os gatilhos permitem quebra de texto.
- O diálogo nativo (`<dialog>` aberto com `showModal()`) substitui o overlay
  manual. O título está associado ao diálogo por ID único, e cada gatilho
  identifica seu próprio diálogo. O foco inicial vai ao botão de fechar,
  a página de fundo fica inerte e o navegador devolve o foco ao gatilho ao
  fechar. O modal pode ser fechado pelo botão, Escape ou clique iniciado
  e concluído fora da janela. Arrastar a partir do player não fecha o vídeo.
- A rolagem do fundo é bloqueada somente enquanto houver um diálogo aberto,
  sem alterações persistentes de estilo inline. A camada superior nativa
  evita que o VLibras encubra os controles do modal. Os temas existentes
  são preservados e o movimento reduzido desativa a animação.

Validação automatizada: `npm run build`, `npm run check:ssg` e `npm run lint`.
O teste SSG confere os gatilhos, a associação entre cada diálogo e seu título,
o estado fechado sem mídia carregada e as regras CSS de dimensões, proporção,
alvos de toque e movimento reduzido. A geometria e interação em navegador
permanecem pendentes: a abertura da porta do preview foi bloqueada pelo
ambiente de execução (`EPERM`).

Para validar visualmente na home, em `/cursos`, `/dicionario` e
`/aulas?modulo=2&video=108`, nos temas claro e escuro:

- [ ] Testar 320/360/390 px no modo vertical e 568×320, 667×375 e 844×390 px
  na horizontal, além de tablets; girar o celular com o modal já aberto.
- [ ] Cabeçalho, botão de fechar, vídeo e controles nativos visíveis; imagem
  sem cortes de sinais, com barras de preenchimento quando necessário.
- [ ] Com zoom ou fonte ampliada, títulos quebram linha e, se necessário,
  a janela rola internamente sem cortar o acesso aos controles.
- [ ] Abrir, pausar, retomar e fechar; confirmar que a reprodução cessa e
  que reabrir o mesmo vídeo ou abrir o outro vídeo explicativo da aula
  funciona. Conferir também a tela cheia e o retorno à reprodução inline.
- [ ] Fechar por botão, Escape e toque/clique fora, sem fechar ao usar ou
  arrastar controles do player. Conferir foco inicial, Tab/Shift+Tab e o
  retorno do foco ao gatilho correto.
- [ ] VLibras não sobrepõe a janela; página de fundo não rola durante a
  exibição e volta a ser interativa na posição anterior após fechar.
  Conferir também a preferência de movimento reduzido.

## RESP-06 — Espaçamento, tipografia e alvos de toque gerais

Implementada em 26/12/2026. Última etapa do plano aprovado: revisão dos
componentes compartilhados e da biblioteca Pura Libras, que ainda não tinham
recebido otimização específica. Foram mantidos as cores, os conteúdos,
as URLs, os ícones das páginas (64 × 64 px), os filtros existentes e os
players e atividades já validados.

- **Cabeçalho:** logo e seletor de tema passam a ocupar colunas independentes
  em uma grade, sem posicionamento absoluto do controle sobre a marca.
  A marca fica centralizada quando há espaço (a partir de 22,5 rem de largura,
  normalmente 360 px) e alinhada à esquerda nas telas mais estreitas, para
  priorizar a separação dos dois controles. Ambos têm altura mínima de 44 px;
  o seletor mantém área mínima de 44 px de largura, ícone compacto no celular
  e as três opções de tema existentes.
- **Introdução das páginas:** o espaçamento vertical do conteúdo passa a
  32/48/64 px nos breakpoints mobile/sm/lg, em vez de 64 px fixos.
  O título principal usa 30/36/40 px, e a descrição 16/18 px. A largura
  disponível para o conteúdo continua com 16 px de margem interna de cada
  lado. No leitor de artigos, a coluna e a tipografia da RESP-04 são mantidas.
- **Cards de navegação:** uma coluna abaixo de 640 px na home, duas acima
  desse breakpoint; o grid não impõe a largura mínima anterior de 280 px.
  Cards têm padding horizontal de 16/32 px, títulos de 20/24 px e ícones
  de 64/80 px. O badge permanece sobre a borda, mas participa do fluxo,
  podendo ocupar mais de uma linha sem sobrepor o conteúdo. Mantêm-se
  largura uniforme, bordas mais fortes e margens de 12 px na lista de
  artigos. Conteúdo adicional de cards não depende mais do hover.
- **Dicionário:** os cards de recursos futuros têm altura mínima, e não
  fixa, com padding e espaçamento adaptáveis; o formulário e o player
  da RESP-03 foram mantidos.
- **Pura Libras:** remove a margem interna duplicada no celular. O grid
  tem uma, duas ou três colunas conforme os breakpoints, e as miniaturas
  reservam uma área 16:9 com `object-contain`, sem cortar a imagem.
  Os títulos completos podem quebrar linha. Um pequeno ícone de reprodução
  permanece visível sem hover, para tornar a ação perceptível em telas
  de toque. Filtros têm altura mínima de 44 px, estado `aria-pressed` e
  contador de resultados anunciado por leitores de tela; a lógica de
  seleção e os destinos dos vídeos permanecem inalterados.
- **Rodapé e páginas de erro:** link isolado para o repositório e links
  de retorno passam a ter área de toque de pelo menos 44 px, com sublinhado
  visível. O espaçamento do rodapé é menor no celular.
- **Semântica e movimento:** cada página tem apenas uma região semântica
  `main`, fora do cabeçalho e do rodapé, corrigindo regiões principais
  aninhadas. Animações dos cards e transições dos componentes modificados
  respeitam a preferência de movimento reduzido.

Validação automatizada: `npm run build`, `npm run check:ssg` e `npm run lint`
concluídos com sucesso.
O teste SSG verifica a estrutura compartilhada nas 15 páginas públicas,
o seletor de tema, o grid da home, os cards de navegação e recursos futuros,
os filtros, títulos, miniaturas e links da biblioteca, além das regressões
das RESP-01 a RESP-05 e SEO. O servidor de preview foi bloqueado novamente
pelo ambiente de execução (`EPERM`), portanto a validação visual e interativa
em navegador continua necessária.

Checklist específico da RESP-06:

- [ ] Em 320, 360 e 390 px, logo e seletor de tema não se sobrepõem; conferir
  Claro, Escuro e Automático, toque, teclado e ampliação de texto.
- [ ] Home e listagem de artigos sem rolagem horizontal: cards uniformes,
  badges e títulos legíveis, animações suaves e foco visível.
- [ ] Conferir a introdução e o rodapé das páginas de cursos, aulas,
  dicionário, artigos e Pura Libras; nenhum componente previamente
  aprovado deve perder largura útil ou mudar de comportamento.
- [ ] Na biblioteca, verificar colunas nas larguras 320, 640, 768 e 1024 px,
  títulos completos, miniaturas sem recorte e filtros por toque/teclado,
  incluindo seleção e desmarcação de múltiplas tags.
- [ ] Zoom/fonte ampliada, orientação horizontal, dois temas, movimento
  reduzido e convivência com VLibras em todas as páginas, incluindo os
  modais de explicação. Conferir restauração de rolagem e navegação entre rotas.

## Checklist de validação visual

Conferir em ambos os temas, com larguras de 320, 360, 390, 430, 768, 820, 1024 e
1440 px, incluindo celulares/tablets em orientação horizontal. Usar também zoom
ou tamanho de texto ampliado.

Para os flashcards, abrir `/aulas?modulo=1&video=102` (três tags em um cartão) e
`/aulas?modulo=2&video=108` (frases longas no módulo de conversa):

- [ ] Sem rolagem horizontal, corte de texto, sobreposição de tags ou controles.
- [ ] Vídeo integralmente visível, controles nativos utilizáveis em toque e
  reprodução inline em dispositivos móveis.
- [ ] Alternar Libras na Frente e Português na Frente, revelar e retornar à
  pergunta; as duas faces devem manter a mesma altura a cada cartão.
- [ ] Verificar a frase mais longa, avançar e voltar, inclusive nos limites da
  lista; todos os botões devem continuar legíveis e acessíveis.
- [ ] Navegar com Tab, Enter e Espaço; apenas a face ativa recebe foco, e a
  preferência por movimento reduzido elimina a transição de giro.
- [ ] Conferir os modos claro/escuro e a convivência com o widget VLibras.

O `npm run check:ssg` verifica a estrutura inicial dos flashcards nas aulas
pré-renderizadas (faces, estado acessível, controles e reprodução inline).
Ele não substitui a validação geométrica e interativa em navegador.

## Posição de rolagem durante a navegação

Ao acessar outra página por um link interno, iniciar no topo, tanto em celulares
quanto em tablets e desktops. Ao navegar para uma âncora, respeitar o destino do
link. Voltar/avançar no histórico deve recuperar a posição registrada na entrada
visitada (se não houver registro, manter a restauração nativa do navegador).
A hidratação inicial e alterações de estado dentro da mesma rota não devem
reiniciar a rolagem.

Implementação central em `src/routes/RouteScroll.tsx`, com testes de decisão em
`scripts/check-ssg.mjs`. Conferir no navegador acessando o dicionário, cursos,
artigos e Pura Libras a partir da parte inferior da home, voltando pelo histórico
e avançando novamente.
