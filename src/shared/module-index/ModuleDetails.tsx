import { useModuleById } from '../../hooks/useClassModule';
import { lessonPath } from '../../routes/paths';
import CourseVideo from '../course-video/CourseVideo';

interface ModuleDetailsProps {
  moduleId: number;
  badgeText: string;
  icon: string;
  currentVideoId?: number;
}

export function ModuleDetails({ moduleId, badgeText, icon, currentVideoId }: ModuleDetailsProps) {
  const moduleData = useModuleById(moduleId);

  if (!moduleData) {
    return (
      <div className="w-full max-w-3xl text-center">
        <h2>Módulo não encontrado</h2>
        <p>Infelizmente, não conseguimos carregar as informações desta aula.</p>
      </div>
    );
  }

  return (
    <article className="module-card w-full max-w-3xl min-w-0 rounded-2xl border border-edge bg-surface p-3 sm:p-6">
      <header className="flex items-center gap-3 sm:gap-4">
        <div aria-hidden="true" className="flex size-12 sm:size-16 shrink-0 items-center justify-center rounded-full bg-brand-soft text-2xl sm:text-3xl">
          {icon}
        </div>
        <div className="min-w-0 flex-1">
          <span className="inline-block max-w-full rounded-full bg-badge px-3 py-1 text-xs font-bold uppercase tracking-[0.5px] text-badge-text">
            {badgeText}
          </span>
          <h2 className="mt-2 text-xl sm:text-2xl font-bold leading-snug text-ink [overflow-wrap:anywhere]">{moduleData.title}</h2>
          <p className="mt-1 text-sm text-muted">🕒 {moduleData.durationInMinutes} min</p>
        </div>
      </header>

      <p className="my-4 leading-relaxed text-muted [overflow-wrap:anywhere]">{moduleData.description}</p>

      <CourseVideo src={moduleData.videoUrl} title={`Introdução: ${moduleData.title}`} deferPreload={currentVideoId !== undefined} />

      <ol className="mt-4 flex min-w-0 flex-col gap-2" role="list" aria-label={`Aulas de ${moduleData.title}`}>
        {moduleData.classes.map((courseClass, index) => {
          const isCurrent = currentVideoId === courseClass.videoId;
          return (
            <li key={courseClass.videoId} className="min-w-0">
              <a
                href={lessonPath(moduleId, courseClass.videoId)}
                aria-current={isCurrent ? 'page' : undefined}
                className={`flex min-h-11 min-w-0 items-center gap-3 rounded-lg border px-3 py-2 text-brand font-medium leading-snug transition-colors hover:bg-brand-soft hover:border-brand motion-reduce:transition-none ${isCurrent ? 'border-brand bg-brand-soft' : 'border-edge-subtle'}`}
              >
                <span className="shrink-0 text-sm tabular-nums" aria-hidden="true">{index + 1}.</span>
                <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                  <span className="underline underline-offset-2">{courseClass.videoName}</span>
                  {isCurrent && <span className="block text-xs font-semibold mt-1">Aula atual</span>}
                </span>
                <svg aria-hidden="true" className="size-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </a>
            </li>
          );
        })}
      </ol>
    </article>
  );
}
