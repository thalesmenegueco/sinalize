import { useState } from 'react';

interface SearchBarProps {
  onSearch: (word: string) => void;
}

export function SearchBar({ onSearch }: SearchBarProps) {
  const [inputValue, setInputValue] = useState('');
  const [error, setError] = useState(false);

  const executeSearch = () => {
    const word = inputValue.trim();
    if (!word) {
      setError(true);
      return;
    }
    setError(false);
    onSearch(word);
  };

  return (
    <section className="dictionary-search w-full min-w-0 bg-surface p-3 sm:p-6 rounded-2xl shadow-sm border border-edge-subtle">
      <form role="search" onSubmit={(e) => {
        e.preventDefault();
        executeSearch();
      }}>
        <label htmlFor="search-input" className="block text-sm font-medium text-muted mb-3">
          Qual palavra você quer aprender a sinalizar?
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto] gap-2">
          <input
            type="search"
            id="search-input"
            name="word"
            value={inputValue}
            onChange={(e) => {
              setInputValue(e.target.value);
              if (error) setError(false);
            }}
            enterKeyHint="search"
            className={`w-full min-w-0 min-h-11 bg-surface border rounded-lg px-3 py-2.5 text-base focus:outline-none focus:ring-2 transition-shadow motion-reduce:transition-none text-ink placeholder:text-muted
              ${error ? 'border-amber-accent ring-1 ring-amber-accent' : 'border-edge-strong focus:border-transparent focus:ring-brand'}`}
            placeholder="Ex: Olá"
            aria-invalid={error}
            aria-describedby={error ? 'search-error' : undefined}
          />
          <button
            type="submit"
            onClickCapture={(e) => {
              // Preserva a captura antes do VLibras. Executa somente no clique
              // confirmado, não no pointerdown que também inicia a rolagem.
              e.preventDefault();
              e.stopPropagation();
              executeSearch();
            }}
            className="w-full sm:w-auto min-h-11 flex items-center justify-center gap-2 bg-brand-fill hover:bg-brand-hover text-on-brand font-semibold py-2.5 px-4 rounded-lg transition-colors motion-reduce:transition-none focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-surface focus:ring-brand"
          >
            <span aria-hidden="true">🔍</span>
            Buscar
          </button>
        </div>

        {error && (
          <p id="search-error" className="text-warning text-sm mt-2" role="alert">
            Por favor, digite uma palavra para continuar.
          </p>
        )}
      </form>
    </section>
  );
}
