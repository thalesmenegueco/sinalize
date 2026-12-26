import { useEffect, useRef } from 'react';
import { reportVideoError } from '../media/reportVideoError';

interface CourseVideoProps {
  src: string;
  title: string;
  autoPlay?: boolean;
  deferPreload?: boolean;
}

// Reserva a área da mídia antes do carregamento e nunca recorta os sinais.
export default function CourseVideo({ src, title, autoPlay = false, deferPreload = false }: CourseVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const deferred = deferPreload && !autoPlay;

  useEffect(() => {
    const video = videoRef.current;
    if (!deferred || !video) return;

    // O vídeo de introdução ao final da aula não compete com a videoaula
    // no carregamento inicial. Perto da área visível, libera apenas metadados.
    if (typeof IntersectionObserver === 'undefined') {
      video.preload = 'metadata';
      return;
    }

    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        video.preload = 'metadata';
        observer.disconnect();
      }
    }, { rootMargin: '120px' });

    observer.observe(video);
    return () => observer.disconnect();
  }, [deferred, src]);

  return (
    <div className="course-video relative w-full min-w-0 aspect-video overflow-hidden rounded-lg bg-black">
      <video
        ref={videoRef}
        src={src}
        title={title}
        controls
        autoPlay={autoPlay}
        playsInline
        preload={deferred ? 'none' : 'metadata'}
        onError={reportVideoError}
        className="absolute inset-0 block h-full w-full object-contain"
      >
        Seu navegador não suporta a tag de vídeo.
      </video>
    </div>
  );
}
