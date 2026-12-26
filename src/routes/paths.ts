// Endereços públicos do Sinalize. Os nomes internos dos componentes e dados
// podem continuar em inglês sem afetar as URLs.
export const paths = {
    home: '/',
    courses: '/cursos',
    dictionary: '/dicionario',
    lessons: '/aulas',
    articles: '/artigos',
    puraLibras: '/pura-libras',
    about: '/sobre',
} as const;

export const legacyPaths = {
    '/courses': paths.courses,
    '/dictionary': paths.dictionary,
    '/articles-list': paths.articles,
    '/puralibras': paths.puraLibras,
} as const;

export function lessonPath(moduleId: number, videoId: number) {
    return `${paths.lessons}?${new URLSearchParams({ modulo: String(moduleId), video: String(videoId) })}`;
}

export function articlePath(slug: string) {
    return `${paths.articles}/${slug}`;
}

// Preserva os parâmetros não relacionados à migração e prioriza os novos
// nomes caso uma URL contenha tanto os parâmetros antigos quanto os novos.
export function migrateLessonSearch(search: string) {
    const params = new URLSearchParams(search);
    for (const [legacy, current] of [['moduleId', 'modulo'], ['videoId', 'video']]) {
        const value = params.get(legacy);
        if (!params.has(current) && value !== null) {
            params.set(current, value);
        }
        params.delete(legacy);
    }
    return params.toString();
}
