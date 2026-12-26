import { useEffect, useRef } from 'react';

interface ActiveTranslationProps {
  word: string;
}

export function ActiveTranslation({ word }: ActiveTranslationProps) {
  const targetRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (word && targetRef.current) {
      const el = targetRef.current;
      
      const timer = setTimeout(() => {
        const selection = window.getSelection();
        selection?.removeAllRanges();

        const range = document.createRange();
        range.selectNodeContents(el);
        selection?.addRange(range);

        const syntheticEvent = new MouseEvent('mouseup', {
          bubbles: true,
          cancelable: true,
          view: window
        });

        el.dispatchEvent(syntheticEvent);
      }, 100);

      return () => clearTimeout(timer);
    }
  }, [word]);

  if (!word) return null;

  return (
    <section 
      className="w-full min-w-0 bg-brand-soft border-l-4 border-brand p-3 sm:p-4 rounded-r-lg"
      aria-live="polite"
    >
      <p className="text-sm text-brand font-semibold mb-1">Traduzindo agora:</p>
      <h2 
        ref={targetRef} 
        className="text-xl sm:text-2xl font-bold text-ink wrap-anywhere cursor-default vlibras-target-word"
      >
        {word}
      </h2>
      <p className="text-sm text-muted mt-2 flex items-start gap-2">
        <svg className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
        </svg>
        <span className="min-w-0 wrap-anywhere">Clique na palavra acima com o VLibras ativado para ver o sinal.</span>
      </p>
    </section>
  );
}
