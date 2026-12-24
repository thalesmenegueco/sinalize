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
            <main className="flex-1 flex flex-col items-center justify-center py-16 px-4">
                <section className="text-center text-[2.5rem] text-brand-heading max-w-150 mb-8">
                    <h1 className="flex items-center flex-col mb-4">
                        <img src={imgUrl} alt="" width={64} height={64} className="h-16 w-16 object-contain" />
                        <span>{pageTitle}</span>
                    </h1>
                    <p className="text-lg text-muted leading-relaxed">{description}</p>
                </section>

                {children} {/* Aqui é onde o componente de cada página será renderizado */}
            </main>
            <Footer />
        </>
    );
}

export default PageContent;