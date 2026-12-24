# Temas visuais do Sinalize!

## Princípios

- Manter a mesma identidade nos temas claro e escuro: verde-petróleo (teal) como cor principal, âmbar nos destaques, tipografia e iconografia existentes.
- O tema escuro utiliza um fundo de carvão com leve nuance esverdeada, superfícies um pouco mais claras e acentos teal luminosos, sem inverter as cores da interface.
- Preservar a hierarquia entre fundo, cards, bordas, títulos, descrições e estados interativos.
- Não aplicar filtros de inversão, escurecimento ou mudança de cor a imagens, miniaturas e vídeos em Libras: as expressões e os sinais precisam continuar legíveis. O widget externo VLibras mantém sua própria aparência.
- Utilizar pares de cores de texto e fundo com contraste adequado, incluindo links, badges e botões.

## Comportamento

O seletor no cabeçalho oferece três opções: **Claro** (padrão na primeira visita),
**Escuro** e **Automático**. Na ausência de uma preferência válida salva, o site
abre no tema claro, mesmo que o dispositivo use o escuro. Ao selecionar
Automático, o tema acompanha a preferência do dispositivo
(`prefers-color-scheme`), inclusive se ela mudar com a página aberta.

Qualquer escolha explícita (inclusive Automático, salvo como `system`) fica
salva em `localStorage` na chave `sinalize-theme` e vale para todas as rotas,
recarregamentos e abas. Se o armazenamento estiver indisponível, o tema claro
é o padrão e a escolha continua funcionando durante a sessão.

### Racional da experiência inicial

O tema claro é uma decisão editorial de primeira impressão: busca transmitir
clareza, leveza e familiaridade com ambientes de estudo. Pesquisas sobre
polaridade de tela indicam vantagens de legibilidade do texto escuro em fundo
claro em determinadas tarefas de revisão, mas isso não demonstra uma melhoria
universal da aprendizagem. Há também resultados favoráveis ao tema escuro em
outros contextos. Preservar os três modos mantém a autonomia e o conforto do
usuário.

Referências: [Piepenbrock et al., 2014](https://pubmed.ncbi.nlm.nih.gov/25135324/);
[Muhamad e Mokhtar, 2024](https://www.jhsmr.org/index.php/jhsmr/article/view/1095).

O atributo `data-theme` no elemento `html` determina a paleta ativa. Um script em
`index.html` aplica o tema antes da primeira renderização para reduzir o flash de
um fundo incorreto. O componente `ThemeProvider` sincroniza a escolha e a
preferência do dispositivo com React via `useSyncExternalStore`. Na geração
estática e na primeira renderização da hidratação, o snapshot é claro; o
script no HTML aplica a paleta salva antes da primeira pintura, e o componente
sincroniza a preferência real assim que o React é inicializado. Novos
componentes não devem ler `window` ou `localStorage` diretamente durante
a renderização inicial.

## Paleta e implementação

As variáveis de ambos os temas ficam em `src/App.css`.
`src/index.css` as expõe como utilitários semânticos do Tailwind:

| Finalidade | Utilitários |
| --- | --- |
| Fundo da página e cards | `bg-page`, `bg-surface` |
| Texto e descrições | `text-ink`, `text-muted` |
| Bordas | `border-edge-subtle`, `border-edge`, `border-edge-strong` |
| Identidade e links | `text-brand-logo`, `text-brand`, `text-brand-heading` |
| Destaques suaves | `bg-brand-soft` |
| Botões e ações selecionadas | `bg-brand-fill text-on-brand`, `hover:bg-brand-hover` |
| Badges dos cards (laranja) | `bg-badge text-badge-text` |
| Ações e destaques em âmbar | `bg-amber-accent text-on-amber` |
| Mensagens de estado | `text-warning`, `text-error` |

Evite definir cores fixas em componentes novos (`bg-white`, `text-[#292524]` etc.)
quando a cor deve acompanhar o tema. Em CSS convencional, use diretamente as
variáveis da paleta. Cores próprias de mídia podem permanecer fixas.

Os artigos Markdown usam a classe `article-content` para adaptar as variáveis do
Tailwind Typography, incluindo texto, links, citações e tabelas.

### Badges dos cards

Os badges de navegação e duração de vídeos usam um laranja mais vivo
(`#bb5c00` no tema claro e `#bf5900` no escuro) com texto branco
(`#ffffff`). A luminosidade do fundo foi ajustada para se aproximar do laranja
original sem reduzir o contraste abaixo de 4,5:1 para textos pequenos
(aproximadamente 4,52:1 em ambos os temas).
O âmbar luminoso original permanece nos ícones e demais destaques.

## Ícones das páginas

O componente compartilhado `PageContent` define uma área de 64 × 64 px para os
ícones de título das páginas, mantendo as proporções com `object-contain`.
Os ícones da home e do dicionário são vetoriais, com fundo transparente e traço
âmbar (`#f59e0b`), para permanecerem nítidos nos dois temas.

## Validação

Ao editar a interface, confira ambos os temas na home, cursos, aula e flashcards,
dicionário (busca, resultado e erro), artigos (lista e leitura), Pura Libras
(filtros e cards) e modais de vídeo. Verifique também navegação por teclado,
telas estreitas e a retenção da preferência após trocar de rota e recarregar.
