import NavCard from "@/shared/nav-card/NavCard"

const articles = [
    {
        filename: "Por onde começar a aprender Libras",
        title: "Por onde começar a aprender Libras?",
        description: "Um guia prático para dar os primeiros passos e iniciar uma conversa em Libras.",
        icon: "🧭"
    },
    {
        filename: "Estratégias para Aprender Libras",
        title: "Estratégias para Aprender Libras",
        description: "Clique para ler o artigo completo",
        icon: "📚"
    }
];

function ArticleList() {
    return (
        <section className="flex w-full max-w-2xl flex-col" aria-label="Lista de artigos">
            {articles.map(({ filename, title, description, icon }) => (
                <NavCard
                    key={filename}
                    badgeText="em português"
                    strongBorder
                    verticalMargin={12}
                    title={title}
                    description={description}
                    icon={icon}
                    link={`/article?name=${encodeURIComponent(filename)}`}
                />
            ))}
        </section>
    )
}

export default ArticleList
