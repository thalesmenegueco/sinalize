import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

interface NavCardProps {
    title?: string;
    description?: string;
    icon: string; // Pode ser um emoji ou um caminho para um ícone SVG
    link?: string;
    badgeText?: string; // Texto opcional para o badge
    strongBorder?: boolean; // Borda mais contrastante quando necessário
    verticalMargin?: 8 | 12; // Margens superior e inferior, em pixels
    children?: ReactNode; // Permite adicionar conteúdo adicional dentro do card, se necessário
}

function NavCard({ title, description, icon, link, badgeText, children, strongBorder = false, verticalMargin = 8 }: NavCardProps) {
    const borderClass = strongBorder ? "border-edge-strong" : "border-edge";
    const marginClass = verticalMargin === 12 ? "my-3" : "my-2";

    return (
        <>
            {link ? (
                <Link to={link} className={`group bg-surface border ${borderClass} rounded-2xl py-10 px-8 no-underline text-inherit flex flex-col items-center text-center relative transition-all duration-300 ease-in-out hover:-translate-y-1.25 hover:border-brand ${marginClass}`} aria-label={title}>
                    <div className="absolute -top-3 bg-badge text-badge-text text-xs font-bold py-1 px-3 rounded-full uppercase tracking-[0.5px] shadow-[0_2px_4px_rgba(245,158,11,0.3)]">{badgeText}</div>
                    <div className="bg-brand-soft text-brand w-20 h-20 rounded-full flex items-center justify-center text-[2.5rem] mb-6 transition-colors duration-300 ease-in-out  group-hover:bg-brand-fill group-hover:text-on-brand">{icon}</div>
                    <h2 className='font-bold text-2xl text-ink mb-2'>{title}</h2>
                    <p className='text-muted text-base leading-normal'>{description}</p>
                    {children != null && children !== false && (
                        <div className='hidden group-hover:block mt-3'>{children}</div>
                    )}
                </Link>
            ) : (
                <div className={`bg-surface border ${borderClass} rounded-2xl py-10 px-8 no-underline text-inherit flex flex-col items-center text-center relative transition-all duration-300 ease-in-out hover:-translate-y-1.25 hover:border-brand ${marginClass}`} aria-label={title}>
                    <div className="absolute -top-3 bg-badge text-badge-text text-xs font-bold py-1 px-3 rounded-full uppercase tracking-[0.5px] shadow-[0_2px_4px_rgba(245,158,11,0.3)]">{badgeText}</div>
                    <div className="bg-brand-soft text-brand w-20 h-20 rounded-full flex items-center justify-center text-[2.5rem] mb-6 transition-colors duration-300 ease-in-out  group-hover:bg-brand-fill group-hover:text-on-brand">{icon}</div>
                    <h2 className='font-bold text-2xl text-ink mb-2'>{title}</h2>
                    <p className='text-muted text-base leading-normal'>{description}</p>
                    <div className=''>{children}</div>
                </div>
            )}
        </>
    )

}

export default NavCard