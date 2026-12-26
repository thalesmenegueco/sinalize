import './App.css'
import ThemeProvider from './shared/theme/ThemeProvider';
import { Routes, Route, Link } from 'react-router-dom';
import { paths, legacyPaths } from './routes/paths';
import { LegacyArticleRedirect, LegacyPageRedirect, LessonRoute } from './routes/LegacyRedirects';
import SeoMetadata from './seo/SeoMetadata';
import RouteScroll from './routes/RouteScroll';

// Importando as páginas
import HomePage from './pages/home-page.tsx'
import DictionaryPage from './pages/dictionary-page.tsx'
import CoursesPage from './pages/courses-page.tsx'
import ArticlesPage from './pages/articles-page.tsx'
import ReadArticle from './articles/components/ReadArticle.tsx';
import PuraLibrasPage from './pages/puralibras-page.tsx';
import AboutPage from './pages/about-page.tsx';


function App() {
  return (
    <ThemeProvider>
      <SeoMetadata />
      <RouteScroll />
      <Routes>
          <Route path={paths.home} element={<HomePage />} />
          <Route path={paths.courses} element={<CoursesPage />} />
          <Route path={paths.dictionary} element={<DictionaryPage />} />
          <Route path={paths.lessons} element={<LessonRoute />} />
          <Route path={paths.articles} element={<ArticlesPage />} />
          <Route path={`${paths.articles}/:slug`} element={<ReadArticle />} />
          <Route path={paths.puraLibras} element={<PuraLibrasPage />} />
          <Route path={paths.about} element={<AboutPage />} />
          {/* Compatibilidade com links anteriores à migração das URLs. */}
          {(Object.keys(legacyPaths) as (keyof typeof legacyPaths)[]).map(path => (
            <Route key={path} path={path} element={<LegacyPageRedirect path={path} />} />
          ))}
          <Route path="/classes" element={<LessonRoute />} />
          <Route path="/article" element={<LegacyArticleRedirect />} />
          <Route path="*" element={<main className="px-4 py-8 sm:p-8 text-center">
            <h1 className="text-2xl font-bold">404 — Página não encontrada</h1>
            <Link to={paths.home} className="inline-flex min-h-11 items-center text-brand underline underline-offset-4">Voltar ao início</Link>
          </main>} />
      </Routes>
    </ThemeProvider>
  )
}

export default App
