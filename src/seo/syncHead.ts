import type { getSeoTags } from './metadata';

// Sincroniza somente as tags gerenciadas pelo SEO; preserva ícone, viewport,
// scripts, estilos e outros elementos do head. Também é idempotente na hidratação.
export function syncSeoHead(head: HTMLHeadElement, tags: ReturnType<typeof getSeoTags>) {
    const remaining = new Map<string, HTMLElement>();
    for (const element of head.querySelectorAll<HTMLElement>('[data-seo]')) {
        const key = element.dataset.seo!;
        if (remaining.has(key)) element.remove();
        else remaining.set(key, element);
    }

    for (const { key, tag, attributes, text } of tags) {
        let element = remaining.get(key);
        if (!element) {
            element = head.ownerDocument.createElement(tag);
            element.dataset.seo = key;
            head.append(element);
        }
        remaining.delete(key);
        for (const [name, value] of Object.entries(attributes)) {
            if (element.getAttribute(name) !== value) element.setAttribute(name, value);
        }
        if (text !== undefined && element.textContent !== text) element.textContent = text;
    }

    // Remove canonical, OG e descrição anteriores em páginas sem conteúdo;
    // remove também o noindex da página 404 ao voltar a uma página pública.
    for (const element of remaining.values()) element.remove();
}
