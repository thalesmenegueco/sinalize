import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createServer, loadConfigFromFile } from 'vite';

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
assertPage('cursos.html', '/cursos', 'Primeiros Sinais');
assertPage('dicionario.html', '/dicionario', 'Qual palavra você quer aprender a sinalizar?');
assertPage('pura-libras.html', '/pura-libras', 'Biblioteca de vídeos curados em Libras');
const articleList = assertPage('artigos.html', '/artigos', 'Por onde começar a aprender Libras?');
const articleUrls = [...new Set([...articleList.matchAll(/href="(\/artigos\/[a-z0-9-]+)"/g)].map(match => match[1]))];
assert.ok(articleUrls.length > 0, 'Nenhum artigo publicado encontrado na listagem');
for (const url of articleUrls) {
    const html = assertPage(`${url}.html`, url, '<article ');
    assert.ok(html.includes('<h2'), `Corpo do artigo ausente: ${url}`);
    assert.ok(!html.includes('Artigo não encontrado'), `Artigo inválido: ${url}`);
}

const modules = JSON.parse(readFileSync('src/assets/modules.json', 'utf8'));
const lessons = modules.flatMap(module => module.classes.map(lesson => ({
    moduleId: module.id, ...lesson,
})));
for (const lesson of lessons) {
    const url = `/aulas?modulo=${lesson.moduleId}&video=${lesson.videoId}`;
    const html = assertPage(`_ssg/aulas/${lesson.moduleId}/${lesson.videoId}.html`, url, lesson.videoName);
    assert.ok(html.includes(`classes_videos/${lesson.videoId}.mp4`), `Vídeo incorreto: ${url}`);
    assert.ok(html.includes('Cartões de Estudo'), `Flashcards ausentes: ${url}`);
}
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

console.log(`[SSG/SEO] ${pageHeads.size} páginas: conteúdo, assets, rotas, fallback legado, metadados, sincronização do head, sitemap e robots.txt verificados.`);
