import { useSearchParams } from 'react-router-dom';
import { useModuleById } from '../hooks/useClassModule';
import { useFlashcardsByIds } from '../hooks/useFlashcards';
import Flashcard from '../shared/flashcard/Flashcard';
import { ModuleDetails } from '../shared/module-index/ModuleDetails';
import CourseVideo from '../shared/course-video/CourseVideo';

function ClassStudy() {
    const [searchParams] = useSearchParams();

    // Parâmetros públicos em português: /aulas?modulo=1&video=101.
    const moduleId = Number(searchParams.get('modulo'));
    const videoId = Number(searchParams.get('video'));
    const moduleData = useModuleById(moduleId);

    const classesArray = moduleData?.classes ?? [];
    const classInfo = classesArray.find(item => item.videoId === videoId);
    // Preserva a URL pública da aula mesmo quando substituímos o arquivo no R2.
    const videoFilename = classInfo?.videoFilename ?? `${videoId}.mp4`;
    const videoSrc = `https://pub-53c058da4b9543a8b580f5adffb6a867.r2.dev/classes_videos/${encodeURIComponent(videoFilename)}`;

    // Busca os flashcards associados a esta aula
    const flashcardIds = classInfo?.flashcardId ?? [];
    const flashcardData = useFlashcardsByIds(flashcardIds);

    return (
        <>
            <section className="w-full max-w-4xl min-w-0" aria-label="Videoaula">
                <h2 className="text-brand-heading text-2xl sm:text-3xl font-bold mb-4 sm:mb-6 text-center [overflow-wrap:anywhere]">
                    {classInfo?.videoName ?? "Aula Extra"}
                </h2>
                <CourseVideo src={videoSrc} title={classInfo?.videoName ?? "Vídeo sem título"} autoPlay />
            </section>

            {/* Flashcards Component */}
            {flashcardData && flashcardData.length > 0 && (
                <Flashcard flashcards={flashcardData} />
            )}

            <div className="w-full max-w-3xl my-6 h-px bg-edge" />

            <ModuleDetails moduleId={moduleId} badgeText="Módulo atual" icon="📝" currentVideoId={videoId} />
        </>
    )
}

export default ClassStudy
