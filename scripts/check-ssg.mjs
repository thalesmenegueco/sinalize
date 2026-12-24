import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { loadConfigFromFile } from 'vite';

const dist = resolve('dist');
const read = file => readFileSync(join(dist, file), 'utf8');
const assertPage = (file, url, expected) => {
    const html = read(file);
    assert.ok(html.includes('<html lang="pt-BR">'), `Idioma incorreto: ${url}`);
    assert.ok(html.includes(`data-prerendered-path="${url.replaceAll('&', '&amp;')}"`), `Identidade inválida: ${url}`);
    assert.ok(html.includes('<h1'), `H1 ausente: ${url}`);
    assert.ok(html.includes(expected), `Conteúdo ausente: ${url}`);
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
assert.ok(read('404.html').includes('content="noindex"'), 'Página 404 deve ter noindex');
assert.ok(read('_spa.html').includes('<div id="root"></div>'), 'Fallback deve ter o root vazio');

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
assert.ok(!deployment.rewrites.some(rule => rule.source === '/(.*)'), 'Não reescrever páginas públicas para a home');

console.log(`[SSG] ${5 + articleUrls.length + lessons.length} páginas, assets, rotas de aulas e fallback legado verificados.`);
