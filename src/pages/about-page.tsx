import { Link } from 'react-router-dom';
import { paths } from '../routes/paths';
import Header from '../shared/header/Header';
import Footer from '../shared/footer/Footer';

const contentLink = 'text-brand font-medium underline underline-offset-4 hover:text-brand-heading';

function AboutPage() {
    return (
        <>
            <Header />
            <main className="about-page flex-1 w-full min-w-0 max-w-[52rem] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 leading-relaxed wrap-anywhere">
                <section aria-labelledby="about-heading" className="mb-8 sm:mb-10">
                    <h1 id="about-heading" className="text-3xl sm:text-4xl font-bold text-brand-heading leading-tight mb-4">Sobre o Sinalize!</h1>
                    <p className="text-lg sm:text-xl text-ink">Uma plataforma gratuita para aprender a se comunicar em Libras, desde os primeiros sinais.</p>
                    <p className="mt-3 text-muted">O projeto nasceu de pedidos de pessoas que queriam aprender a conversar em Libras. Nosso objetivo é reunir recursos de aprendizagem em um lugar simples de usar, para que você possa estudar no seu próprio ritmo.</p>
                </section>

                <div className="space-y-8 sm:space-y-10 text-base sm:text-lg text-ink">
                    <section aria-labelledby="about-method">
                        <h2 id="about-method" className="text-xl sm:text-2xl font-bold mb-3">Como ensinamos</h2>
                        <p>Priorizamos a compreensão intuitiva e a aplicação prática do conhecimento. Em vez de começar apenas com listas de sinais isolados, os cursos partem de situações comunicativas, como cumprimentar, apresentar-se e conversar sobre o cotidiano.</p>
                        <p className="mt-3">As videoaulas e os cartões de estudo ajudam a praticar tanto a compreensão visual quanto a produção em Libras. O estudo autônomo é um apoio à aprendizagem: não substitui a interação com sinalizantes nem o feedback de professores qualificados, e os módulos não conferem certificação de proficiência.</p>
                    </section>

                    <section aria-labelledby="about-resources" className="border-y border-edge-subtle py-6 sm:py-8">
                        <h2 id="about-resources" className="text-xl sm:text-2xl font-bold mb-4">Recursos para estudar</h2>
                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5">
                            <li className="min-w-0">
                                <Link to={paths.courses} className={contentLink}>Cursos de Libras</Link>
                                <p className="mt-1 text-base text-muted">Videoaulas curtas e atividades interativas organizadas em módulos.</p>
                            </li>
                            <li className="min-w-0">
                                <Link to={paths.dictionary} className={contentLink}>Dicionário de sinais</Link>
                                <p className="mt-1 text-base text-muted">Consulta de vocabulário em vídeo, com atenção ao contexto de uso.</p>
                            </li>
                            <li className="min-w-0">
                                <Link to={paths.articles} className={contentLink}>Artigos sobre Libras</Link>
                                <p className="mt-1 text-base text-muted">Explicações e estratégias de aprendizagem com referências.</p>
                            </li>
                            <li className="min-w-0">
                                <Link to={paths.puraLibras} className={contentLink}>Pura Libras</Link>
                                <p className="mt-1 text-base text-muted">Seleção de vídeos para conhecer diferentes sinalizantes e praticar a compreensão.</p>
                            </li>
                        </ul>
                    </section>

                    <section aria-labelledby="about-editorial">
                        <h2 id="about-editorial" className="text-xl sm:text-2xl font-bold mb-3">Como cuidamos do conteúdo</h2>
                        <p>A Libras é uma língua com estrutura própria, utilizada por comunidades surdas brasileiras. Buscamos respeitar essa diversidade linguística e cultural, considerando as diferentes experiências e contextos de uso da Libras.</p>
                        <p className="mt-3">Nossa diretriz editorial é explicar conceitos de forma acessível, relacioná-los a exemplos práticos, distinguir evidências de sugestões didáticas e indicar as fontes consultadas. Priorizamos a revisão linguística por pessoas qualificadas, preferencialmente sinalizantes surdos; o conteúdo permanece aberto a correções e melhorias.</p>
                        <p className="mt-3">O dicionário utiliza vídeos identificados como provenientes do Acessibilidade Brasil e oferece um link para o dicionário do INES. O VLibras é utilizado como recurso de apoio, sem substituir a sinalização humana. A seção Pura Libras direciona aos vídeos de seus criadores nas plataformas de origem.</p>
                    </section>

                    <section aria-labelledby="about-contribute" className="border border-edge rounded-2xl bg-surface p-4 sm:p-6">
                        <h2 id="about-contribute" className="text-xl sm:text-2xl font-bold mb-3">Ajude a melhorar o Sinalize!</h2>
                        <p>O projeto está em evolução. Se encontrar um erro de conteúdo, uma dificuldade de acesso ou tiver uma sugestão, você pode contribuir pelo repositório público. Ao relatar um problema, indique a página e o trecho em questão, sem compartilhar dados pessoais.</p>
                        <a href="https://github.com/thalesmenegueco/sinalize/issues" className={`${contentLink} inline-flex min-h-11 items-center mt-3`}>Enviar uma sugestão ou relatar um problema no GitHub</a>
                    </section>
                </div>
            </main>
            <Footer />
        </>
    );
}

export default AboutPage;
