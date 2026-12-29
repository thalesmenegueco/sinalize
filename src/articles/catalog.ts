// O slug é um identificador público estável, independente do nome do arquivo
// Markdown e do título exibido. Não alterá-lo ao revisar o título do artigo.
interface Article {
    slug: string;
    filename: string;
    title: string;
    description: string;
    icon: string;
    // Nomes publicados nas URLs antigas, preservados mesmo se o arquivo mudar.
    legacyNames?: string[];
}

export const articles: Article[] = [
    {
        slug: 'por-onde-comecar-a-aprender-libras',
        filename: 'Por onde começar a aprender Libras',
        legacyNames: ['Por onde começar a aprender Libras'],
        title: 'Por onde começar a aprender Libras?',
        description: 'Descubra por onde começar a aprender Libras: pratique cumprimentos, apresentações, compreensão visual e sua primeira conversa com atividades guiadas.',
        icon: '🧭',
    },
    {
        slug: 'como-manter-uma-conversa-sabendo-poucos-sinais',
        filename: 'Como manter uma conversa sabendo poucos sinais',
        title: 'Como manter uma conversa sabendo poucos sinais?',
        description: 'Descubra como participar de pequenas conversas em Libras com o repertório que você já tem: trocar informações, pedir esclarecimentos e praticar com exemplos.',
        icon: '💬',
    },
    {
        slug: 'libras-nao-e-portugues-sinalizado',
        filename: 'Libras não é português sinalizado',
        title: 'Libras não é português sinalizado',
        description: 'Entenda as diferenças entre Libras e português sinalizado, o papel da gramática, das expressões não manuais e do espaço, e como estudar mensagens completas.',
        icon: '🧩',
    },
    {
        slug: 'como-desenvolver-a-compreensao-visual-em-libras',
        filename: 'Como desenvolver a compreensão visual em Libras',
        title: 'Como desenvolver a compreensão visual em Libras?',
        description: 'Aprenda a acompanhar mensagens em Libras, identificar ideias e detalhes, e verificar sua compreensão com atividades em vídeo e flashcards.',
        icon: '👁️',
    },
    {
        slug: 'estrategias-para-aprender-libras',
        filename: 'Estratégias para Aprender Libras',
        legacyNames: ['Estratégias para Aprender Libras'],
        title: 'Estratégias para Aprender Libras',
        description: 'Conheça estratégias para estudar Libras, como prática comunicativa, contato com sinalizantes, exercícios de compreensão visual e gravação em vídeo.',
        icon: '📚',
    },
];

export function findArticleByLegacyName(name: string) {
    const filename = name.endsWith('.md') ? name.slice(0, -3) : name;
    return articles.find(article => article.legacyNames?.includes(filename));
}
