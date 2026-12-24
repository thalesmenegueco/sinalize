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
| SEO-01 | Títulos e descrições por página, canonicals, Open Graph e metadados | Pendente; idioma HTML corrigido durante SEO-02 |
| SEO-03 | Sitemap XML automático e robots.txt | Pendente |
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
   de vídeo, assets do build, reescritas das aulas e fallbacks legados.
3. Executar `npm run preview` em um ambiente que possa abrir a porta HTTP.
   Conferir a home, páginas de seção, artigos e aulas, inclusive recarregando
   links profundos, e comparar com `npm run dev`. O preview inclui um middleware
   que simula a reescrita de aulas da Vercel.
4. Desativar JavaScript no navegador e confirmar que a leitura dos artigos,
   a listagem de cursos e os vídeos principais das aulas já estão presentes.
5. Reativar JavaScript e conferir se não há erros de hidratação no console e se
   tema salvo/automático, flashcards, filtros, modais e dicionário funcionam.
6. Em um deploy de preview da Vercel, verificar com uma requisição HTTP ao
   endereço original se cada aula retorna seu HTML próprio, incluindo
   parâmetros em ordem diferente e links antigos; conferir também códigos 308/404.
7. Após deploy em produção e configuração do Search Console, inspecionar URLs
   e o relatório de indexação. A pré-renderização facilita o rastreamento,
   mas não garante indexação, posições ou crescimento de tráfego.

Referências técnicas:

- [Vite: SSR e pré-renderização](https://vite.dev/guide/ssr)
- [Google: princípios de SEO em JavaScript](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics?hl=pt-br)
- [Vercel: rewrites](https://vercel.com/docs/routing/rewrites)
- [Vercel: páginas 404](https://vercel.com/docs/routing/custom-404-pages)
