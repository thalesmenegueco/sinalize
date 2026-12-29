# SEO e geração estática do Sinalize!

## Objetivo

Facilitar a descoberta orgânica dos conteúdos educacionais, mantendo a simplicidade,
a acessibilidade e a compreensão intuitiva e aplicação prática do conhecimento como
prioridades. Otimizar para a pesquisa não significa produzir textos para algoritmos:
o conteúdo deve responder a necessidades reais dos estudantes.

O diagnóstico inicial identificou que a SPA entregava um HTML inicial vazio, com
título único, sem sitemap e com dependência de JavaScript para a leitura dos artigos.
O código e o build locais foram analisados; métricas de tráfego e indexação do domínio
publicado ainda precisam ser obtidas no Search Console.

## Plano priorizado

| Etapa | Escopo | Estado |
| --- | --- | --- |
| SEO-02 | Pré-renderização das páginas públicas, preservação das URLs e fallback de navegação | Implementada localmente; validação em navegador e deploy pendente |
| SEO-01 | Títulos e descrições por página, canonicals, Open Graph e metadados | Implementada localmente; testes automatizados concluídos, validação em navegador e deploy pendente |
| SEO-03 | Sitemap XML automático e robots.txt | Implementada; testes automatizados concluídos, sitemap e robots.txt publicados e conferidos em 24/12/2026; validação HTTP detalhada das rotas pendente |
| SEO-04 | Configurar Search Console e acompanhar indexação e consultas | Configuração inicial concluída em 24/12/2026 (propriedade verificada por TXT e sitemap enviado, confirmados pelo responsável); processamento, inspeção de URLs e acompanhamento inicial pendentes |
| SEO-05 | Otimização da arquitetura do conhecimento: qualidade editorial, aulas, conexões e agrupamentos temáticos | Plano subdividido e aprovado em 26/12/2026; SEO-05A implementada localmente (validação em navegador e revisão de procedência/validação linguística pendentes) |
| SEO-06 | Medir e otimizar desempenho; metadados e dados estruturados de vídeo | Pendente |
| SEO-07 | Avaliar páginas individuais do dicionário | Pendente; começar por um conjunto pequeno de verbetes validados |

A pré-renderização foi antecipada por ser a prioridade aprovada e porque fornece
a base para metadados no HTML de cada página. Não publicar páginas pouco úteis ou
milhares de verbetes automaticamente. Preservar as atribuições e os direitos de
uso dos vídeos e validar linguisticamente os conteúdos com pessoas qualificadas.
Os percentuais sem fontes específicas do artigo Estratégias para Aprender Libras
já foram revisados; consultar [a investigação editorial](REVISAO_ESTRATEGIAS_LIBRAS.md)
para conhecer as correções e as pendências de conferência final.

## Arquitetura da geração estática (SSG)

Sem mudar de framework ou acrescentar dependências de runtime, o Vite cria
o bundle do navegador e um bundle SSR temporário para executar React em Node.js.
`src/entry-server.tsx` usa `StaticRouter` e `renderToString` sobre o mesmo
`App` do navegador. O script `scripts/build.mjs` insere o resultado no HTML
de produção gerado pelo Vite e remove o bundle temporário. O servidor de produção
não precisa executar Node.js para renderizar as páginas.

O catálogo de artigos e `modules.json` são a fonte das rotas dinâmicas durante
o build. Ao cadastrar um artigo ou aula, o respectivo HTML terá geração automática.
O build falha quando encontra uma URL ou saída duplicada ou conteúdo não renderizado.

| Endereço público | Arquivo servido |
| --- | --- |
| `/` | `dist/index.html` |
| `/cursos` | `dist/cursos.html` |
| `/dicionario` | `dist/dicionario.html` |
| `/artigos` | `dist/artigos.html` |
| `/pura-libras` | `dist/pura-libras.html` |
| `/sobre` | `dist/sobre.html` |
| `/artigos/<slug>` | `dist/artigos/<slug>.html` |
| `/aulas?modulo=1&video=101` | `dist/_ssg/aulas/1/101.html` (reescrita interna) |

O caminho interno das aulas não é uma nova URL pública: `vercel.json` faz
a reescrita correspondente a partir dos parâmetros e redireciona o caminho
interno se acessado diretamente. As antigas rotas em inglês continuam compatíveis;
`/article` e `/classes` usam o shell `dist/_spa.html` para o redirecionamento
pelo React Router. URLs não encontradas no servidor têm uma página 404 estática
em vez de receber a página inicial. A validação detalhada de parâmetros de aulas
inválidos ainda é um ponto de melhoria do roteamento.

