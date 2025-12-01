export interface ProcessedAudio {
  originalUrl: string;
  processedUrl: string | null;
  lyrics: string | null;
  fileName: string;
  duration: number;
}

export enum ProcessingStep {
  IDLE = 'IDLE',
  UPLOADING = 'UPLOADING',
  ANALYZING_LYRICS = 'ANALYZING_LYRICS',
  REMOVING_VOCALS = 'REMOVING_VOCALS',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}

export interface AudioFrequencyData {
  frequency: number;
  magnitude: number;
}
