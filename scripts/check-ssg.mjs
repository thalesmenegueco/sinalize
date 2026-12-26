import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createServer, loadConfigFromFile } from 'vite';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const dist = resolve('dist');
const read = file => readFileSync(join(dist, file), 'utf8');
const pageHeads = new Map();
const titleSet = new Set();
const descriptionSet = new Set();
const unescapeHtml = value => value.replace(/&(amp|quot|lt|gt|apos|#x27);/g, (_, entity) => ({
    amp: '&', quot: '"', lt: '<', gt: '>', apos: "'", '#x27': "'",
})[entity]);
const parseHead = html => {
    const head = html.match(/<head>([\s\S]*?)<\/head>/)?.[1];
    assert.ok(head, 'Head ausente');
    const tags = new Map();
    for (const match of head.matchAll(/<(title|meta|link)\b([^>]*?)>(?:([^<]*)<\/title>)?/g)) {
        const attributes = Object.fromEntries([...match[2].matchAll(/([\w:-]+)="([^"]*)"/g)]
            .map(([, name, value]) => [name, unescapeHtml(value)]));
        const key = attributes['data-seo'];
        if (!key) continue;
        assert.ok(!tags.has(key), `Tag SEO duplicada: ${key}`);
        delete attributes['data-seo'];
        tags.set(key, { key, tag: match[1], attributes, ...(match[3] === undefined ? {} : { text: unescapeHtml(match[3]) }) });
    }
    assert.equal((head.match(/<title\b/g) ?? []).length, 1, 'Deve existir exatamente um título');
    return tags;
};
const assertSeo = (html, url) => {
    const tags = parseHead(html);
    const title = tags.get('title')?.text;
    const description = tags.get('description')?.attributes.content;
    const canonical = `https://sinalize.org${url}`;
    const content = key => tags.get(key)?.attributes.content;
    assert.ok(title?.endsWith(' | Sinalize!'), `Título SEO inválido: ${url}`);
    assert.ok(description?.trim(), `Descrição SEO ausente: ${url}`);
    assert.ok(!titleSet.has(title), `Título SEO duplicado: ${url}`);
    assert.ok(!descriptionSet.has(description), `Descrição SEO duplicada: ${url}`);
    titleSet.add(title);
    descriptionSet.add(description);
    assert.equal(tags.get('canonical')?.attributes.href, canonical, `Canonical incorreto: ${url}`);
    assert.equal(content('og:url'), canonical);
    assert.equal(content('og:title'), title);
    assert.equal(content('og:description'), description);
    assert.equal(content('og:locale'), 'pt_BR');
    assert.equal(content('og:site_name'), 'Sinalize!');
    assert.equal(content('og:type'), url.startsWith('/artigos/') ? 'article' : 'website');
    assert.equal(content('og:image'), 'https://sinalize.org/social-preview.png');
    assert.equal(content('og:image:type'), 'image/png');
    assert.equal(content('og:image:width'), '1200');
    assert.equal(content('og:image:height'), '630');
    assert.ok(content('og:image:alt'));
    assert.equal(content('twitter:card'), 'summary_large_image');
    assert.equal(content('twitter:title'), title);
    assert.equal(content('twitter:description'), description);
    assert.equal(content('twitter:image'), content('og:image'));
    assert.equal(content('twitter:image:alt'), content('og:image:alt'));
    assert.ok(!tags.has('robots'), `Página pública não deve receber noindex: ${url}`);
    pageHeads.set(url, tags);
};
const assertPage = (file, url, expected) => {
    const html = read(file);
    assert.ok(html.includes('<html lang="pt-BR">'), `Idioma incorreto: ${url}`);
    assert.ok(html.includes(`data-prerendered-path="${url.replaceAll('&', '&amp;')}"`), `Identidade inválida: ${url}`);
    assert.ok(html.includes('<h1'), `H1 ausente: ${url}`);
    assert.ok(html.includes(expected), `Conteúdo ausente: ${url}`);
    assertSeo(html, url);
    // Os arquivos de JS e CSS precisam pertencer ao build do cliente.
    for (const match of html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)) {
        assert.ok(existsSync(join(dist, match[1])), `Asset inexistente: ${match[1]}`);
    }
    return html;
};

