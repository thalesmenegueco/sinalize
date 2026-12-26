import NavCard from "@/shared/nav-card/NavCard"

import { articles } from "./catalog"
import { articlePath } from "../routes/paths"

function ArticleList() {
    return (
        <section className="flex w-full min-w-0 max-w-2xl flex-col" aria-label="Lista de artigos">
            {articles.map(({ slug, title, description, icon }) => (
                <NavCard
                    key={slug}
                    badgeText="em português"
                    strongBorder
                    verticalMargin={12}
                    title={title}
                    description={description}
                    icon={icon}
                    link={articlePath(slug)}
                />
            ))}
        </section>
    )
}

export default ArticleList
