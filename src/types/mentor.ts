export type CefrLevel = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";

export type IndustryDomain =
  | "IT & Kodowanie"
  | "Gamedev & 3D"
  | "UI/UX & Produkt"
  | "Biznes & Klient"
  | "AI & Prompty"
  | "Bezpieczeństwo & DevOps"
  | "Kariera & CV";

export type AppSectionId =
  | "dashboard"
  | "cefr-course"
  | "circle"
  | "academy"
  | "shadowing"
  | "three-listen"
  | "srs-review"
  | "glossary"
  | "grammar"
  | "five-sentences"
  | "courses"
  | "mentor"
  | "mobile-app";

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
  level?: CefrLevel;
  domain?: IndustryDomain;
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
  level?: CefrLevel;
  domain?: IndustryDomain;
}

export interface CefrLevelMeta {
  level: CefrLevel;
  nextLevel: CefrLevel | "C2+";
  titlePl: string;
  subtitlePl: string;
  weeksRange: string;
  goalPl: string;
  industryFocusPl: string;
  recommendedRate: number;
  badgeColor: string;
}

export interface CefrVocabEntry extends VocabItem {
  level: CefrLevel;
  domain: IndustryDomain;
}

export interface CefrGrammarLesson {
  id: string;
  level: CefrLevel;
  titlePl: string;
  patternEn: string;
  explanationPl: string;
  industryExamples: Array<{ en: string; pl: string }>;
  quickCheck: {
    promptEn: string;
    options: string[];
    correctIndex: number;
    explanationPl: string;
  };
}

export interface ShadowingPhrase {
  id: string;
  level: CefrLevel;
  domain: IndustryDomain;
  en: string;
  pl: string;
  stressHint: string;
  contextPl: string;
}

export interface ThreeListenItem {
  id: string;
  level: CefrLevel;
  domain: IndustryDomain;
  titlePl: string;
  speaker: string;
  textEn: string;
  textPl: string;
  keyPhrases: Array<{ en: string; pl: string }>;
  comprehensionQuestionPl: string;
  comprehensionAnswerPl: string;
  retellPromptPl: string;
}

export interface CircleStepDef {
  id: "review" | "listen" | "vocab" | "speak" | "real" | "reflect";
  minutes: number;
  titlePl: string;
  descPl: string;
  targetSection: AppSectionId;
}

export interface SrsCardProgress {
  wordId: string;
  box: number; // 1..5 Leitner box
  nextReviewDate: string; // YYYY-MM-DD
  correctCount: number;
  wrongCount: number;
}

export interface LessonVideoItem {
  domain: IndustryDomain;
  title: string;
  creator: string;
  embedUrl: string;
  watchUrl: string;
  durationLabel: string;
  skillFocusPl: string;
  cefrWatchTipPl: string;
}

export interface LessonQuizQuestion {
  promptEn: string;
  options: string[];
  correctIndex: number;
  explanationPl: string;
}

export interface LessonVocabCloze {
  sentenceWithBlank: string;
  correctWord: string;
  options: string[];
  explanationPl: string;
}

export interface CefrLesson {
  id: string;
  lessonNumber: number;
  level: CefrLevel;
  domain: IndustryDomain;
  titlePl: string;
  durationMin: number;
  goalPl: string;
  hardSkillPl: string;
  softSkillPl: string;
  keyWords: Array<{
    en: string;
    phonetic: string;
    pl: string;
    exampleEn: string;
  }>;
  dialogue: Array<{
    speaker: string;
    en: string;
    pl: string;
  }>;
  comprehensionQuestions: LessonQuizQuestion[];
  vocabCloze: LessonVocabCloze[];
  practiceTaskPl: string;
  sampleAnswerEn: string;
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
