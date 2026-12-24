// Identidade da página renderizada: parâmetros de campanha e fragmentos
// não alteram o conteúdo estático. Nas aulas, os dois IDs são necessários.
import { lessonPath, paths } from './paths';

export function renderPath(pathname: string, search: string) {
    const path = pathname.replace(/\/+$/, '') || '/';
    if (path !== paths.lessons) return path;

    const params = new URLSearchParams(search);
    const moduleId = Number(params.get('modulo'));
    const videoId = Number(params.get('video'));
    return lessonPath(moduleId, videoId);
}

export function lessonHtmlPath(moduleId: number, videoId: number) {
    return `/_ssg/aulas/${moduleId}/${videoId}.html`;
}
