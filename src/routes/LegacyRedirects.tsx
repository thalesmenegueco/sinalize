import { Navigate, useLocation } from 'react-router-dom';
import { findArticleByLegacyName } from '../articles/catalog';
import ClassPage from '../pages/class-page';
import { articlePath, migrateLessonSearch, paths, legacyPaths } from './paths';

export function LegacyPageRedirect({ path }: { path: keyof typeof legacyPaths }) {
    const { search, hash } = useLocation();
    return <Navigate replace to={{ pathname: legacyPaths[path], search, hash }} />;
}

export function LessonRoute() {
    const { pathname, search, hash } = useLocation();
    const params = new URLSearchParams(search);
    if (pathname !== paths.lessons || params.has('moduleId') || params.has('videoId')) {
        return <Navigate replace to={{ pathname: paths.lessons, search: migrateLessonSearch(search), hash }} />;
    }
    return <ClassPage />;
}

export function LegacyArticleRedirect() {
    const { search, hash } = useLocation();
    const params = new URLSearchParams(search);
    // URLSearchParams já decodifica espaços e acentos do link antigo.
    const article = findArticleByLegacyName(params.get('name') ?? '');
    params.delete('name');
    return <Navigate replace to={{
        pathname: article ? articlePath(article.slug) : paths.articles,
        search: params.toString(),
        hash,
    }} />;
}
