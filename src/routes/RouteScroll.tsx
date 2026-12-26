import { useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { getScrollTarget, type ScrollPosition } from './scrollTarget';

// O BrowserRouter troca o conteúdo sem recarregar o documento. Reposicionamos
// a janela nas navegações internas, preservando o histórico e a carga inicial.
export default function RouteScroll() {
    const { key, hash } = useLocation();
    const navigationType = useNavigationType();
    const previousKey = useRef<string | null>(null);
    const positions = useRef(new Map<string, ScrollPosition>());

    useLayoutEffect(() => {
        const target = getScrollTarget(previousKey.current, key, navigationType, hash, positions.current.get(key));
        previousKey.current = key;

        // O efeito de layout roda depois que a nova rota foi renderizada e antes
        // da pintura, evitando exibir brevemente a página na posição anterior.
        if (target.kind === 'position') {
            window.scrollTo({ ...target.position, behavior: 'instant' });
        } else if (target.kind === 'anchor') {
            const element = document.getElementById(target.id);
            if (element) element.scrollIntoView({ behavior: 'instant', block: 'start' });
            else window.scrollTo({ left: 0, top: 0, behavior: 'instant' });
        }

        const savePosition = () => {
            positions.current.set(key, { left: window.scrollX, top: window.scrollY });
        };

        // Registrar durante a rolagem, não na troca de rota: nessa altura o
        // documento anterior pode já ter sido substituído ou encolhido.
        savePosition();
        window.addEventListener('scroll', savePosition, { passive: true });
        return () => window.removeEventListener('scroll', savePosition);
    }, [key, hash, navigationType]);

    return null;
}
