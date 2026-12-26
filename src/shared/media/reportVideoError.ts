import type { SyntheticEvent } from 'react';

// Diagnóstico local: não faz requisições adicionais nem envia dados a terceiros.
export function reportVideoError(event: SyntheticEvent<HTMLVideoElement>) {
  const video = event.currentTarget;
  const error = video.error;
  if (!error) return;

  console.warn('[Sinalize] Erro de vídeo', {
    src: video.currentSrc || video.src,
    code: error.code,
    message: error.message,
    currentTime: video.currentTime,
    networkState: video.networkState,
    readyState: video.readyState,
  });
}
