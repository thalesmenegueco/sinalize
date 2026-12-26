import { articles } from '../articles/catalog';
import modules from '../assets/modules.json';
import { articlePath, lessonPath, legacyPaths, paths } from '../routes/paths';
import { lessonHtmlPath, renderPath } from '../routes/renderPaths';
import type { ClassModule } from '../types/module';

export const siteOrigin = 'https://sinalize.org';
const siteName = 'Sinalize!';
const courseModules: ClassModule[] = modules;
const shareImage = {
    url: `${siteOrigin}/social-preview.png`,
    width: '1200',
    height: '630',
    alt: 'Sinalize! — Aprenda Libras na prática. Cursos gratuitos, dicionário, artigos e vídeos.',
};

interface PublicPage {
    url: string;
    file: string;
    title: string;
    description: string;
    type: 'website' | 'article';
}

interface NonPublicPage {
    title: string;
    noindex: boolean;
}

type PageMetadata = PublicPage | NonPublicPage;

function section(url: string, title: string, description: string): PublicPage {
    return {
        url,
        file: url === '/' ? '/index.html' : `${url}.html`,
        title: brandedTitle(title),
        description,
        type: 'website',
    };
}

function brandedTitle(title: string, qualifier = '') {
    if (!title.trim()) throw new Error('Título SEO ausente');
    return `${title.trim()}${qualifier} | ${siteName}`;
}

// Fonte única das páginas indexáveis, também utilizada pelo build SSG.
// Artigos e aulas herdam seus títulos e descrições dos catálogos de conteúdo.
export const publicPages: PublicPage[] = [
    section(paths.home, 'Aprenda Libras na prática e de graça',
        'Aprenda Libras com cursos gratuitos, videoaulas, flashcards, dicionário de sinais e artigos. Pratique a comunicação desde os primeiros sinais.'),
    section(paths.courses, 'Cursos gratuitos de Libras para iniciantes',
        'Aprenda a cumprimentar, se apresentar e conversar em Libras. Siga módulos com videoaulas curtas e flashcards para praticar compreensão e produção.'),
    section(paths.dictionary, 'Dicionário de Libras — consulte sinais em vídeo',
        'Busque uma palavra em português e consulte o sinal correspondente em Libras em vídeo. Um recurso gratuito de consulta rápida para seus estudos.'),
    section(paths.articles, 'Artigos sobre Libras e aprendizagem',
        'Leia artigos em português sobre como aprender Libras, desenvolver a comunicação e praticar a compreensão visual da língua brasileira de sinais.'),
    section(paths.puraLibras, 'Pura Libras — vídeos em língua de sinais',
        'Explore uma biblioteca de vídeos em Libras selecionados para praticar a compreensão visual, com filtros por legenda, áudio e outros recursos.'),
    section(paths.about, 'Sobre o Sinalize! — metodologia e projeto',
        'Conheça a proposta gratuita de aprendizagem de Libras, a metodologia comunicativa, os recursos educacionais e os critérios editoriais do Sinalize!'),
    ...articles.map(article => ({
        url: articlePath(article.slug),
        file: `${articlePath(article.slug)}.html`,
        title: brandedTitle(article.title),
        description: article.description,
        type: 'article' as const,
    })),
    ...courseModules.flatMap(module => module.classes.map(lesson => ({
        url: lessonPath(module.id, lesson.videoId),
        file: lessonHtmlPath(module.id, lesson.videoId),
        title: brandedTitle(lesson.videoName, ' — Aula de Libras'),
        description: lesson.description,
        type: 'website' as const,
    }))),
];

// O shell também atende URLs legadas válidas. Não colocar noindex antes
// da execução do roteador: buscadores podem deixar de executar o redirect.
export const fallbackMetadata: NonPublicPage = { title: siteName, noindex: false };
const notFoundMetadata: NonPublicPage = { title: `Página não encontrada | ${siteName}`, noindex: true };

export function getPageMetadata(pathname: string, search: string): PageMetadata {
    // URLs legadas são tratadas pelo roteador; não recebem metadados
    // específicos de uma página pública enquanto aguardam o redirecionamento.
    const path = pathname.replace(/\/+$/, '') || '/';
    if (Object.hasOwn(legacyPaths, path) || path === '/article' || path === '/classes') {
        return fallbackMetadata;
    }
    if (path === paths.lessons) {
        const params = new URLSearchParams(search);
        if (params.has('moduleId') || params.has('videoId')) return fallbackMetadata;
        const validId = /^[1-9][0-9]*$/;
        if (!validId.test(params.get('modulo') ?? '') || !validId.test(params.get('video') ?? '')) {
            return notFoundMetadata;
        }
    }
    const url = renderPath(pathname, search);
    return publicPages.find(page => page.url === url) ?? notFoundMetadata;
}

interface HeadTag {
    key: string;
    tag: 'title' | 'meta' | 'link';
    attributes: Record<string, string>;
    text?: string;
}

// A mesma descrição declarativa do head é renderizada no build e sincronizada
// durante a navegação React, sem duplicar tags ou depender de um serviço externo.
export function getSeoTags(metadata: PageMetadata): HeadTag[] {
    const meta = (key: string, value: string, attribute: 'name' | 'property' = 'name'): HeadTag => ({
        key, tag: 'meta', attributes: { [attribute]: key, content: value },
    });
    const og = (key: string, value: string) => meta(`og:${key}`, value, 'property');
    const title: HeadTag = { key: 'title', tag: 'title', attributes: {}, text: metadata.title };
    if ('noindex' in metadata) return metadata.noindex ? [title, meta('robots', 'noindex')] : [title];

    const canonical = new URL(metadata.url, siteOrigin).href;
    return [
        title,
        meta('description', metadata.description),
        { key: 'canonical', tag: 'link', attributes: { rel: 'canonical', href: canonical } },
        og('title', metadata.title),
        og('description', metadata.description),
        og('url', canonical),
        og('type', metadata.type),
        og('site_name', siteName),
        og('locale', 'pt_BR'),
        og('image', shareImage.url),
        og('image:type', 'image/png'),
        og('image:width', shareImage.width),
        og('image:height', shareImage.height),
        og('image:alt', shareImage.alt),
        meta('twitter:card', 'summary_large_image'),
        meta('twitter:title', metadata.title),
        meta('twitter:description', metadata.description),
        meta('twitter:image', shareImage.url),
        meta('twitter:image:alt', shareImage.alt),
    ];
}
