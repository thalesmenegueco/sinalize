import { useState } from 'react';
import { useVideosByTags } from '../hooks/useVideoFromLibrary.ts';
import curatedVideosData from '../assets/curated_videos.json';
import type { CuratedVideo } from '../types/curatedVideo.ts';

const allVideos = curatedVideosData as CuratedVideo[];

// Definir todas as tags disponíveis
const AVAILABLE_TAGS = ['Com Legenda', 'Mão Surd@', 'Com Áudio'];

// Helper function to extract YouTube video ID from URL
const getYouTubeVideoId = (url: string): string | null => {
    const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s]+)/);
    return match ? match[1] : null;
};

// Helper function to generate reliable YouTube thumbnail URL
const getThumbnailUrl = (video: CuratedVideo): string => {
    const videoId = getYouTubeVideoId(video.videoUrl);
    if (videoId) {
        const youtubeUrl = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
        // Use CORS proxy to avoid loading issues
        return `https://images.weserv.nl/?url=${encodeURIComponent(youtubeUrl)}`;
    }
    return video.imageUrl;
};

function PuraLibras() {
    const [selectedTags, setSelectedTags] = useState<string[]>([]);

    // Usar o hook para filtrar vídeos ou mostrar todos se nenhuma tag estiver selecionada
    const filteredVideos = useVideosByTags(selectedTags);
    
    // Se nenhuma tag estiver selecionada, mostrar todos os vídeos
    const videosToDisplay = selectedTags.length === 0 ? allVideos : filteredVideos;

    // Função para alternar a seleção de uma tag
    const toggleTag = (tag: string) => {
        setSelectedTags(prev => 
            prev.includes(tag) 
                ? prev.filter(t => t !== tag)
                : [...prev, tag]
        );
    };

    // Formatar duração em minutos
    const formatDuration = (minutes: number) => {
        return `${minutes} min`;
    };

    return (
        <div className="pura-libras-library w-full min-w-0 max-w-7xl mx-auto">
            {/* Seção de Filtros */}
            <section className="mb-5 sm:mb-8" aria-labelledby="video-filters-heading">
                <h2 id="video-filters-heading" className="text-lg sm:text-xl font-bold text-ink mb-3 sm:mb-4">Filtrar por Tags:</h2>
                <div className="flex flex-wrap gap-2 sm:gap-3">
                    {AVAILABLE_TAGS.map(tag => (
                        <button
                            key={tag}
                            type="button"
                            aria-pressed={selectedTags.includes(tag)}
                            onClick={() => toggleTag(tag)}
                            className={`
                                video-filter min-h-11 min-w-0 max-w-full wrap-anywhere px-4 sm:px-6 py-2.5 rounded-full font-semibold text-sm
                                transition-colors duration-300 ease-in-out motion-reduce:transition-none
                                border-2
                                ${selectedTags.includes(tag)
                                    ? 'bg-brand-fill text-on-brand border-brand shadow-md'
                                    : 'bg-surface text-brand border-brand hover:bg-brand-soft'
                                }
                            `}
                        >
                            {tag}
                        </button>
                    ))}
                </div>
            </section>

            {/* Contador de Resultados */}
            <div className="mb-4 sm:mb-6">
                <p className="text-muted text-base" role="status">
                    Mostrando <span className="font-bold text-brand">{videosToDisplay.length}</span> vídeo{videosToDisplay.length !== 1 ? 's' : ''}
                </p>
            </div>

            {/* Grid de Vídeos */}
            {videosToDisplay.length > 0 ? (
                <div className="curated-video-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
                    {videosToDisplay.map(video => (
                        <a
                            key={video.videoUrl}
                            href={video.videoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="curated-video-card group min-w-0 bg-surface border border-edge rounded-2xl overflow-hidden no-underline text-inherit transition-[transform,translate,border-color,box-shadow] duration-300 ease-in-out motion-safe:hover:-translate-y-1 hover:border-brand hover:shadow-lg focus-visible:border-brand motion-reduce:transition-none"
                        >
                            {/* Miniatura proporcional, sem cortar o enquadramento. */}
                            <div className="curated-thumbnail relative overflow-hidden w-full aspect-video bg-brand-soft">
                                <img
                                    src={getThumbnailUrl(video)}
                                    alt=""
                                    referrerPolicy="no-referrer"
                                    className="w-full h-full object-contain"
                                />
                                {/* Badge de Duração */}
                                <div className="absolute top-3 right-3 bg-badge text-badge-text text-xs font-bold py-1 px-3 rounded-full shadow-md z-20">
                                    {formatDuration(video.duration)}
                                </div>
                                {/* A ação também deve ser perceptível sem hover. */}
                                <div className="absolute bottom-3 left-3 size-10 rounded-full bg-brand-fill flex items-center justify-center pointer-events-none" aria-hidden="true">
                                    <svg className="w-6 h-6 text-on-brand ml-0.5" fill="currentColor" viewBox="0 0 24 24">
                                        <path d="M8 5v14l11-7z"/>
                                    </svg>
                                </div>
                            </div>

                            {/* Conteúdo do Card */}
                            <div className="min-w-0 p-4 sm:p-5">
                                {/* Título */}
                                <h3 className="font-bold text-base sm:text-lg leading-snug text-ink mb-3 wrap-anywhere group-hover:text-brand group-focus-visible:text-brand transition-colors duration-300 motion-reduce:transition-none">
                                    {video.title}
                                </h3>

                                {/* Badge da Plataforma */}
                                <div className="mb-3">
                                    <span className="inline-block max-w-full wrap-anywhere bg-brand-soft text-brand text-xs font-semibold py-1 px-3 rounded-full">
                                        {video.app}
                                    </span>
                                </div>

                                {/* Tags */}
                                <div className="flex flex-wrap gap-2">
                                    {video.tags.map((tag, tagIndex) => (
                                        <span
                                            key={tagIndex}
                                            className="inline-block max-w-full wrap-anywhere bg-brand-fill text-on-brand text-xs py-1 px-2 rounded"
                                        >
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </a>
                    ))}
                </div>
            ) : (
                // Estado Vazio
                <div className="bg-surface border border-edge rounded-2xl p-5 sm:p-12 text-center">
                    <div className="text-5xl sm:text-6xl mb-4" aria-hidden="true">🎥</div>
                    <h3 className="text-xl font-bold text-ink mb-2">
                        Nenhum vídeo encontrado
                    </h3>
                    <p className="text-muted">
                        Nenhum vídeo corresponde aos filtros selecionados. Tente selecionar outras tags!
                    </p>
                </div>
            )}
        </div>
    );
}

export default PuraLibras;
