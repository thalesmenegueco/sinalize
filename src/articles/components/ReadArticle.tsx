import { Link, useParams } from 'react-router-dom'
import ArticleMarkdown from './ArticleMarkdown'
import Header from '../../shared/header/Header'
import Footer from '../../shared/footer/Footer'
import { articles } from '../catalog'
import { paths } from '../../routes/paths'

// O catálogo associa o slug público ao arquivo Markdown correspondente.
const markdownFiles = import.meta.glob<string>('/src/articles/articles-md/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});

function ReadArticle() {
  const { slug } = useParams();
  const article = articles.find(item => item.slug === slug);
  const markdown = article && markdownFiles[`/src/articles/articles-md/${article.filename}.md`];

  if (markdown === undefined) return <>
    <Header />
    <main className="px-4 py-8 sm:p-8 text-center">
      <h1 className="text-2xl font-bold">Artigo não encontrado</h1>
      <Link to={paths.articles} className="inline-flex min-h-11 items-center text-brand underline underline-offset-4">Voltar à lista de artigos</Link>
    </main>
    <Footer />
  </>;

  return (
    <>
      <Header />
      <main>
        <article className="article-content prose prose-base sm:prose-lg prose-slate w-full min-w-0 max-w-[52rem] px-4 sm:px-6 lg:px-8 py-6 sm:py-8 mx-auto prose-h1:text-3xl sm:prose-h1:text-4xl prose-h1:leading-tight prose-h2:leading-snug">
          <nav className="not-prose mb-4" aria-label="Navegação de artigos">
            <Link to={paths.articles} className="article-back-link inline-flex min-h-11 items-center gap-2 text-sm font-medium text-brand underline underline-offset-4">
              <span aria-hidden="true">←</span>
              Voltar à lista de artigos
            </Link>
          </nav>
          <ArticleMarkdown markdown={markdown} />
        </article>
      </main>
      <Footer />
    </>
  );
}

export default ReadArticle
