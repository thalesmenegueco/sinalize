import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from './App';
import { articles } from './articles/catalog';
import modules from './assets/modules.json';
import { articlePath, lessonPath, paths } from './routes/paths';
import { lessonHtmlPath } from './routes/renderPaths';

// A lista é gerada a partir das mesmas fontes de dados utilizadas no cliente.
export const pages = [
    { url: paths.home, file: '/index.html' },
    ...[paths.courses, paths.dictionary, paths.articles, paths.puraLibras].map(url => ({
        url,
        file: `${url}.html`,
    })),
    ...articles.map(article => ({
        url: articlePath(article.slug),
        file: `${articlePath(article.slug)}.html`,
    })),
    ...modules.flatMap(module => module.classes.map(lesson => ({
        url: lessonPath(module.id, lesson.videoId),
        file: lessonHtmlPath(module.id, lesson.videoId),
    }))),
];

export function render(url: string) {
    return renderToString(
        <StaticRouter location={url}>
            <App />
        </StaticRouter>
    );
}
