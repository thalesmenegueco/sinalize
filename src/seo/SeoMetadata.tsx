import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { getPageMetadata, getSeoTags } from './metadata';
import { syncSeoHead } from './syncHead';

// O build já entrega o head completo. Este componente só o mantém atualizado
// quando o visitante navega pelo cliente (inclusive voltar/avançar no histórico).
export default function SeoMetadata() {
    const { pathname, search } = useLocation();

    useEffect(() => {
        syncSeoHead(document.head, getSeoTags(getPageMetadata(pathname, search)));
    }, [pathname, search]);

    return null;
}
