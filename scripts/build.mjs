import { build } from 'vite';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const dist = resolve('dist');
// O bundle Node é temporário, fora do diretório publicado, e resolve
// as dependências React normalmente a partir de node_modules.
const serverDir = await mkdtemp(resolve('node_modules/.sinalize-ssg-'));
const rootMarker = '<div id="root"></div>';
const headMarker = '<title data-seo="title">Sinalize!</title>';
const escapeAttribute = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
const escapeXml = value => escapeAttribute(value).replaceAll('>', '&gt;').replaceAll("'", '&apos;');

try {
    await build({ build: { outDir: dist } });
    await build({
        build: {
            ssr: 'src/entry-server.tsx',
            outDir: serverDir,
            emptyOutDir: true,
            copyPublicDir: false,
        },
    });

    const { pages, render, renderHead, siteOrigin } = await import(pathToFileURL(join(serverDir, 'entry-server.js')).href);
    const template = await readFile(join(dist, 'index.html'), 'utf8');
    if (!template.includes(rootMarker)) {
        throw new Error('O HTML do Vite não contém o marcador de pré-renderização.');
    }
    if (!template.includes(headMarker)) {
        throw new Error('O HTML do Vite não contém o marcador de metadados SEO.');
    }
    const templateWithHead = url => template.replace(headMarker, () => renderHead(url));

    // As rotas legadas e aulas sem correspondência ainda precisam do
    // roteador cliente; o fallback não contém o HTML da página inicial.
    await writeFile(join(dist, '_spa.html'), templateWithHead(null));

    const urls = new Set();
    const files = new Set();

    const titles = new Set();
    const descriptions = new Set();
    for (const { url, file, title, description } of pages) {
        if (urls.has(url) || files.has(file)) throw new Error(`Rota SSG duplicada: ${url}`);
        if (!title?.trim() || !description?.trim() || titles.has(title) || descriptions.has(description)) {
            throw new Error(`Título ou descrição SEO ausente ou duplicado: ${url}`);
        }
        urls.add(url);
        files.add(file);
        titles.add(title);
        descriptions.add(description);
        const content = render(url);
        if (!content.includes('<h1') || content.includes('Artigo não encontrado')) {
            throw new Error(`Conteúdo SSG ausente ou inválido: ${url}`);
        }
        const html = templateWithHead(url).replace(rootMarker, () =>
            `<div id="root" data-prerendered-path="${escapeAttribute(url)}">${content}</div>`
        );
        const output = join(dist, file);
        await mkdir(dirname(output), { recursive: true });
        await writeFile(output, html);
        console.log(`[SSG] ${url} → ${file}`);
    }
    // A Vercel usa 404.html para responder com status 404 quando uma rota
    // estática não existe, sem transformar a página inicial em fallback.
    const notFound = templateWithHead('/404')
        .replace(rootMarker, () => `<div id="root" data-prerendered-path="/404">${render('/404')}</div>`);
    await writeFile(join(dist, '404.html'), notFound);
    console.log(`[SSG] ${pages.length} páginas públicas geradas + página 404.`);

    // Inclui somente as URLs públicas que passaram pela geração estática.
    // As aulas mantêm a query canônica, com & escapado para XML.
    const sitemap = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        ...[...urls].map(url => `  <url><loc>${escapeXml(new URL(url, siteOrigin).href)}</loc></url>`),
        '</urlset>',
        '',
    ].join('\n');
    await writeFile(join(dist, 'sitemap.xml'), sitemap);
    // Não impedir o rastreamento de redirects legados nem dos assets do site.
    await writeFile(join(dist, 'robots.txt'), [
        'User-agent: *',
        'Allow: /',
        `Sitemap: ${new URL('/sitemap.xml', siteOrigin).href}`,
        '',
    ].join('\n'));
    console.log(`[SEO] sitemap.xml gerado com ${urls.size} URLs canônicas + robots.txt.`);
} finally {
    await rm(serverDir, { recursive: true, force: true });
}
