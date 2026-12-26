# Sinalize! 🤟

> Sua plataforma minimalista e interativa para aprender a sinalizar e treinar sua comunicação em Libras — de graça.

Sumário:

1. [Sobre](#sobre)
2. [Funcionalidades](#funcionalidades)
3. [Captura de tela](#captura-de-tela)
4. [Stack](#stack)
5. [Como rodar](#como-rodar)
6. [Estrutura do projeto](#estrutura-do-projeto)
7. [Onde editar conteúdo](#onde-editar-conteúdo)
8. [Deploy](#deploy)
9. [Contribuindo](#contribuindo)
10. [Licença](#licença)

## Sobre

O projeto surgiu com vários pedidos para ensinar como conversar com Surdos. Há milhões de surdos no Brasil, e muitos deles usam Libras. Existem sites que ensinam Libras, mas a maioria é difícil de usar: são só cursos, só dicionários — ou são pagos.

Este site é para todos que quiserem estar prontos para uma conversa básica com Surdos, de graça.

## Funcionalidades

| Área | O que faz |
| :--- | :--- |
| **Cursos** (`/cursos`) | Módulos de vídeo-aulas curtinhas, cada aula com vídeo + atividade de flashcards (texto em português ↔ vídeo em Libras). |
| **Dicionário** (`/dicionario`) | Digite uma palavra em português e veja o sinal correspondente em vídeo (dados do Acessibilidade Brasil), com o widget VLibras como apoio. |
| **Artigos** (`/artigos`) | Conteúdo em português que conecta compreensão intuitiva e aplicação prática, renderizado a partir de arquivos Markdown. |
| **Pura Libras** (`/pura-libras`) | Biblioteca de vídeos curados no YouTube, com filtros por tags (Com Legenda, Mão Surd@, Com Áudio). |
| **Sobre o Sinalize!** (`/sobre`) | Propósito, metodologia, recursos, princípios editoriais e canal de sugestões e correções, acessível pelo rodapé. |

**Temas claro e escuro:** o seletor no cabeçalho oferece Claro (padrão na primeira visita), Escuro e Automático em todas as páginas. A escolha do usuário é lembrada no navegador, inclusive a opção Automático, que acompanha o tema do sistema. Consulte a [diretriz de temas visuais](docs/TEMAS_VISUAIS.md) para manter a identidade e o contraste ao desenvolver novos componentes.

A acessibilidade é parte central: o site inclui o widget **VLibras** (gov.br) em todas as páginas, além de textos alternativos, `aria-labels` e navegação por teclado.

O desenvolvimento visual segue a abordagem **mobile-first**, priorizando a legibilidade e a área de vídeo em telas pequenas antes de ampliar o layout para tablets e desktops. Consulte [Responsividade](docs/RESPONSIVIDADE.md) para o plano de melhorias e os critérios de validação.

## Captura de tela

![Home do Sinalize!: título "Aprenda Libras na Prática" e os cards de navegação para Cursos, Dicionário, Artigos e Pura Libras](assets/screenshots/home.jpg)

## Stack

| Camada | Tecnologia |
| :--- | :--- |
| UI | [React 19](https://react.dev) + [TypeScript](https://www.typescriptlang.org) |
| Build | [Vite 8](https://vite.dev) |
| Estilos | [Tailwind CSS v4](https://tailwindcss.com) |
| Rotas | [React Router v7](https://reactrouter.com) |
| Artigos | [react-markdown](https://github.com/remarkjs/react-markdown) + [remark-gfm](https://github.com/remarkjs/remark-gfm) |
| Vídeos | Cloudflare R2 (bucket público) |
| Deploy | [Vercel](https://vercel.com) |

Projeto criado a partir do template oficial do Vite (React + TypeScript). A validação é feita com `npm run lint` (ESLint) e `npm run build` (TypeScript + Vite).

## Como rodar

Pré-requisito: **Node.js 20.19+** (ou **22.12+**, exigência do Vite 8).

```bash
# 1. Instale as dependências
npm install

# 2. Suba o servidor de desenvolvimento
npm run dev
# → provavelmente em http://localhost:5173/
```

> ⚠️ **Portas e CORS:** somente algumas portas estão liberadas para os testes com os vídeos; a `5173` é uma delas. Se o Vite subir em outra porta (porque a 5173 está ocupada), os vídeos podem ser barrados pelo CORS.

Outros scripts:

| Comando | O que faz |
| :--- | :--- |
| `npm run lint` | Roda o ESLint em todo o projeto. |
| `npm run build` | Checa os tipos (`tsc -b`), compila o React, pré-renderiza as páginas públicas em HTML em `dist/` e gera o sitemap e o robots.txt. |
| `npm run check:ssg` | Após o build, verifica os HTMLs, seus assets, rotas, metadados SEO, sincronização do head no cliente, sitemap e robots.txt. |
| `npm run preview` | Serve o build de produção localmente. |

## Estrutura do projeto

```text
src/
├── pages/            # uma página por rota (Header + Footer + conteúdo)
├── home/             # grade de navegação da home
├── courses/          # listagem de módulos
├── class-study/      # página da aula (vídeo + flashcards)
├── dictionary/       # busca de sinais no dicionário
├── pura-libras/      # biblioteca de vídeos curados
├── articles/         # lista e leitura de artigos (Markdown)
├── shared/           # componentes reutilizáveis (Header, Footer, NavCard,
│                     #   Flashcard, VideoExplainer, SearchBar…)
├── hooks/            # leitura e filtragem dos JSONs de conteúdo
├── types/            # interfaces TypeScript dos dados
├── routes/           # endereços públicos, compatibilidade e identidade da página estática
├── seo/              # metadados por URL e sincronização do head
├── entry-server.tsx  # geração do HTML com StaticRouter para as rotas públicas
└── assets/           # conteúdo (JSONs) e imagens
```

## Onde editar conteúdo

O "CMS" do site são arquivos JSON em `src/assets/` e arquivos Markdown em `src/articles/articles-md/`:

| Arquivo | Conteúdo |
| :--- | :--- |
| `src/assets/modules.json` | Módulos e aulas: título, descrição, vídeo de introdução e lista de aulas (`videoId` estável, `videoFilename` opcional, `videoName`, `description` específica da aula e `flashcardId`s). |
| `src/assets/flashcards.json` | Cartões de estudo: texto em português, arquivo de vídeo em Libras e tags. |
| `src/assets/curated_videos.json` | Vídeos da seção Pura Libras: título, URL, thumbnail, duração e tags. |
| `src/assets/videos_map.json` | Mapa palavra → ID do vídeo do dicionário (5.400+ palavras). |
| `public/videos_map.json` | Cópia servida em runtime (`/videos_map.json`). Mantenha as duas em sincronia. |
| `src/articles/articles-md/*.md` | Artigos: o nome do arquivo sem extensão deve corresponder a `filename` em `src/articles/catalog.ts`. O catálogo define também o `slug` público, independente do título exibido. |

Antes de produzir ou revisar artigos, consulte a [Diretriz editorial de artigos](docs/EDITORIAL_ARTIGOS.md), que reúne o princípio editorial, os públicos, os pilares e os critérios de qualidade do Sinalize.

**Vídeos:** ficam no bucket público do Cloudflare R2 `pub-53c058da4b9543a8b580f5adffb6a867.r2.dev`, nas pastas `module-intro_videos/` (intro dos módulos), `classes_videos/` (aulas, por `videoFilename` quando informado, senão `<videoId>.mp4`), `flashcard-page/` (flashcards), `sinalize-public-project/` (dicionário) e `how-to_videos/` (tutoriais "como usar").

Antes de publicar ou substituir vídeos, consulte o [Guia de preparação, publicação e diagnóstico de vídeos](docs/VIDEOS.md), com o procedimento FFmpeg validado, checklist de reprodução e registro do incidente na aula 108.

## Deploy

O deploy é feito na **Vercel** em [https://sinalize.org](https://sinalize.org). O build padrão (`npm run build`) gera HTML estático para a home, cursos, dicionário, lista de artigos, artigos individuais, Pura Libras, página institucional e aulas cadastradas. No navegador, o React hidrata esse HTML e continua oferecendo navegação e interatividade.

O arquivo `vercel.json` usa `cleanUrls`, preserva os redirecionamentos das rotas antigas e reescreve as URLs de aulas com os parâmetros `modulo` e `video` para o respectivo arquivo estático interno. Os links legados que precisam de redirecionamento no cliente usam um shell vazio específico (`_spa.html`), não mais a home. A geração também inclui `404.html` para endereços inexistentes.

Cada página pública inclui título, descrição, canonical e tags Open Graph/Twitter Cards já no HTML gerado; os metadados são atualizados também durante a navegação cliente. Os artigos e aulas obtêm os textos de seus respectivos catálogos, e as prévias de compartilhamento usam a imagem `public/social-preview.png`. A página 404 recebe `noindex`; o fallback legado não declara uma canônica até chegar ao destino do redirecionamento.

O build também gera `dist/sitemap.xml`, com todas as URLs canônicas das páginas públicas pré-renderizadas (incluindo artigos e aulas cadastradas), e `dist/robots.txt`, que permite o rastreamento e anuncia o sitemap. Os dois são publicados na raiz do domínio; suas listas não precisam de manutenção manual ao adicionar novos conteúdos.

Consulte [SEO e geração estática](docs/SEO.md) para conhecer o plano de SEO, a estrutura dos arquivos gerados, o checklist de conferência de um deploy e o procedimento de configuração e acompanhamento no Google Search Console (SEO-04).

### Convenção de URLs

- As rotas públicas são em português, sem acentos, em minúsculas e com hífens entre palavras: `/cursos`, `/dicionario`, `/artigos`, `/pura-libras`, `/sobre`.
- Aulas usam `/aulas?modulo=1&video=101`; os identificadores dos módulos e aulas continuam sendo os mesmos do JSON. Trocar o arquivo de mídia pelo campo opcional `videoFilename` não modifica a URL pública da aula.
- Cada artigo tem um slug explícito e único em `src/articles/catalog.ts` (ex.: `/artigos/por-onde-comecar-a-aprender-libras`). O slug deve permanecer estável ao editar o título ou renomear o arquivo Markdown.
- Para links internos no React, usar `src/routes/paths.ts`; em Markdown, usar os caminhos relativos ao domínio (iniciados por `/`).
- Links antigos permanecem compatíveis: rotas estáticas são redirecionadas também no React Router, e os links `/classes?moduleId=...&videoId=...` e `/article?name=...` são convertidos para os novos endereços no cliente, sem criar entradas intermediárias no histórico.

## Contribuindo

Sugestões, correções de conteúdo e novos artigos são muito bem-vindos:

- Abra uma [issue](https://github.com/thalesmenegueco/sinalize/issues) para bugs, ideias ou erros de sinalização;
- Envie um Pull Request — para conteúdo, cite as fontes confiáveis e siga a [diretriz editorial](docs/EDITORIAL_ARTIGOS.md), priorizando também a produção intelectual de autores e pesquisadores surdos.

## Licença

Ainda não definida. Se você pretende reutilizar os vídeos ou os textos, abra uma issue para conversarmos.
