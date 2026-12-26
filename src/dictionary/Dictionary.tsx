import { useState } from 'react'
import { useVideoMap } from '../hooks/useVideoMap'
import { SearchBar } from '../shared/search-bar/SearchBar'
import { ActiveTranslation } from '../shared/active-translation/ActiveTranslation'
import { VideoTranslation } from '../shared/video-translation/VideoTranslation'

const Dictionary = () => {
    const [currentWord, setCurrentWord] = useState<string | null>(null)
    const { videoMap, isLoading } = useVideoMap()

    return (
        <div className="dictionary-panel w-full max-w-lg min-w-0 flex flex-col gap-4 sm:gap-6 mb-8">
            <SearchBar onSearch={setCurrentWord} />

            {currentWord && (
                <>
                    <ActiveTranslation word={currentWord} />
                    <VideoTranslation key={currentWord} word={currentWord} videoMap={videoMap} isMapLoading={isLoading} />
                </>
            )}
        </div>
    )
}

export default Dictionary
