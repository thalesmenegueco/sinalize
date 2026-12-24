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
| SEO-03 | Sitemap XML automático e robots.txt | Implementada localmente; testes automatizados concluídos, validação HTTP e deploy pendentes |
| SEO-04 | Configurar Search Console e acompanhar indexação e consultas | Pendente; requer acesso ao domínio |
| SEO-05 | Revisão editorial, autoria, fontes, links internos e agrupamentos temáticos | Pendente |
| SEO-06 | Medir e otimizar desempenho; metadados e dados estruturados de vídeo | Pendente |
| SEO-07 | Avaliar páginas individuais do dicionário | Pendente; começar por um conjunto pequeno de verbetes validados |

A pré-renderização foi antecipada por ser a prioridade aprovada e porque fornece
a base para metadados no HTML de cada página. Não publicar páginas pouco úteis ou
milhares de verbetes automaticamente. Preservar as atribuições e os direitos de
uso dos vídeos e validar linguisticamente os conteúdos com pessoas qualificadas.
Antes de ampliar a divulgação, revisar os percentuais sem fontes específicas
do artigo Estratégias para Aprender Libras.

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
As cinco seções principais têm título e descrição próprios. Os artigos herdam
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

### Regras para componentes novos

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
