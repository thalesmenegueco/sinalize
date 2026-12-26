import type { ReactNode } from 'react';
import Header from './shared/header/Header';
import Footer from './shared/footer/Footer';

interface PageContentProps {
    pageTitle: string;
    description?: string;
    imgUrl: string;
    children: ReactNode;
}

function PageContent({pageTitle, description,  imgUrl, children }: PageContentProps) {
    return (
        <>
            <Header />
            <main className="page-content flex-1 flex flex-col items-center justify-center min-w-0 px-4 py-8 sm:py-12 lg:py-16">
                <section className="page-intro w-full min-w-0 max-w-150 text-center text-brand-heading mb-4 sm:mb-8">
                    <h1 className="flex items-center flex-col gap-2 mb-3 sm:mb-4 text-3xl sm:text-4xl lg:text-[2.5rem] leading-tight wrap-anywhere">
                        <img src={imgUrl} alt="" width={64} height={64} className="h-16 w-16 object-contain" />
                        <span>{pageTitle}</span>
                    </h1>
                    {description && <p className="text-base sm:text-lg text-muted leading-relaxed wrap-anywhere">{description}</p>}
                </section>

                {children} {/* Aqui é onde o componente de cada página será renderizado */}
            </main>
            <Footer />
        </>
    );
}

export default PageContent;
