function Footer() {
    return (
        <>

            <footer className="site-footer mt-8 sm:mt-16 px-4 py-6 sm:p-8 text-center text-muted text-sm leading-relaxed wrap-anywhere">
                <p>2026 Sinalize! — Plataforma de Aprendizado Acessível</p>
                <p className="flex flex-wrap items-center justify-center gap-x-1">
                    <span>Para desenvolvedores:</span>
                    <a href="https://github.com/thalesmenegueco/sinalize" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 min-w-0 max-w-full items-center text-brand underline underline-offset-4 hover:text-brand-heading">
                        repositório no GitHub
                    </a>
                </p>
            </footer>
        </>
    );
}

export default Footer;
