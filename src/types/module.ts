// types/module.ts
export interface ClassModule {
  id: number;
  title: string;
  description: string;
  videoUrl: string;
  durationInMinutes: number;
  classes: {
    videoId: number;
    // ID público da aula não precisa coincidir com o nome do arquivo no R2.
    videoFilename?: string;
    videoName: string;
    description: string;
    flashcardId: number[];
  }[];
}

export interface Flashcard {
  flashcardId: number;
  flashcardUrl: string;
  portugueseText: string;
  tags: string[];
}