assertPage('index.html', '/', 'Aprenda Libras na Prática');
const coursesPage = assertPage('cursos.html', '/cursos', 'Primeiros Sinais');
const dictionaryPage = assertPage('dicionario.html', '/dicionario', 'Qual palavra você quer aprender a sinalizar?');
assertPage('pura-libras.html', '/pura-libras', 'Biblioteca de vídeos curados em Libras');
const articleList = assertPage('artigos.html', '/artigos', 'Por onde começar a aprender Libras?');
const articleUrls = [...new Set([...articleList.matchAll(/href="(\/artigos\/[a-z0-9-]+)"/g)].map(match => match[1]))];
const articlePages = new Map();
assert.ok(articleUrls.length > 0, 'Nenhum artigo publicado encontrado na listagem');
for (const url of articleUrls) {
    const html = assertPage(`${url}.html`, url, '<article ');
    assert.ok(html.includes('<h2'), `Corpo do artigo ausente: ${url}`);
    assert.ok(!html.includes('Artigo não encontrado'), `Artigo inválido: ${url}`);
    articlePages.set(url, html);
}

const modules = JSON.parse(readFileSync('src/assets/modules.json', 'utf8'));
// RESP-02: verifica a estrutura responsiva dos cards e players, os
// destinos reais das aulas e a identificação acessível da aula atual.
const parseAttributes = tag => Object.fromEntries(
    [...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map(([, key, value]) => [key, unescapeHtml(value)]),
);
const hasClasses = (attributes, classes, context) => {
    const tokens = (attributes.class ?? '').split(/\s+/);
    for (const token of classes) assert.ok(tokens.includes(token), `Classe ausente (${token}): ${context}`);
};

// RESP-04: a coluna de leitura, a navegação e a estrutura semântica das
// tabelas são compartilhadas por todos os artigos, inclusive no HTML estático.
const articleLinks = [];
for (const [url, html] of articlePages) {
    const article = html.match(/<article\b([^>]*)>([\s\S]*?)<\/article>/);
    assert.ok(article, `Artigo ausente: ${url}`);
    hasClasses(parseAttributes(article[1]), ['article-content', 'prose-base', 'sm:prose-lg', 'w-full', 'min-w-0', 'max-w-[52rem]', 'px-4', 'sm:px-6', 'lg:px-8'], url);
    const body = article[2];
    const links = [...body.matchAll(/<a\b([^>]*)>/g)].map(([, tag]) => parseAttributes(tag));
    const backLinks = links.filter(link => (link.class ?? '').split(/\s+/).includes('article-back-link'));
    assert.equal(backLinks.length, 1, `Navegação de retorno duplicada ou ausente: ${url}`);
    hasClasses(backLinks[0], ['inline-flex', 'min-h-11', 'underline'], url);
    assert.equal(backLinks[0].href, '/artigos');
    assert.ok(body.includes('aria-label="Navegação de artigos"'));
    const tables = [...body.matchAll(/<table\b[^>]*>[\s\S]*?<\/table>/g)];
    const wrappedTables = [...body.matchAll(/<div\b([^>]*class="article-table-scroll"[^>]*)>\s*(<table\b[^>]*>[\s\S]*?<\/table>)\s*<\/div>/g)];
    assert.equal(wrappedTables.length, tables.length, `Tabela sem área de rolagem própria: ${url}`);
    for (const [, attrs, table] of wrappedTables) {
        const region = parseAttributes(attrs);
        assert.equal(region.role, 'region');
        assert.ok(region['aria-label']);
        assert.equal(region.tabindex, '0', `Tabela inacessível via teclado: ${url}`);
        assert.ok(table.includes('<thead>') && table.includes('<tbody>'), `Estrutura de tabela incorreta: ${url}`);
        for (const [, th] of table.matchAll(/<th\b([^>]*)>/g)) assert.equal(parseAttributes(th).scope, 'col');
    }
    for (const link of links) {
        if (link.href?.startsWith('/') && !link.href.startsWith('//')) {
            assert.equal(link['data-discover'], 'true', `Link interno fora do roteador: ${link.href}`);
            articleLinks.push(link.href);
        }
        // Não abrir uma nova aba sem indicação editorial explícita.
        assert.ok(!link.target, `Destino de aba alterado: ${link.href}`);
    }
}
const articleCss = [...articlePages.values()][0].match(/href="(\/assets\/[^" ]+\.css)"/)?.[1];
assert.ok(articleCss, 'CSS dos artigos ausente');
const articleStyles = read(articleCss.slice(1));
assert.match(articleStyles, /\.article-table-scroll\{[^}]*overflow-x:auto/);
assert.match(articleStyles, /\.article-content a\{[^}]*overflow-wrap:anywhere/);

