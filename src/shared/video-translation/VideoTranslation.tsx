import { useMemo, useState } from 'react';
import type { VideoMap } from '../../hooks/useVideoMap';

interface VideoTranslationProps {
  word: string;
  videoMap: VideoMap;
  isMapLoading: boolean;
}

type VideoStatus = 'loading' | 'error' | 'success';

const R2_BASE_URL = "https://pub-53c058da4b9543a8b580f5adffb6a867.r2.dev/sinalize-public-project";

const normalizeWord = (str: string) =>
  str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

// Resolve a URL do vídeo para a palavra pesquisada.
// Retorna null quando a palavra não existe no mapa (estado de erro).
function resolveVideoUrl(word: string, videoMap: VideoMap): string | null {
  const normalized = normalizeWord(word);
  let finalWord = normalized;
  let videoId = Object.hasOwn(videoMap, finalWord) ? videoMap[finalWord] : undefined;

  // Fallback do número 1
  if (!videoId) {
    finalWord = `${normalized}1`;
    videoId = Object.hasOwn(videoMap, finalWord) ? videoMap[finalWord] : undefined;
  }

  if (!videoId) return null;

  return `${R2_BASE_URL}/${finalWord}__${videoId}.mp4`;
}

export function VideoTranslation({ word, videoMap, isMapLoading }: VideoTranslationProps) {
  const videoUrl = useMemo(
    () => (word ? resolveVideoUrl(word, videoMap) : null),
    [word, videoMap]
  );

  const [loadedUrl, setLoadedUrl] = useState<string | null>(null);
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  const status: VideoStatus = isMapLoading
    ? 'loading'
    : !videoUrl || failedUrl === videoUrl
      ? 'error'
      : loadedUrl === videoUrl
        ? 'success'
        : 'loading';

  if (!word) return null;

  return (
    <section className="dictionary-video w-full min-w-0 bg-surface border border-edge-subtle p-3 sm:p-4 rounded-xl shadow-sm">
      <h2 className="text-sm text-muted font-semibold mb-3 flex items-start gap-2">
        <svg className="w-4 h-4 shrink-0 mt-0.5 text-brand" aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
            d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z">
          </path>
        </svg>
        <span className="min-w-0 wrap-anywhere">Tradução em Vídeo (Acessibilidade Brasil)</span>
      </h2>

      {videoUrl && status !== 'error' && (
        <div className="dictionary-video-player relative w-full min-w-0 aspect-video bg-black rounded-lg overflow-hidden">
          <video
            key={videoUrl}
            className="absolute inset-0 block w-full h-full object-contain"
            src={videoUrl}
            title={`Sinal em Libras: ${word}`}
            autoPlay
            loop
            muted
            controls
            playsInline
            preload="metadata"
            onCanPlay={() => setLoadedUrl(videoUrl)}
            onError={() => setFailedUrl(videoUrl)}
          >
            Seu navegador não suporta a tag de vídeo.
          </video>
        </div>
      )}

      {/* Mensagens fora da área proporcional do vídeo para permitir quebra
          de texto em telas estreitas ou com fonte ampliada. */}
      <div role="status" className={status === 'success' ? 'sr-only' : `rounded-lg bg-page border border-edge-subtle px-3 py-4 text-center text-sm font-medium ${videoUrl && status === 'loading' ? 'mt-3' : ''}`}>
        {status === 'loading' && <p className="text-brand">Buscando vídeo...</p>}
        {status === 'error' && <p className="text-muted">Vídeo indisponível para esta palavra.</p>}
        {status === 'success' && 'Vídeo disponível.'}
      </div>
    </section>
  );
}
