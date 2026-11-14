export type PerspectiveKey = "dev" | "artist" | "business" | "recruiter";

export interface PerspectiveDetail {
  roleLabel: string;
  headline: string;
  summary: string;
  actionSteps: string[];
  keyTerms: string[];
}

export interface VocabItem {
  id: string;
  en: string;
  phonetic: string;
  pl: string;
  contextPl: string;
  exampleEn: string;
  itGamedevUsage: string;
}

export interface TranscriptSegment {
  id: string;
  timecode: string;
  speaker: string;
  textEn: string;
  textPl: string;
}

export interface ClozeGap {
  gapNumber: number;
  correctWord: string;
  options: string[];
  explanationPl: string;
}

export interface QuizQuestion {
  id: string;
  questionEn: string;
  questionPl: string;
  options: string[];
  correctIndex: number;
  explanationPl: string;
}

export interface ActiveTask {
  instructionPl: string;
  scenarioEn: string;
  targetPhrases: string[];
  sampleAnswerEn: string;
}

export interface EnglishTrack {
  vocabulary: VocabItem[];
  clozeTextEn: string;
  clozeContextPl: string;
  clozeGaps: ClozeGap[];
  quizQuestions: QuizQuestion[];
  activeTask: ActiveTask;
}

export interface PromptTemplate {
  id: string;
  titlePl: string;
  toolTarget: string;
  promptEn: string;
  explanationPl: string;
  keyPhrases: string[];
}

export interface VideoSource {
  title: string;
  channel: string;
  youtubeId: string;
  duration: string;
  descriptionPl: string;
}

export interface StageLesson {
  id: string;
  stageNumber: number;
  title: string;
  shortTitle: string;
  subtitlePl: string;
  videos: {
    pl: VideoSource;
    en: VideoSource;
  };
  transcript: TranscriptSegment[];
  englishTrack: EnglishTrack;
  prompts: PromptTemplate[];
  perspectives: Record<PerspectiveKey, PerspectiveDetail>;
}

export interface EnglishReviewResult {
  scoreLabel: string;
  correctedText: string;
  b2Upgrade: string;
  errorBreakdown: Array<{
    original: string;
    correction: string;
    explanationPl: string;
  }>;
  encouragementPl: string;
}

export interface ProjectSimulatorState {
  projectName: string;
  projectType: "Gra 2D/3D" | "Aplikacja Web/SaaS" | "Aplikacja Mobilna / Desktop";
  targetAudience: string;
  stageOutputs: Record<number, string>;
}

export interface SavedVocabEntry {
  id: string;
  en: string;
  pl: string;
  phonetic?: string;
  contextPl: string;
  exampleEn: string;
  stageTitle: string;
  savedAt: string;
}

export interface YouTubeClozeExercise {
  id: string;
  gapNumber: number;
  sentenceWithBlank: string;
  correctWord: string;
  options: string[];
  explanationPl: string;
}

export interface YouTubeTranscriptAnalysis {
  youtubeUrl: string;
  videoId: string | null;
  lessonTitlePl: string;
  technicalSummaryPl: string[];
  hardestWords: VocabItem[];
  clozeExercises: YouTubeClozeExercise[];
  transcriptSegments: TranscriptSegment[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: string;
}