// RESP-03: a busca ocupa a largura útil, sem reservar uma tela vazia. O
// formulário empilha os controles no celular e usa uma linha no tablet/desktop.
const dictionaryPanel = parseAttributes(dictionaryPage.match(/<div\b([^>]*class="dictionary-panel[^"]*"[^>]*)>/)?.[1] ?? '');
hasClasses(dictionaryPanel, ['w-full', 'max-w-lg', 'min-w-0', 'gap-4', 'sm:gap-6'], '/dicionario');
assert.ok(!dictionaryPanel.class?.includes('min-h-screen'));
const searchCard = parseAttributes(dictionaryPage.match(/<section\b([^>]*class="dictionary-search[^"]*"[^>]*)>/)?.[1] ?? '');
hasClasses(searchCard, ['w-full', 'min-w-0', 'p-3', 'sm:p-6'], 'Busca do dicionário');
const searchForm = dictionaryPage.match(/<form\b[^>]*role="search"[^>]*>([\s\S]*?)<\/form>/)?.[1];
assert.ok(searchForm, 'Formulário de busca ausente');
assert.ok(searchForm.includes('for="search-input"'), 'Rótulo do campo de busca ausente');
const searchGrid = parseAttributes(searchForm.match(/<div\b([^>]*class="grid[^"]*"[^>]*)>/)?.[1] ?? '');
hasClasses(searchGrid, ['grid-cols-1', 'sm:grid-cols-[minmax(0,1fr)_auto]'], 'Layout da busca');
const searchInput = parseAttributes(searchForm.match(/<input\b([^>]*)>/)?.[1] ?? '');
assert.equal(searchInput.type, 'search');
assert.equal(searchInput.enterKeyHint, 'search');
assert.equal(searchInput['aria-invalid'], 'false');
hasClasses(searchInput, ['min-w-0', 'w-full', 'min-h-11', 'text-base'], 'Campo de busca');
const searchButton = parseAttributes(searchForm.match(/<button\b([^>]*)>/)?.[1] ?? '');
assert.equal(searchButton.type, 'submit');
hasClasses(searchButton, ['w-full', 'sm:w-auto', 'min-h-11'], 'Botão Buscar');
assert.ok(/Buscar\s*<\/button>/.test(searchForm), 'Nome visível do botão ausente');
assert.ok(!dictionaryPage.includes('dictionary-video-player'), 'Nenhum vídeo deve aparecer antes da busca');

const coursePlayers = html => [...html.matchAll(/<div\b([^>]*\bclass="course-video[^"]*"[^>]*)>\s*<video\b([^>]*)>/g)]
    .map(([, wrapper, player]) => ({ wrapper: parseAttributes(wrapper), player: parseAttributes(player) }));
const assertCoursePlayer = ({ wrapper, player }, src, autoplay, context, preload = 'metadata') => {
    assert.equal(player.src, src, `Origem de vídeo incorreta: ${context}`);
    assert.ok(player.title?.trim(), `Título do vídeo ausente: ${context}`);
    assert.ok('controls' in player && 'playsInline' in player, `Controles ou reprodução inline ausentes: ${context}`);
    assert.equal('autoPlay' in player, autoplay, `Autoplay inesperado: ${context}`);
    assert.equal(player.preload, preload, `Pré-carregamento incorreto: ${context}`);
    hasClasses(wrapper, ['w-full', 'min-w-0', 'aspect-video'], context);
    hasClasses(player, ['w-full', 'h-full', 'object-contain'], context);
};
const moduleCards = html => [...html.matchAll(/<article\b([^>]*\bclass="module-card[^"]*"[^>]*)>([\s\S]*?)<\/article>/g)];
const assertModuleCard = (match, module, currentVideoId) => {
    const [, attributes, body] = match;
    hasClasses(parseAttributes(attributes), ['w-full', 'max-w-3xl', 'min-w-0', 'p-3', 'sm:p-6'], module.title);
    assert.ok(body.includes(module.title), `Título do módulo ausente: ${module.title}`);
    const players = coursePlayers(body);
    assert.equal(players.length, 1);
    assertCoursePlayer(players[0], module.videoUrl, false, module.title, currentVideoId === undefined ? 'metadata' : 'none');
    const links = [...body.matchAll(/<a\b([^>]*)>/g)].map(([, tag]) => parseAttributes(tag));
    assert.deepEqual(links.map(link => link.href), module.classes.map(lesson =>
        `/aulas?modulo=${module.id}&video=${lesson.videoId}`));
    for (const [index, link] of links.entries()) {
        hasClasses(link, ['min-h-11', 'min-w-0', 'flex'], link.href);
        assert.equal(link['aria-current'], module.classes[index].videoId === currentVideoId ? 'page' : undefined);
    }
};
const cards = moduleCards(coursesPage);
assert.equal(cards.length, modules.length, 'Cards dos cursos ausentes');
for (const [index, module] of modules.entries()) assertModuleCard(cards[index], module);
assert.equal(coursePlayers(coursesPage).length, modules.length);

const flashcards = JSON.parse(readFileSync('src/assets/flashcards.json', 'utf8'));
const lessons = modules.flatMap(module => module.classes.map(lesson => ({
    moduleId: module.id, ...lesson,
})));
for (const lesson of lessons) {
    const url = `/aulas?modulo=${lesson.moduleId}&video=${lesson.videoId}`;
    const html = assertPage(`_ssg/aulas/${lesson.moduleId}/${lesson.videoId}.html`, url, lesson.videoName);
    const videoFilename = lesson.videoFilename ?? `${lesson.videoId}.mp4`;
    const lessonSrc = `https://pub-53c058da4b9543a8b580f5adffb6a867.r2.dev/classes_videos/${encodeURIComponent(videoFilename)}`;
    assert.ok(html.includes(lessonSrc), `Vídeo incorreto: ${url}`);
    // A atividade é uma seção subordinada à videoaula, não um título concorrente.
    const studySection = html.match(/<section\b([^>]*aria-labelledby="study-cards-heading"[^>]*)>/);
    assert.ok(studySection, `Seção dos cartões ausente: ${url}`);
    hasClasses(parseAttributes(studySection[1]), ['mt-8', 'sm:mt-10', 'border-t', 'border-edge', 'pt-5', 'sm:pt-6'], url);
    const studyHeading = html.match(/<h3\b([^>]*id="study-cards-heading"[^>]*)>([^<]+)<\/h3>/);
    assert.ok(studyHeading && studyHeading[2].includes('cartões de estudo'), `Título da prática ausente: ${url}`);
    hasClasses(parseAttributes(studyHeading[1]), ['text-lg', 'sm:text-xl', 'font-semibold', 'text-ink'], url);
    const lessonSection = html.match(/<section\b[^>]*aria-label="Videoaula"[^>]*>\s*<h2\b([^>]*)>/);
    assert.ok(lessonSection && lessonSection.index < studySection.index, `A videoaula deve preceder a prática: ${url}`);
    hasClasses(parseAttributes(lessonSection[1]), ['text-2xl', 'sm:text-3xl', 'font-bold', 'text-brand-heading'], url);
    const lessonPlayers = coursePlayers(html);
    assert.equal(lessonPlayers.length, 2, `Videoaula e introdução esperadas: ${url}`);
    assertCoursePlayer(lessonPlayers[0], lessonSrc, true, url);
    const currentModule = moduleCards(html);
    assert.equal(currentModule.length, 1, `Módulo atual ausente: ${url}`);
    assertModuleCard(currentModule[0], modules.find(module => module.id === lesson.moduleId), lesson.videoId);

    // RESP-01: a face inicial é acessível, a outra não recebe foco enquanto oculta,
    // e os controles e a reprodução inline continuam presentes no HTML estático.
    const faces = [...html.matchAll(/<div\b[^>]*style="backface-visibility:hidden[^" ]*"[^>]*>/g)].map(match => match[0]);
    assert.equal(faces.length, 2, `Faces do flashcard ausentes: ${url}`);
    assert.ok(faces[0].includes('aria-hidden="false"') && !/\binert=/.test(faces[0]), `Frente inacessível: ${url}`);
    assert.ok(faces[1].includes('aria-hidden="true"') && faces[1].includes('inert=""'), `Verso oculto ainda interativo: ${url}`);
    const video = html.match(/<video\b[^>]*title="Vídeo em Libras"[^>]*>/i)?.[0];
    assert.ok(video && /\bcontrols=""/i.test(video) && /\bplaysinline=""/i.test(video), `Vídeo do flashcard sem controles ou reprodução inline: ${url}`);
    assert.equal(parseAttributes(video).preload, 'metadata', `Flashcard sem limite de pré-carregamento: ${url}`);
    // O cartão é identificado pelo seu ID, mas sua chave de mídia pode mudar.
    const firstCard = flashcards.find(card => lesson.flashcardId.includes(card.flashcardId));
    assert.ok(firstCard, `Primeiro flashcard não cadastrado: ${url}`);
    assert.equal(parseAttributes(video).src, `https://pub-53c058da4b9543a8b580f5adffb6a867.r2.dev/flashcard-page/${firstCard.flashcardUrl}`,
        `Arquivo do primeiro flashcard incorreto: ${url}`);
    const buttons = [...html.matchAll(/<button\b([^>]*)>([^<]*)<\/button>/g)];
    const findButton = label => buttons.find(match => match[2] === label)?.[1] ?? '';
    for (const label of ['Libras na Frente', 'Português na Frente', 'Clique para ver a Resposta', 'Voltar à pergunta', 'Cartão Anterior', 'Próximo Cartão']) {
        assert.ok(findButton(label).includes('min-h-11'), `Controle ausente ou sem altura mínima de toque (${label}): ${url}`);
    }
    assert.ok(findButton('Libras na Frente').includes('aria-pressed="true"'), `Modo inicial incorreto: ${url}`);
    assert.ok(findButton('Português na Frente').includes('aria-pressed="false"'), `Modo alternativo incorreto: ${url}`);
    assert.ok(findButton('Cartão Anterior').includes('disabled=""'), `Navegação anterior habilitada no primeiro cartão: ${url}`);
}
for (const href of articleLinks) {
    const path = href.split('#')[0];
    assert.ok(pageHeads.has(path), `Link de artigo não aponta para uma página pública: ${href}`);
}
// A mídia foi substituída na aula 108, mas a identidade pública deve permanecer.
const replacementLesson = lessons.find(lesson => lesson.moduleId === 2 && lesson.videoId === 108);
assert.ok(replacementLesson, 'O identificador público da aula 108 deve ser preservado');
assert.ok(!lessons.some(lesson => lesson.moduleId === 2 && lesson.videoId === 401), 'O arquivo 401.mp4 não é uma nova aula');
assert.ok(!existsSync(join(dist, '_ssg/aulas/2/401.html')), 'Não publicar uma aula experimental para o arquivo 401.mp4');
assert.ok(read('404.html').includes('Página não encontrada'), 'Página 404 estática ausente');
assert.ok(read('_spa.html').includes('<div id="root"></div>'), 'Fallback deve ter o root vazio');
const errorTags = parseHead(read('404.html'));
assert.equal(errorTags.get('robots')?.attributes.content, 'noindex', '404.html deve ter noindex');
assert.deepEqual([...errorTags.keys()].sort(), ['robots', 'title']);
// Sem noindex antecipado no shell: o crawler ainda precisa executar redirects legados.
assert.deepEqual([...parseHead(read('_spa.html')).keys()], ['title']);
const socialPreview = readFileSync(join(dist, 'social-preview.png'));
assert.equal(socialPreview.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
assert.equal(socialPreview.readUInt32BE(16), 1200);
assert.equal(socialPreview.readUInt32BE(20), 630);

// O sitemap deve conter exatamente as canônicas dos HTMLs públicos, sem
// fallbacks, aliases legados, arquivos internos ou duplicatas.
const sitemap = read('sitemap.xml');
const sitemapBody = sitemap.match(/^<\?xml version="1.0" encoding="UTF-8"\?>\s*<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">([\s\S]*?)<\/urlset>\s*$/)?.[1];
assert.ok(sitemapBody, 'Sitemap XML inválido ou ausente');
const entryPattern = /<url>\s*<loc>([^<]+)<\/loc>\s*<\/url>/g;
const locations = [...sitemapBody.matchAll(entryPattern)].map(([, location]) => {
    assert.ok(!location.replace(/&(amp|quot|lt|gt|apos);/g, '').includes('&'), `Entidade XML inválida: ${location}`);
    return unescapeHtml(location);
});
assert.equal(sitemapBody.replace(entryPattern, '').trim(), '', 'Entrada de sitemap inválida');
const canonicalUrls = [...pageHeads.values()].map(tags => tags.get('canonical').attributes.href);
assert.deepEqual(locations.sort(), canonicalUrls.sort(), 'Sitemap deve listar cada URL canônica exatamente uma vez');
assert.deepEqual(read('robots.txt').trim().split(/\r?\n/), [
    'User-agent: *',
    'Allow: /',
    'Sitemap: https://sinalize.org/sitemap.xml',
], 'robots.txt deve permitir rastreamento e anunciar o sitemap de produção');

// Importa o mesmo resolvedor do cliente através do Vite, sem abrir uma porta.
const seoServer = await createServer({
    configFile: false,
    appType: 'custom',
    optimizeDeps: { noDiscovery: true, include: [] },
    server: { middlewareMode: true, ws: false, watch: null },
});
try {
    const { getPageMetadata, getSeoTags, publicPages } = await seoServer.ssrLoadModule('/src/seo/metadata.ts');
    const { syncSeoHead } = await seoServer.ssrLoadModule('/src/seo/syncHead.ts');
    const { getScrollTarget } = await seoServer.ssrLoadModule('/src/routes/scrollTarget.ts');

    // Os resultados aparecem só no cliente; renderizar os componentes com
    // entradas representativas permite verificar a estrutura de cada estado.
    const { ActiveTranslation } = await seoServer.ssrLoadModule('/src/shared/active-translation/ActiveTranslation.tsx');
    const { VideoTranslation } = await seoServer.ssrLoadModule('/src/shared/video-translation/VideoTranslation.tsx');
    const longWord = 'Acessibilidade'.repeat(8);
    const translation = renderToStaticMarkup(createElement(ActiveTranslation, { word: longWord }));
    const wordHeading = translation.match(/<h2\b([^>]*)>([^<]*)<\/h2>/);
    assert.equal(wordHeading?.[2], longWord);
    hasClasses(parseAttributes(wordHeading[1]), ['wrap-anywhere', 'vlibras-target-word'], 'Palavra pesquisada');
    assert.ok(translation.includes('aria-live="polite"'));
    const renderResult = (word, videoMap = {}, isMapLoading = false) =>
        renderToStaticMarkup(createElement(VideoTranslation, { word, videoMap, isMapLoading }));
    const loadingMap = renderResult('olá', {}, true);
    assert.ok(loadingMap.includes('Buscando vídeo...') && !loadingMap.includes('Vídeo indisponível'));
    assert.ok(!loadingMap.includes('<video '));
    for (const word of [longWord, 'constructor']) {
        const missing = renderResult(word);
        assert.ok(missing.includes('role="status"') && missing.includes('Vídeo indisponível'));
        assert.ok(!missing.includes('<video '));
    }
    for (const [word, map, filename] of [
        [' OLÁ ', { ola: '123' }, 'ola__123.mp4'],
        ['Olá', { ola1: '456' }, 'ola1__456.mp4'],
    ]) {
        const result = renderResult(word, map);
        const wrapper = parseAttributes(result.match(/<div\b([^>]*class="dictionary-video-player[^"]*"[^>]*)>/)?.[1] ?? '');
        const player = parseAttributes(result.match(/<video\b([^>]*)>/)?.[1] ?? '');
        assertCoursePlayer({ wrapper, player }, `https://pub-53c058da4b9543a8b580f5adffb6a867.r2.dev/sinalize-public-project/${filename}`, true, 'Vídeo do dicionário');
        assert.ok('loop' in player && 'muted' in player, 'Repetição e reprodução silenciosa preservadas');
        assert.ok(result.includes('role="status"') && result.includes('Buscando vídeo...'));
    }

    // A navegação interna deve iniciar no topo, sem apagar a posição quando
    // voltamos/avançamos no histórico nem interferir com a hidratação inicial.
    const homePosition = { left: 0, top: 860 };
    const dictionaryPosition = { left: 0, top: 240 };
    const top = { kind: 'position', position: { left: 0, top: 0 } };
    assert.deepEqual(getScrollTarget(null, 'home', 'POP', ''), { kind: 'preserve' });
    assert.deepEqual(getScrollTarget('home', 'home', 'POP', ''), { kind: 'preserve' });
    assert.deepEqual(getScrollTarget('home', 'dictionary', 'PUSH', ''), top);
    assert.deepEqual(getScrollTarget('legacy', 'courses', 'REPLACE', ''), top);
    assert.deepEqual(getScrollTarget('lesson-101', 'lesson-102', 'PUSH', ''), top);
    assert.deepEqual(getScrollTarget('dictionary', 'home', 'POP', '', homePosition), { kind: 'position', position: homePosition });
    assert.deepEqual(getScrollTarget('home', 'dictionary', 'POP', '', dictionaryPosition), { kind: 'position', position: dictionaryPosition });
    assert.deepEqual(getScrollTarget('home', 'unknown', 'POP', ''), { kind: 'preserve' });
    assert.deepEqual(getScrollTarget('home', 'article', 'PUSH', '#pr%C3%A1tica'), { kind: 'anchor', id: 'prática' });
    assert.deepEqual(getScrollTarget('home', 'article', 'PUSH', '#%'), { kind: 'anchor', id: '%' });

    const resolveTags = url => {
        const { pathname, search } = new URL(url, 'https://sinalize.org');
        return getSeoTags(getPageMetadata(pathname, search));
    };
    assert.equal(publicPages.length, pageHeads.size, 'Lista de páginas SEO deve corresponder às páginas SSG');
    for (const [url, tags] of pageHeads) {
        assert.deepEqual(new Map(resolveTags(url).map(tag => [tag.key, tag])), tags, `Head SSG e cliente diferentes: ${url}`);
    }
    assert.deepEqual(resolveTags('/artigos/?utm_source=teste#trecho'), resolveTags('/artigos'));
    assert.deepEqual(resolveTags('/aulas?utm_source=teste&video=101&modulo=1'), resolveTags('/aulas?modulo=1&video=101'));
    for (const url of ['/404', '/artigos/inexistente', '/aulas', '/aulas?modulo=1&video=999999',
        '/aulas?modulo=1&video=0101', '/_spa']) {
        const tags = resolveTags(url);
        assert.equal(tags.find(tag => tag.key === 'robots')?.attributes.content, 'noindex', `URL não indexável: ${url}`);
        assert.ok(!tags.some(tag => tag.key === 'canonical'), `Canonical indevido: ${url}`);
    }
    for (const url of ['/classes?moduleId=1&videoId=101', '/article?name=teste',
        '/aulas?modulo=1&video=101&moduleId=1', '/courses']) {
        assert.deepEqual(resolveTags(url).map(tag => tag.key), ['title'], `Metadados indevidos antes do redirect: ${url}`);
    }

    // DOM mínimo para exercitar a sincronização (não substitui um navegador).
    const elements = [];
    const head = {
        querySelectorAll: () => elements.filter(element => element.dataset.seo !== undefined),
        ownerDocument: { createElement: tag => ({
            tag, dataset: {}, attributes: {}, textContent: '',
            getAttribute(name) { return this.attributes[name] ?? null; },
            setAttribute(name, value) { this.attributes[name] = value; },
            remove() { elements.splice(elements.indexOf(this), 1); },
        }) },
        append: element => elements.push(element),
    };
    const unrelated = head.ownerDocument.createElement('meta');
    head.append(unrelated);
    const verifyNavigation = url => {
        const tags = resolveTags(url);
        syncSeoHead(head, tags);
        assert.equal(head.querySelectorAll().length, tags.length, `Tags antigas/duplicadas: ${url}`);
        for (const tag of tags) {
            const element = elements.find(element => element.dataset.seo === tag.key);
            assert.ok(element, `Tag faltante após navegação: ${tag.key}`);
            assert.deepEqual(element.attributes, tag.attributes);
            if (tag.text !== undefined) assert.equal(element.textContent, tag.text);
        }
        assert.ok(elements.includes(unrelated), 'Elementos não gerenciados do head devem permanecer');
    };
    for (const url of ['/', '/', '/cursos', '/aulas?modulo=1&video=101', '/artigos/por-onde-comecar-a-aprender-libras',
        '/404', '/article?name=teste', '/artigos', '/']) verifyNavigation(url);
} finally {
    await seoServer.close();
}

// Valida o middleware de preview sem abrir portas (também executável em CI).
const { config } = await loadConfigFromFile({ command: 'serve', mode: 'production', isPreview: true });
const plugin = config.plugins.find(plugin => plugin.name === 'sinalize-preview-static-routes');
assert.ok(plugin);
let middleware;
plugin.configurePreviewServer({
    config: { root: process.cwd(), build: { outDir: 'dist' } },
    middlewares: { use: fn => { middleware = fn; } },
});
function mapRequest(url) {
    const req = { url, method: 'GET' };
    let redirect;
    middleware(req, {
        writeHead(status, headers) { redirect = { status, location: headers.Location }; },
        end() {},
    }, () => {});
    return redirect ?? req.url;
}
const deployment = JSON.parse(readFileSync('vercel.json', 'utf8'));
const rewrite = deployment.rewrites.find(rule => rule.source === '/aulas' && rule.has);
assert.ok(rewrite, 'Rewrite da Vercel para aulas ausente');
for (const { moduleId, videoId } of lessons) {
    const url = `/aulas?modulo=${moduleId}&video=${videoId}`;
    const file = `/_ssg/aulas/${moduleId}/${videoId}.html`;
    assert.equal(mapRequest(url), file);
    assert.equal(mapRequest(`/aulas?video=${videoId}&utm_source=teste&modulo=${moduleId}`), file);
    // Confere que as capturas de query do deploy correspondem ao arquivo.
    const params = new URL(url, 'https://sinalize.org').searchParams;
    const captures = {};
    for (const rule of rewrite.has) {
        const match = params.get(rule.key)?.match(new RegExp(`^${rule.value}$`));
        assert.ok(match);
        Object.assign(captures, match.groups);
    }
    const destination = rewrite.destination.replace(/:(\w+)/g, (_, key) => captures[key]);
    assert.equal(destination + '.html', file);
}
assert.equal(mapRequest('/classes?moduleId=1&videoId=101'), '/_spa.html');
assert.equal(mapRequest('/article?name=Estrat%C3%A9gias'), '/_spa.html');
assert.equal(mapRequest('/aulas?modulo=1&video=101&moduleId=1'), '/_spa.html');
assert.equal(mapRequest('/aulas?modulo=1&video=999999'), '/_spa.html');
assert.deepEqual(mapRequest('/_ssg/aulas/1/101'), { status: 308, location: '/aulas?modulo=1&video=101' });
assert.deepEqual(mapRequest('/artigos/?utm_source=teste'), { status: 308, location: '/artigos?utm_source=teste' });
assert.equal(mapRequest('/artigos/inexistente'), '/artigos/inexistente');
assert.equal(mapRequest('/sitemap.xml'), '/sitemap.xml');
assert.equal(mapRequest('/robots.txt'), '/robots.txt');
assert.ok(!deployment.rewrites.some(rule => rule.source === '/(.*)'), 'Não reescrever páginas públicas para a home');

console.log(`[SSG/SEO] ${pageHeads.size} páginas: conteúdo, assets, rotas, fallback legado, metadados, sincronização do head, sitemap, robots.txt e estrutura responsiva dos cursos, flashcards, dicionário e artigos verificados.`);
