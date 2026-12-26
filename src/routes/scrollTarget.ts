import type { NavigationType } from 'react-router-dom';

export interface ScrollPosition {
    left: number;
    top: number;
}

type ScrollTarget =
    | { kind: 'preserve' }
    | { kind: 'position'; position: ScrollPosition }
    | { kind: 'anchor'; id: string };

// A entrada do histórico (key) permite distinguir duas visitas à mesma URL.
export function getScrollTarget(
    previousKey: string | null,
    nextKey: string,
    navigationType: NavigationType,
    hash: string,
    savedPosition?: ScrollPosition,
): ScrollTarget {
    if (previousKey === null || previousKey === nextKey) return { kind: 'preserve' };

    if (navigationType === 'POP') {
        // Sem uma posição registrada, a restauração nativa fica a cargo do navegador.
        return savedPosition ? { kind: 'position', position: savedPosition } : { kind: 'preserve' };
    }

    if (hash.length > 1) {
        const id = hash.slice(1);
        try {
            return { kind: 'anchor', id: decodeURIComponent(id) };
        } catch {
            return { kind: 'anchor', id };
        }
    }

    return { kind: 'position', position: { left: 0, top: 0 } };
}
