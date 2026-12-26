import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

interface NavCardProps {
    title?: string;
    description?: string;
    icon: string;
    link?: string;
    badgeText?: string;
    strongBorder?: boolean;
    verticalMargin?: 8 | 12;
    children?: ReactNode;
}

function NavCard({ title, description, icon, link, badgeText, children, strongBorder = false, verticalMargin = 8 }: NavCardProps) {
    const borderClass = strongBorder ? "border-edge-strong" : "border-edge";
    const marginClass = verticalMargin === 12 ? "my-3" : "my-2";
    const cardClass = `nav-card bg-surface border ${borderClass} rounded-2xl min-w-0 max-w-full px-4 sm:px-8 pb-6 sm:pb-10 no-underline text-inherit flex flex-col items-center text-center ${marginClass} ${badgeText ? '' : 'pt-6 sm:pt-10'}`;
    const content = (
        <>
            {badgeText && (
                /* Mantém o badge sobre a borda, mas no fluxo do conteúdo,
                   para abrir espaço se precisar quebrar linha. */
                <div className="nav-card-badge -mt-3 mb-4 sm:mb-7 max-w-full wrap-anywhere bg-badge text-badge-text text-xs font-bold py-1 px-3 rounded-full uppercase tracking-[0.5px] shadow-[0_2px_4px_rgba(245,158,11,0.3)]">{badgeText}</div>
            )}
            <div className="bg-brand-soft text-brand w-16 h-16 sm:w-20 sm:h-20 shrink-0 rounded-full flex items-center justify-center text-[2rem] sm:text-[2.5rem] mb-4 sm:mb-6 transition-colors duration-300 ease-in-out motion-reduce:transition-none group-hover:bg-brand-fill group-hover:text-on-brand group-focus-visible:bg-brand-fill group-focus-visible:text-on-brand" aria-hidden="true">{icon}</div>
            <h2 className="font-bold text-xl sm:text-2xl text-ink leading-snug mb-2 max-w-full wrap-anywhere">{title}</h2>
            <p className="text-muted text-base leading-normal max-w-full wrap-anywhere">{description}</p>
            {children != null && children !== false && <div className="mt-3 min-w-0 max-w-full wrap-anywhere">{children}</div>}
        </>
    );

    return link ? (
        <Link to={link} className={`group min-h-11 ${cardClass} transition-[transform,translate,border-color] duration-300 ease-in-out motion-safe:hover:-translate-y-1.25 hover:border-brand focus-visible:border-brand motion-reduce:transition-none`} aria-label={title}>
            {content}
        </Link>
    ) : (
        <div className={cardClass}>{content}</div>
    );
}

export default NavCard;