O HTML contém o corpo do conteúdo, links, imagens e referências à mídia disponível
no primeiro render. `src/main.tsx` chama `hydrateRoot` apenas quando a identidade
da página estática corresponde ao endereço atual; no dev e nos fallbacks, chama
`createRoot`. O JavaScript continua necessário para busca de sinais, filtros,
seleção de tema, flashcards e outros estados interativos. A busca interna do
dicionário não gera uma página por palavra nesta fase.

## Metadados por página (SEO-01)

`src/seo/metadata.ts` centraliza os metadados e a lista de páginas públicas
pré-renderizadas, que também serve de base para o sitemap (SEO-03).
As seções principais e a página institucional têm título e descrição próprios. Os artigos herdam
`title` e `description` de `src/articles/catalog.ts`, e cada aula utiliza
`videoName` e `description` de `src/assets/modules.json`. Ao cadastrar uma aula
ou artigo, escrever uma descrição curta e específica, fiel ao conteúdo, sem
promessas de fluência nem repetição artificial de palavras-chave. O build falha
se títulos ou descrições estiverem vazios ou duplicados.

O HTML de cada página inclui, no `head`, antes da execução do JavaScript:

- Título descritivo, seguido da marca `| Sinalize!`, e meta description.
- URL canônica absoluta em `https://sinalize.org`, sempre com o endereço
  público em português. Parâmetros de campanha e fragmentos ficam de fora;
  os IDs das aulas são mantidos na ordem `modulo`, `video`. Exemplo:
  `https://sinalize.org/aulas?modulo=1&video=101` (nunca o caminho `/_ssg/`).
- Open Graph: título, descrição, URL, nome do site, tipo (`article` nos artigos,
  `website` nas demais páginas), idioma `pt_BR` e imagem com texto alternativo.
- Twitter/X Cards: título, descrição e imagem de compartilhamento.

Foi criada uma imagem institucional única para compartilhamento, de 1200 × 630 px,
em `public/social-preview.png`. Ela usa a paleta clara do site e é copiada para
o build pelo Vite. Títulos e descrições dos cards de compartilhamento variam por
página; a imagem permanece a mesma nesta fase.

`src/entry-server.tsx` gera o head estático com os mesmos descritores que
`SeoMetadata` utiliza no navegador. `syncSeoHead` atualiza somente as tags
marcadas com `data-seo` ao navegar pelo React ou pelo histórico, preservando
o script de tema, os recursos do build e os demais elementos do head. Não
definir metadados em componentes individuais nem adicionar um segundo canonical.
O HTML de erro 404 recebe `noindex` e não declara canonical para a home. URLs
sem conteúdo cadastrado também recebem `noindex` durante a navegação cliente.
Já o shell legado `_spa.html` contém somente o título genérico, sem canonical
nem `noindex` antecipado: buscadores precisam poder executar o redirecionamento
em JavaScript para descobrir o destino de links antigos válidos. Converter esses
redirecionamentos para HTTP quando possível é uma melhoria de roteamento futura.

Os metadados ajudam a identificar o conteúdo e apresentar links compartilhados,
mas os buscadores podem escolher títulos e trechos diferentes. Dados estruturados
de vídeos ficam para a SEO-06; robots.txt e sitemap são tratados na SEO-03.

## Sitemap e rastreamento (SEO-03)

O build gera dois arquivos na raiz de `dist/`, após pré-renderizar as páginas:

- `sitemap.xml`: lista as URLs canônicas absolutas das páginas públicas geradas
  (seções, artigos e aulas cadastradas), usando o domínio de produção definido em
  `src/seo/metadata.ts`. As URLs das aulas preservam os parâmetros públicos,
  com o separador `&` devidamente escapado como `&amp;` no XML.
- `robots.txt`: permite o rastreamento do site e indica o endereço absoluto
  `https://sinalize.org/sitemap.xml` aos buscadores.

Não é necessário manter uma lista manual: quando o catálogo de artigos ou aulas
mudar, o próximo build atualiza o sitemap. A página 404, os fallbacks, aliases
legados, assets, caminhos internos `/_ssg/` e variações com parâmetros de campanha
não são listados. Não bloquear essas URLs genericamente no robots.txt, pois
rastreadores precisam poder seguir redirecionamentos, ler noindex e acessar
os recursos necessários à renderização. Exclusão do sitemap não impede, por si
só, o rastreamento ou a indexação de uma URL.

