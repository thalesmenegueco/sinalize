import '../index.css'
import PageContent from '../PageContent.tsx'
import VideoExplainer from '../shared/video-explainer/VideoExplainer.tsx'
import { ModuleDetails } from '../shared/module-index/ModuleDetails.tsx'
import pageIcon from '../assets/img-courses.png'

function CoursesPage() {
  return (
    <>
      <PageContent
        pageTitle="Cursos de Libras"
        description="Cursos com ênfase em comunicação desde a primeira aula"
        imgUrl={pageIcon}>
        <VideoExplainer
          videoSrc="https://pub-53c058da4b9543a8b580f5adffb6a867.r2.dev/how-to_videos/courses-page_USAR_COMO.mp4"
          title="Como Funciona esta Página?"
          triggerText="⏯️🤌❓ Como são os cursos"
        />
        
        <section className="flex w-full max-w-3xl min-w-0 flex-col gap-4 sm:gap-6" aria-label="Módulos dos cursos">
          <ModuleDetails moduleId={1} icon="👋" badgeText="Iniciante 1" />
          <ModuleDetails moduleId={2} icon="💬" badgeText="Iniciante 2" />
        </section>

      </PageContent>
    </>
  )
}

export default CoursesPage