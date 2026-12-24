import './App.css'
import ThemeProvider from './shared/theme/ThemeProvider';
import { Routes, Route } from 'react-router-dom';

// Importando as páginas
import HomePage from './pages/home-page.tsx'
import DictionaryPage from './pages/dictionary-page.tsx'
import CoursesPage from './pages/courses-page.tsx'
import ClassPage from './pages/class-page.tsx'
import ArticlesPage from './pages/articles-page.tsx'
import ReadArticle from './articles/components/ReadArticle.tsx';
import PuraLibrasPage from './pages/puralibras-page.tsx';


function App() {
  return (
    <ThemeProvider>
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/courses" element={<CoursesPage />} />
          <Route path="/dictionary" element={<DictionaryPage />} />
          <Route path="/classes" element={<ClassPage />} />
          <Route path="/articles-list" element={<ArticlesPage />} />
          <Route path="/article" element={<ReadArticle />} />
          <Route path="/puralibras" element={<PuraLibrasPage />} />
          {/* Rota de Fallback para exibir um "404 Customizado" no frontend */}
          <Route path="*" element={<h1>404 - Page Not Found</h1>} />
        </Routes>
      </main>
    </ThemeProvider>
  )
}

export default App
