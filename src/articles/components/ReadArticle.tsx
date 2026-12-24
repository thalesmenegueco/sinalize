import { Link, useParams } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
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
    <div className="p-8 text-center">
      <h1 className="text-2xl font-bold">Artigo não encontrado</h1>
      <Link to={paths.articles} className="text-brand underline">Voltar à lista de artigos</Link>
    </div>
    <Footer />
  </>;

  return (
    <>
      <Header />
      <article className="w-[90vw] prose prose-lg prose-slate article-content max-w-none px-8 py-8 mx-auto">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>
          {markdown}
        </ReactMarkdown>
      </article>
      <Footer />
    </>
  );
}

export default ReadArticle
