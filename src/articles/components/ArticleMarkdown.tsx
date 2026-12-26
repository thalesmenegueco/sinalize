import { useEffect, useId, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

// A tabela mantém suas linhas e colunas sem forçar a página inteira a rolar.
function ArticleTable({ children }: { children?: ReactNode }) {
  const viewportRef = useRef<HTMLDivElement>(null)
  const hintId = useId()
  const [hasOverflow, setHasOverflow] = useState(false)

  useEffect(() => {
    const viewport = viewportRef.current
    if (!viewport) return

    const measure = () => setHasOverflow(viewport.scrollWidth > viewport.clientWidth + 1)
    const frame = window.requestAnimationFrame(measure)
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null
    observer?.observe(viewport)
    if (viewport.firstElementChild) observer?.observe(viewport.firstElementChild)
    window.addEventListener('resize', measure)

    return () => {
      window.cancelAnimationFrame(frame)
      observer?.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [])

  return (
    <div className="article-table">
      <div
        ref={viewportRef}
        className="article-table-scroll"
        role="region"
        aria-label="Tabela do artigo"
        aria-describedby={hasOverflow ? hintId : undefined}
        tabIndex={0}
      >
        <table>{children}</table>
      </div>
      {hasOverflow && (
        <p id={hintId} className="article-table-hint not-prose">
          Deslize ou use as setas para ver todas as colunas.
        </p>
      )}
    </div>
  )
}

export default function ArticleMarkdown({ markdown }: { markdown: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        table: ArticleTable,
        th: ({ ...props }) => {
          delete props.node
          return <th scope="col" {...props} />
        },
        a: ({ href, ...props }) => {
          delete props.node
          // Links internos participam da navegação e da restauração de
          // rolagem do site. Referências externas preservam o href original.
          if (href?.startsWith('/') && !href.startsWith('//') && !href.startsWith('/\\')) {
            return <Link to={href} {...props} />
          }
          return <a href={href} {...props} />
        },
      }}
    >
      {markdown}
    </ReactMarkdown>
  )
}