O sitemap não inclui `lastmod` enquanto não houver datas confiáveis de alterações
relevantes por conteúdo. Também não atribui `priority` nem `changefreq` artificiais.
O objetivo é facilitar a descoberta de páginas canônicas, sem prometer indexação.

## Google Search Console (SEO-04)

O Search Console permite acompanhar como o Google descobre, rastreia e indexa
as páginas do Sinalize!, além de analisar consultas e tráfego da pesquisa
orgânica. Não é necessário instalar Google Analytics, scripts de rastreamento,
cookies, novas dependências ou componentes React para esta etapa.

### Configuração inicial

1. Acessar [Google Search Console](https://search.google.com/search-console)
   com a conta Google responsável pelo projeto. Se a propriedade já existir,
   selecionar a existente em vez de criar outra desnecessariamente.
2. Caso ainda não exista, adicionar uma propriedade do tipo **Domínio** com o
   valor `sinalize.org` (sem protocolo, `www` ou barra). É a opção recomendada,
   pois abrange HTTP, HTTPS e subdomínios.
3. Copiar o valor de verificação TXT fornecido pelo Google e adicioná-lo na zona
   DNS efetivamente responsável por `sinalize.org`. O provedor DNS pode ser
   diferente da Vercel. Usar o nome/host indicado pelo provedor para a raiz do
   domínio (comumente `@`), sem substituir registros existentes, modificar
   nameservers ou alterar os registros de hospedagem e e-mail. Não registrar
   senhas ou tokens de autenticação no repositório.
4. Voltar ao Search Console e verificar a propriedade. Se o registro ainda não
   for detectado, aguardar a propagação do DNS e repetir a verificação. Manter o
   registro TXT após a confirmação. Se não houver acesso ao DNS, a alternativa
   é uma propriedade de prefixo de URL `https://sinalize.org/` com o arquivo
   HTML fornecido pelo Google em `public/`, publicado sem renomear ou modificar
   seu conteúdo. Nesse caso, verificar se a URL exata do arquivo responde sem
   redirecionamento e manter o arquivo nos builds futuros.
5. Na propriedade correta, abrir **Sitemaps** e enviar
   `https://sinalize.org/sitemap.xml` (ou `sitemap.xml` quando a interface já
   apresentar o prefixo). Conferir o processamento e possíveis erros. Não é
   necessário reenviar o sitemap a cada artigo ou aula: seu conteúdo é
   atualizado pelo build no mesmo endereço.
6. Usar **Inspeção de URL** para testar, individualmente, uma amostra representativa
   do conteúdo publicado:

   - `https://sinalize.org/`
   - `https://sinalize.org/cursos`
   - `https://sinalize.org/dicionario`
   - `https://sinalize.org/artigos`
   - `https://sinalize.org/artigos/por-onde-comecar-a-aprender-libras`
   - `https://sinalize.org/aulas?modulo=1&video=101`
   - `https://sinalize.org/pura-libras`

   Conferir o teste de URL ativa, disponibilidade para indexação, conteúdo
   renderizado e canonical declarada. Quando houver dados de indexação, comparar
   a canonical selecionada pelo Google com a declarada. Solicitar indexação das
   páginas prioritárias novas ou alteradas quando necessário, sem requisições
   repetitivas. As aulas merecem atenção especial por usarem parâmetros na URL.

### Acompanhamento

Nas primeiras quatro semanas após o envio, revisar os seguintes relatórios
semanalmente. Com dados suficientes, passar para uma revisão mensal, comparando
períodos equivalentes (por exemplo, últimos 28 dias contra 28 dias anteriores).

| Relatório | Indicadores e verificações | Decisão possível |
| --- | --- | --- |
| Sitemaps | Status, última leitura e páginas descobertas | Investigar falhas de leitura e divergências na lista de URLs |
| Indexação de páginas | URLs indexadas e não indexadas; motivos das exclusões | Investigar falhas nas páginas canônicas desejadas; exclusões esperadas de aliases e 404 não são automaticamente problemas |
| Desempenho (pesquisa Web) | Impressões, cliques, CTR, posição média, consultas e páginas | Identificar dúvidas reais e oportunidades editoriais (SEO-05); revisar títulos e descrições sem alterar o sentido do conteúdo |
| Inspeção de URL | Rastreamento, canonical declarada/selecionada e disponibilidade da URL | Priorizar problemas de indexação entre seções, artigos e aulas |
| Core Web Vitals | Métricas de experiência disponíveis para dispositivos móveis e computadores | Subsidiar as prioridades de desempenho da SEO-06 |

Registrar data do levantamento, intervalo, total de URLs canônicas no sitemap,
quantidade de páginas indexadas dentro desse conjunto, impressões, cliques, CTR,
posição média, principais consultas/páginas e ações decididas. Usar a diferença
entre URLs do sitemap e páginas indexadas como diagnóstico, não como obrigação
de indexar todo endereço: os relatórios podem abranger URLs fora do sitemap e
ter atrasos. Guarde os relatórios detalhados de acesso restrito fora do
repositório público. Não interpretar ausência de dados iniciais como zero nem
inventar uma linha de base; coletá-la após o processamento pelo Google.

### Estado e critérios de conclusão

Conferência de 24/12/2026: as versões publicadas de `sitemap.xml` (14 URLs
canônicas) e `robots.txt` foram abertas no navegador e correspondem ao build
local. No mesmo dia, o responsável confirmou a verificação da propriedade de
domínio por registro TXT e o acesso ao painel do Search Console, ainda sem dados
disponíveis. O responsável também confirmou o envio do sitemap no Search Console.
A leitura pelo Google ainda não foi confirmada, não houve solicitação manual de
indexação e as métricas ainda não foram consultadas.

- [x] Confirmar que o sitemap e o robots.txt estão publicados.
- [x] Confirmar acesso à propriedade do domínio (verificação TXT confirmada pelo responsável).
- [x] Enviar o sitemap (confirmado pelo responsável).
- [ ] Confirmar o processamento do sitemap pelo Google.
- [ ] Inspecionar as URLs prioritárias e registrar eventuais problemas técnicos.
- [ ] Registrar a linha de base de indexação e desempenho quando disponível.

A configuração pode estar funcional antes de existirem dados suficientes para
uma análise de desempenho. Enviar um sitemap ou solicitar indexação não garante
inclusão no índice nem determinada posição na pesquisa.

Referências oficiais:

- [Adicionar uma propriedade](https://support.google.com/webmasters/answer/34592?hl=pt-BR)
- [Verificar a propriedade do site](https://support.google.com/webmasters/answer/9008080?hl=pt-BR)
- [Relatório de sitemaps](https://support.google.com/webmasters/answer/7451001?hl=pt-BR)
- [Ferramenta de inspeção de URL](https://support.google.com/webmasters/answer/9012289?hl=pt-BR)
- [Como usar o Search Console](https://developers.google.com/search/docs/monitor-debug/search-console-start?hl=pt-BR)

## Arquitetura do conhecimento (SEO-05)

Plano aprovado em 26/12/2026: **a SEO-05 é uma otimização da arquitetura do
conhecimento do Sinalize**, não uma produção de textos para palavras-chave.
Os conteúdos devem atender necessidades reais, conectar teoria à prática e
facilitar o próximo passo do estudante. Preservar a [diretriz editorial](EDITORIAL_ARTIGOS.md),
as decisões de responsividade, a estrutura dos módulos e as URLs publicadas.

O diagnóstico anterior à implementação da SEO-05A encontrou 15 páginas públicas
no build (cinco seções, dois artigos e oito aulas), todas alcançáveis em até dois
cliques a partir da home, 21 flashcards cadastrados e 11 vídeos curados. A revisão
do artigo Estratégias para Aprender Libras e as melhorias RESP-01 a RESP-06 já
constituem avanços relevantes. Não repetir essas etapas somente por SEO.

| Subetapa | Prioridade | Escopo aprovado | Estado |
| --- | --- | --- | --- |
| SEO-05A | Alta | Confiabilidade e transparência editorial, página institucional Sobre o Sinalize!, procedência das fontes e critérios de revisão | Página institucional implementada localmente; conferência visual e editorial, validação linguística e procedência dos materiais pendentes |
| SEO-05B | Alta | Enriquecimento semântico e didático das aulas: título principal específico e breve descrição do objetivo de cada aula | Pendente |
| SEO-05C | Média-alta | Links internos contextuais entre artigos, cursos, aulas, dicionário e Pura Libras | Pendente; inserir apenas quando houver finalidade pedagógica |
| SEO-05D | Média | Ampliar gradualmente o acervo, priorizando o agrupamento Aprendendo Libras do zero | Em andamento; cinco artigos no catálogo, todos aprovados pelo responsável |
| SEO-05E | Contínua | Investigar intenções de pesquisa com base nas consultas e páginas do Search Console | Acompanhamento; dados ainda não consultados |

### SEO-05A — Transparência editorial

A nova página `/sobre` explica o propósito do Sinalize, a abordagem de estudo
orientada à comunicação, os quatro recursos educacionais, os critérios de
produção e revisão de conteúdo e o canal existente de sugestões/correções no
GitHub. O acesso está no rodapé compartilhado, sem aumentar o número de cards
na home. A página reaproveita os tokens de tema e o cabeçalho do site, tem um
H1 próprio e seções semânticas, metadados específicos, HTML pré-renderizado e
inclusão automática no sitemap. Não inserir nomes pessoais, credenciais ou
alegações de revisão/certificação não confirmadas; a decisão anterior de retirar
a autoria individual e a data de revisão do cabeçalho dos artigos permanece.

O texto público distingue o Acessibilidade Brasil, o dicionário do INES, o
VLibras e os vídeos de terceiros do Pura Libras. Ele apresenta os princípios
de trabalho, não uma comprovação de licenças ou certificação linguística.
O responsável aprovou a proposta da página com um ajuste de redação: explicitar
o respeito às diferentes experiências e contextos de uso da Libras, sem sugerir
qualquer identidade do sinalizante das videoaulas.
Para concluir a investigação editorial, registrar separadamente, com base em
evidência disponível e confirmação do responsável, a procedência e autorização
dos materiais audiovisuais, as validações linguísticas realizadas e pendências
de revisão (inclusive a conferência final do artigo reformulado). Não presumir
permissão de redistribuição, vínculo institucional ou qualificação dos autores.

Critérios de conferência da página institucional:

- [x] Rota `/sobre`, H1 próprio, links para as áreas do site e canal de correções.
- [x] Link no rodapé compartilhado, sem alterar a navegação principal nem os cards existentes.
- [x] Integração à fonte única de metadados, ao SSG e ao sitemap.
- [x] `npm run lint`, `npm run build` e `npm run check:ssg` aprovados; a geração passou de 15 para 16 URLs canônicas.
- [ ] Conferir leitura, links, foco por teclado e tema claro/escuro em celular e desktop.
- [ ] Validar o texto institucional com o responsável e registrar a procedência dos materiais e o estado das revisões linguísticas.

A validação visual não pôde ser executada no ambiente de implementação porque
o servidor local de preview não conseguiu abrir a porta HTTP (`EPERM`). A
conferência do deploy e a aprovação visual permanecem pendentes.

### SEO-05B — Aulas

Apresentar uma descrição curta do que o estudante poderá praticar, próxima ao
título da aula, com dados do catálogo, sem criar um segundo texto divergente.
Avaliar a hierarquia semântica (`Aula + Atividade` é hoje o H1 de todas as aulas),
corrigir a grafia/espaçamento de `Se A      presente` (aula 102) e alinhar os
títulos visíveis e metadados à intenção pedagógica. Preservar a identidade da
URL, a hierarquia visual do vídeo e dos flashcards e a responsividade aprovada.

### SEO-05C — Conexões pedagógicas

Criar links contextuais (por exemplo, da aula de perguntas/expressões faciais
para o artigo sobre estratégias, e do artigo introdutório para o artigo de
estratégias). Usar texto de link descritivo e destinos reais; não acrescentar
links somente para aumentar sua quantidade. Considerar âncoras de módulos e
indicações breves de uso contextual no dicionário e na biblioteca. Verificar
links no HTML pré-renderizado, preservando a política de navegação/rolagem.

### SEO-05D — Agrupamentos temáticos

Priorizar o agrupamento **Aprendendo Libras do zero**, aproveitando os dois
artigos existentes e as trilhas de prática dos módulos. Sequência inicial
aprovada de expansão: como manter uma conversa sabendo poucos sinais;
Libras não é português sinalizado; como desenvolver a compreensão visual;
o que fazer quando não conheço um sinal. Refinar cada pauta com a diretriz
editorial e fontes, evitando repetição entre artigos e construções não validadas.
Criar páginas ou filtros de categoria apenas quando o tamanho e a diversidade
do acervo justificarem a navegação adicional.

O terceiro artigo do agrupamento, **Como manter uma conversa sabendo poucos
sinais?**, usa o catálogo existente e links contextuais para aulas e os dois
artigos anteriores. O quarto artigo, **Libras não é português sinalizado**,
introduz diferenças gramaticais e recursos visuais e espaciais, com links para
aulas, biblioteca e artigos relacionados. Em 29/12/2026, o responsável aprovou
os quatro artigos existentes. O quinto artigo, **Como desenvolver a compreensão
visual em Libras?**, também aprovado em 29/12/2026, complementa o agrupamento
com uma prática de compreensão
receptiva em três passagens, links para flashcards e Pura Libras. A próxima pauta
do plano editorial é **A função das expressões faciais na Libras**.
Consulte [o acompanhamento editorial](EDITORIAL_ARTIGOS.md#acompanhamento-da-expansão-seo-05d)
para as pendências de revisão e de produção audiovisual.

### SEO-05E — Intenções de pesquisa

Continuar o acompanhamento da SEO-04. Consultas sobre aprender Libras do zero,
cursos gratuitos, estudo autodidata, conversação e expressões faciais são
hipóteses editoriais, não volumes de busca nem resultados medidos. Com dados
suficientes, comparar consultas, páginas, impressões, cliques e CTR em períodos
equivalentes para orientar a pauta. Não sacrificar a precisão do conteúdo para
perseguir consultas ou prometer posições na pesquisa.

Referências: [conteúdo útil para pessoas](https://developers.google.com/search/docs/fundamentals/creating-helpful-content?hl=pt-br)
e [boas práticas de links](https://developers.google.com/search/docs/crawling-indexing/links-crawlable?hl=pt-br).

## Regras para componentes novos

- O primeiro render deve ser executável em Node.js: acessar `window`, `document`,
  armazenamento local e APIs de mídia apenas no cliente (efeitos, eventos ou
  snapshots apropriados).
- A marcação produzida no servidor deve coincidir com a marcação inicial da
  hidratação. Evitar valores aleatórios, horário local ou estado de navegador no
  HTML inicial sem um snapshot estável.
- O script de tema no head preserva a aparência antes da primeira pintura;
  manter o snapshot claro e a sincronização do `ThemeProvider`.
- Não duplicar conteúdo ou criar páginas distintas para buscadores e usuários.

## Validação e deploy

1. Executar `npm run lint`, `npm run build` e `npm run check:ssg`.
2. O último comando verifica páginas geradas, conteúdos esperados, referências
   de vídeo, assets do build, reescritas das aulas, fallbacks legados, metadados
   únicos por URL, canônicas, imagem social, noindex e paridade entre os metadados
   estáticos e do cliente. Também testa a sincronização do head com um DOM mínimo,
   a igualdade entre as URLs do sitemap e as canônicas geradas, o escape XML e
   o conteúdo do robots.txt.
3. Executar `npm run preview` em um ambiente que possa abrir a porta HTTP.
   Conferir a home, páginas de seção, artigos e aulas, inclusive recarregando
   links profundos, e comparar com `npm run dev`. O preview inclui um middleware
   que simula a reescrita de aulas da Vercel.
4. Desativar JavaScript no navegador e confirmar que a leitura dos artigos,
   a listagem de cursos e os vídeos principais das aulas já estão presentes.
5. Reativar JavaScript e conferir se não há erros de hidratação no console e se
   tema salvo/automático, flashcards, filtros, modais e dicionário funcionam.
   Navegar entre home, artigo e aula sem recarregar; conferir o título da aba,
   descrição e canonical na inspeção do head e voltar/avançar no histórico.
6. Em um deploy de preview da Vercel, verificar com uma requisição HTTP ao
   endereço original se cada aula retorna seu HTML próprio, incluindo
   parâmetros em ordem diferente e links antigos; conferir também códigos 308/404.
7. Conferir em produção se `/social-preview.png` é acessível e testar o
   compartilhamento da home, de um artigo e de uma aula.
8. Após deploy em produção, conferir se `/sitemap.xml` e `/robots.txt` respondem
   com status 200, conteúdo XML e texto, respectivamente, e se as URLs de aula
   presentes no sitemap entregam o HTML correspondente.
9. Após configuração do Search Console (SEO-04), enviar o sitemap, inspecionar URLs
   e o relatório de indexação. A pré-renderização facilita o rastreamento,
   mas não garante indexação, posições ou crescimento de tráfego.

Referências técnicas:

- [Vite: SSR e pré-renderização](https://vite.dev/guide/ssr)
- [Google: princípios de SEO em JavaScript](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics?hl=pt-br)
- [Google: meta tags para pesquisa](https://developers.google.com/search/docs/crawling-indexing/special-tags?hl=pt-br)
- [Open Graph Protocol](https://ogp.me/)
- [Vercel: rewrites](https://vercel.com/docs/routing/rewrites)
- [Vercel: páginas 404](https://vercel.com/docs/routing/custom-404-pages)
