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
        description: 'Um guia prático para dar os primeiros passos e iniciar uma conversa em Libras.',
        icon: '🧭',
    },
    {
        slug: 'estrategias-para-aprender-libras',
        filename: 'Estratégias para Aprender Libras',
        legacyNames: ['Estratégias para Aprender Libras'],
        title: 'Estratégias para Aprender Libras',
        description: 'Clique para ler o artigo completo',
        icon: '📚',
    },
];

export function findArticleByLegacyName(name: string) {
    const filename = name.endsWith('.md') ? name.slice(0, -3) : name;
    return articles.find(article => article.legacyNames?.includes(filename));
}
