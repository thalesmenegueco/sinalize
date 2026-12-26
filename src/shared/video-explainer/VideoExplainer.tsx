import { useId, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import './VideoExplainer.css';

interface VideoExplainerProps {
  /** URL do arquivo de vídeo. */
  videoSrc: string;
  /** Título para acessibilidade e cabeçalho do modal. */
  title?: string;
  /** Texto do botão que aciona o vídeo. */
  triggerText?: string;
}

function isBackdropClick(event: MouseEvent<HTMLDialogElement>) {
  if (event.target !== event.currentTarget) return false;
  const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect();
  return event.clientX < left || event.clientX > right ||
    event.clientY < top || event.clientY > bottom;
}

function VideoExplainer({
  videoSrc,
  title = 'Vídeo Explicativo',
  triggerText = 'Como funciona esta página?',
}: VideoExplainerProps) {
  const dialogId = useId();
  const titleId = `${dialogId}-title`;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const startedOnBackdrop = useRef(false);
  const [isOpen, setIsOpen] = useState(false);

  function openVideo(trigger: HTMLButtonElement) {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    // Inclusive em navegadores que não focam o botão ao clicar, o dialog
    // nativo guarda esse foco e o devolve ao fechar.
    trigger.focus({ preventScroll: true });
    dialog.showModal();
    setIsOpen(true);
  }

  function closeVideo() {
    dialogRef.current?.close();
    setIsOpen(false);
    startedOnBackdrop.current = false;
  }

  return (
    <>
      <button
        type="button"
        onClick={(event) => openVideo(event.currentTarget)}
        className="video-trigger-btn"
        aria-haspopup="dialog"
        aria-controls={dialogId}
        aria-expanded={isOpen}
      >
        <svg viewBox="0 0 24 24" fill="currentColor" className="play-icon" aria-hidden="true">
          <path d="M8 5v14l11-7z" />
        </svg>
        <span>{triggerText}</span>
      </button>

      {/* showModal coloca a janela na camada superior e torna o fundo inerte.
          O cabeçalho existe antes de abrir, mas a mídia só é montada na abertura. */}
      <dialog
        ref={dialogRef}
        id={dialogId}
        className="video-modal-content"
        aria-labelledby={titleId}
        aria-modal="true"
        onCancel={(event) => {
          event.preventDefault();
          closeVideo();
        }}
        onClose={() => {
          if (!dialogRef.current?.open) setIsOpen(false);
        }}
        onPointerDown={(event) => {
          startedOnBackdrop.current = isBackdropClick(event);
        }}
        onPointerCancel={() => { startedOnBackdrop.current = false; }}
        onClick={(event) => {
          // Um arrasto iniciado no player não deve fechar o vídeo.
          if (startedOnBackdrop.current && isBackdropClick(event)) closeVideo();
          startedOnBackdrop.current = false;
        }}
      >
        <div className="video-modal-header">
          <h3 id={titleId} className="video-modal-title">{title}</h3>
          <button
            type="button"
            className="video-close-btn"
            onClick={closeVideo}
            aria-label="Fechar vídeo"
          >
            <svg viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" fill="none" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="video-wrapper">
          {isOpen && (
            <video
              src={videoSrc}
              title={title}
              controls
              autoPlay
              playsInline
              className="video-element"
            >
              Seu navegador não suporta a tag de vídeo.
            </video>
          )}
        </div>
      </dialog>
    </>
  );
}

export default VideoExplainer;
