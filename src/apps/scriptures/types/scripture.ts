export interface ScriptureTheme {
  primaryColor: string;
  textColor: string;
  backgroundColor: string;
  bannerBackground: string;
  bannerTextColor: string;
}

export interface ScriptureHeader {
  title: string;
  populatedBy: string;
  publishedBy: string;
}

export interface ScriptureDedication {
  statement: string;
  noteOfTrueLoveAndFaith: string;
}

export interface MotifItem {
  term: string;
  definition: string;
  scriptureRef?: string;
}

export interface MotifsAndDefinitions {
  theme?: ScriptureTheme;
  motifs: MotifItem[];
  tenets: string[];
  authorDisclaimer: string;
}

export interface ReferenceBook {
  id: number;
  title: string;
  canonicalContribution: string;
  unmergedCorpusSource?: string;
  testamentGroup?: 'Tanakh / Old Testament' | 'New Testament' | 'Deuterocanonical' | 'Ethiopian Extended Canon' | 'Apostolic & Wisdom Scrolls';
  familiarInStandard?: boolean;
  summary?: string;
  modernEnglishExcerpt?: string;
}

export interface ScripturePackage {
  theme: ScriptureTheme;
  header: ScriptureHeader;
  dedication: ScriptureDedication;
  openingBanner: string;
  closingBanner: string;
  motifsDisclaimer: string;
  foundationalTenets?: string[];
  motifsAndDefinitions: MotifsAndDefinitions;
  totalBooks: number;
  totalWords: number;
  continuousStory: string;
  referenceIndex: Record<string, ReferenceBook>;
}

export interface StoryChunk {
  id: number;
  text: string;
  epochNumber?: number;
  isEpochStart?: boolean;
  renderEpochDivider?: boolean;
}

export interface SearchMatch {
  chunkIndex: number;
  offset: number;
  length: number;
  snippet: string;
  matchIndex: number;
}

export interface PacingState {
  secondsActive: number;
  furthestChunkIndex: number;
  totalChunks: number;
  hasReachedEnd: boolean;
  scholarlyBridgeCompleted: boolean;
  isUnlocked: boolean;
  lastReadTimestamp: number;
}

export interface StudyBookmark {
  id: string;
  chunkIndex: number;
  title: string;
  preview: string;
  timestamp: number;
}

export interface StudyNote {
  id: string;
  chunkIndex: number;
  text: string;
  timestamp: number;
  title?: string;
}

export type ReaderTheme = 'dark' | 'light' | 'sepia' | 'high-contrast' | 'blood-red' | 'contrast-black';
export type LineSpacing = 'tight' | 'normal' | 'relaxed';
export type PageWidth = 'standard' | 'wide' | 'full';

export type AppFunction =
  | 'canon'
  | 'story'
  | 'legal'
  | 'veritas'
  | 'priesthood'
  | 'audio'
  | 'wellbeing';

