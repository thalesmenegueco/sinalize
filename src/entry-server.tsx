import { createElement } from 'react';
import { renderToStaticMarkup, renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from './App';
import { fallbackMetadata, getPageMetadata, getSeoTags, publicPages, siteOrigin } from './seo/metadata';

// A mesma lista utilizada pela navegação cliente fornece as páginas do build.
export const pages = publicPages;
export { siteOrigin };

export function renderHead(url: string | null) {
    const location = url === null ? null : new URL(url, siteOrigin);
    const metadata = location ? getPageMetadata(location.pathname, location.search) : fallbackMetadata;
    return renderToStaticMarkup(<>
        {getSeoTags(metadata).map(({ key, tag, attributes, text }) =>
            createElement(tag, { ...attributes, key, 'data-seo': key }, text)
        )}
    </>);
}

export function render(url: string) {
    return renderToString(
        <StaticRouter location={url}>
            <App />
        </StaticRouter>
    );
}
