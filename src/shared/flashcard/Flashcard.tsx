import { useEffect, useRef, useState } from 'react';
import type { Flashcard as FlashcardType } from '../../types/module';
import { reportVideoError } from '../media/reportVideoError';

interface FlashcardProps {
  flashcards: FlashcardType[];
}

type Mode = 'libras' | 'pt';

function Flashcard({ flashcards }: FlashcardProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [mode, setMode] = useState<Mode>('libras');
  const [isFlipped, setIsFlipped] = useState(false);
  const frontActionRef = useRef<HTMLButtonElement>(null);
  const backActionRef = useRef<HTMLButtonElement>(null);
  const focusAfterFlip = useRef(false);

  // O foco acompanha a face ativa ao virar o cartão pelo teclado ou por toque.
  useEffect(() => {
    if (focusAfterFlip.current) {
      focusAfterFlip.current = false;
      (isFlipped ? backActionRef : frontActionRef).current?.focus({ preventScroll: true });
    }
  }, [isFlipped]);

  // Se não houver flashcards, não renderiza nada
  if (!flashcards || flashcards.length === 0) {
    return null;
  }

  const currentCard = flashcards[currentIndex];
  const videoSrc = `https://pub-53c058da4b9543a8b580f5adffb6a867.r2.dev/flashcard-page/${currentCard.flashcardUrl}`;

  // Função para virar o card
  const toggleFlip = (event: React.MouseEvent) => {
    // Previne flip se clicar no vídeo
    if ((event.target as HTMLElement).closest('.video-container')) {
      return;
    }
    focusAfterFlip.current = true;
    setIsFlipped(previous => !previous);
  };

  const handleFlipButton = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    toggleFlip(event);
  };

  // Função para resetar o estado de flip
  const resetFlipState = () => {
    focusAfterFlip.current = false;
    setIsFlipped(false);
  };

  // Função para mudar o modo
  const handleModeChange = (newMode: Mode) => {
    if (mode === newMode) return;

    setMode(newMode);

    // Se estiver virado, desvira antes de re-renderizar
    if (isFlipped) {
      resetFlipState();
    }
  };

  // Navegação
  const nextCard = () => {
    if (currentIndex < flashcards.length - 1) {
      setCurrentIndex(currentIndex + 1);
      if (isFlipped) {
        resetFlipState();
      }
    }
  };

  const prevCard = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      if (isFlipped) {
        resetFlipState();
      }
    }
  };

  // Componentes de conteúdo
  const videoHTML = (
    <div className="video-container w-full aspect-[16/10] max-h-87.5 rounded-lg overflow-hidden bg-stone-800 relative">
      <video
        src={videoSrc}
        controls
        playsInline
        preload="metadata"
        onError={reportVideoError}
        className="block w-full h-full object-contain"
        title="Vídeo em Libras"
      >
        Seu navegador não suporta a tag de vídeo.
      </video>
    </div>
  );

  const textHTML = (
    <div className="w-full min-w-0 text-2xl sm:text-4xl leading-snug text-brand-heading font-bold text-center [overflow-wrap:anywhere]">
      {currentCard.portugueseText}
    </div>
  );

  return (
    <section
      aria-labelledby="study-cards-heading"
      className="flex flex-col items-center w-full max-w-4xl mx-auto mt-8 sm:mt-10 border-t border-edge pt-5 sm:pt-6 pb-6 sm:pb-8"
    >
      <h3 id="study-cards-heading" className="text-ink text-lg sm:text-xl font-semibold mb-4 text-center">
        Pratique com os cartões de estudo
      </h3>

      {/* Toggle de Modos */}
      <div className="flex flex-col items-center gap-4 mb-5 sm:mb-8 w-full max-w-150">
        <div
          className="grid grid-cols-2 sm:flex w-full sm:w-auto items-stretch gap-1 bg-surface p-1.5 sm:p-2 rounded-full shadow-sm border border-edge-strong"
          role="group"
          aria-label="Modo de Estudo"
        >
          <button
            type="button"
            aria-pressed={mode === 'libras'}
            className={`min-h-11 min-w-0 px-2 sm:px-6 py-2 rounded-full text-sm sm:text-base leading-snug font-semibold transition-colors duration-300 ${mode === 'libras'
                ? 'bg-brand-fill text-on-brand shadow-md'
                : 'bg-transparent text-muted'
              }`}
            onClick={() => handleModeChange('libras')}
          >
            Libras na Frente
          </button>
          <button
            type="button"
            aria-pressed={mode === 'pt'}
            className={`min-h-11 min-w-0 px-2 sm:px-6 py-2 rounded-full text-sm sm:text-base leading-snug font-semibold transition-colors duration-300 ${mode === 'pt'
                ? 'bg-brand-fill text-on-brand shadow-md'
                : 'bg-transparent text-muted'
              }`}
            onClick={() => handleModeChange('pt')}
          >
            Português na Frente
          </button>
        </div>
      </div>

      {/* Flashcard 3D */}
      <div
        className="w-full max-w-150 min-w-0 cursor-pointer"
        style={{ perspective: '1000px' }}
        onClick={toggleFlip}
      >
        <div
          className={`relative grid grid-cols-1 w-full sm:min-h-131 transition-transform duration-600 motion-reduce:transition-none shadow-lg rounded-2xl ${isFlipped ? '[transform:rotateY(180deg)]' : ''
            }`}
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* Face Frontal */}
          <div
            className="col-start-1 row-start-1 min-w-0 w-full bg-surface rounded-2xl flex flex-col items-center px-3 sm:px-8 pt-4 pb-4 sm:pb-8 text-center border border-edge-subtle"
            inert={isFlipped}
            aria-hidden={isFlipped}
            style={{ backfaceVisibility: 'hidden' }}
          >
            {/* Tags */}
            <div className="w-full flex flex-wrap gap-2 mb-3 shrink-0">
              {currentCard.tags.map((tag, index) => (
                <span
                  key={index}
                  className="bg-brand-soft text-brand-heading px-3 py-1 rounded-full text-xs font-semibold"
                >
                  {tag}
                </span>
              ))}
            </div>

            {/* Conteúdo baseado no modo */}
            <div className="flex-1 min-w-0 flex items-center justify-center w-full">
              {mode === 'libras' ? videoHTML : textHTML}
            </div>

            {/* Prompt */}
            <div className="mt-4 sm:mt-6 text-base sm:text-lg text-muted font-medium">
              {mode === 'libras'
                ? '🤔💭 Pare e Pense: como seria em português?'
                : '🤔💭 Pare e Pense: como seria em Libras?'}
            </div>

            {/* Botão de Resposta */}
            <button ref={frontActionRef} onClick={handleFlipButton} type="button" className="mt-3 sm:mt-4 w-full sm:w-auto min-h-11 bg-amber-accent text-on-amber px-3 sm:px-8 py-2 rounded-full text-base shadow-md hover:font-bold transition-colors">
              Clique para ver a Resposta
            </button>
          </div>

          {/* Face Traseira */}
          <div
            className="col-start-1 row-start-1 min-w-0 w-full bg-brand-soft rounded-2xl flex flex-col items-center justify-center px-3 sm:px-8 py-4 sm:py-8 text-center border border-edge-subtle"
            inert={!isFlipped}
            aria-hidden={!isFlipped}
            style={{
              backfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)'
            }}
          >
            <div className="mb-4 text-base text-muted">
              Seria algo parecido com isso:
            </div>
            <div className="flex-1 min-w-0 flex items-center justify-center w-full">
              {mode === 'libras' ? textHTML : videoHTML}
            </div>
            <button ref={backActionRef} onClick={handleFlipButton} type="button" className="mt-3 sm:mt-4 min-h-11 px-4 py-2 rounded-full border border-brand text-brand font-semibold hover:bg-surface transition-colors">
              Voltar à pergunta
            </button>
          </div>
        </div>
      </div>

      {/* Controles de Navegação */}
      <div className="flex flex-col items-center gap-4 mt-6 w-full max-w-150">
        <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:flex sm:justify-between items-center gap-2 sm:gap-4 w-full">
          <button
            type="button"
            className="bg-surface text-brand border-2 border-brand min-h-11 min-w-0 px-2 sm:px-3 py-2 sm:py-3 rounded-lg text-sm sm:text-base font-bold hover:bg-brand-soft transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={prevCard}
            disabled={currentIndex === 0}
          >
            Cartão Anterior
          </button>
          <span className="text-muted font-medium text-sm sm:text-base tabular-nums text-center" aria-live="polite" aria-label={`Cartão ${currentIndex + 1} de ${flashcards.length}`}>
            {currentIndex + 1}/{flashcards.length}
          </span>
          <button
            type="button"
            className="bg-surface text-brand border-2 border-brand min-h-11 min-w-0 px-2 sm:px-3 py-2 sm:py-3 rounded-lg text-sm sm:text-base font-bold hover:bg-brand-soft transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={nextCard}
            disabled={currentIndex === flashcards.length - 1}
          >
            Próximo Cartão
          </button>
        </div>
      </div>
    </section>
  );
}

export default Flashcard;
