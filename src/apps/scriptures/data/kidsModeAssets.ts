import kidsManifestData from '../../../../public/kids_mode_manifest.json';
import legacyData from '../../../../public/assets/aistudio/kids_mode_assets_a94e4c8f.json';

export interface ColoringPageItem {
  id: string;
  title: string;
  theme: string;
  category?: 'creation' | 'noah' | 'maps' | 'characters' | 'general_scenes' | string;
  epoch?: number;
  scripture_ref?: string;
  suggestedColors: string[];
  svgXml: string;
  image_src?: string;
  coloring_src?: string;
  thumbnail_src?: string;
}

export interface KidsStoryItem {
  id: string;
  title: string;
  targetAge: 'Ages 3-5' | 'Ages 6-8' | 'Ages 9-12' | string;
  theme: string;
  text: string;
  coreValue: string;
  discussionQuestion: string;
}

export interface MatchingPairItem {
  id: number;
  symbol: string;
  name: string;
  meaning: string;
}

export interface QuizQuestionItem {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface WordScrambleItem {
  id: number;
  scrambled: string;
  answer: string;
  hint: string;
}

export interface SymbolPaletteItem {
  symbol: string;
  colorHex: string;
  meaning: string;
}

export interface PrintablePacketSection {
  heading: string;
  bodyHtml: string;
}

export interface PrintablePacketData {
  title: string;
  instructions: string;
  sections: PrintablePacketSection[];
}

export interface PedagogicalPillar {
  principle: string;
  detail: string;
}

export interface AdultGuideData {
  title: string;
  summary: string;
  pedagogicalPillars: PedagogicalPillar[];
  conversationPrompts: string[];
}

export interface StoryPlannerItem {
  id: number;
  title: string;
  category: string;
  epoch: number;
  scripture: string;
  objective: string;
  key_verse: string;
  suggested_activity: string;
  discussion_prompt: string;
}

export interface KidsModeAssetsData {
  coloringPages: ColoringPageItem[];
  stories: KidsStoryItem[];
  storyPlanners: StoryPlannerItem[];
  games: {
    matchingPairs: MatchingPairItem[];
    chronologicalQuiz: QuizQuestionItem[];
    wordScramble: WordScrambleItem[];
    symbolPaletteGuide: SymbolPaletteItem[];
  };
  printablePacket: PrintablePacketData;
  adultGuide: AdultGuideData;
  counts: {
    total_assets: number;
    creation: number;
    noah: number;
    maps: number;
    characters: number;
    general_scenes: number;
  };
}

// Convert all 495 verified assets from kids_mode_manifest.json to replace the old 8 placeholders
const full495ColoringPages: ColoringPageItem[] = kidsManifestData.assets.map((asset) => ({
  id: asset.id,
  title: asset.name,
  theme: asset.theme,
  category: asset.category,
  epoch: asset.epoch,
  scripture_ref: asset.scripture_ref,
  suggestedColors: asset.suggested_colors,
  svgXml: asset.svgXml,
  image_src: asset.image_src,
  coloring_src: asset.coloring_src,
  thumbnail_src: asset.thumbnail_src
}));

export const KIDS_ASSETS: KidsModeAssetsData = {
  coloringPages: full495ColoringPages,
  stories: legacyData.stories as KidsStoryItem[],
  storyPlanners: (kidsManifestData.story_planners || []) as StoryPlannerItem[],
  games: legacyData.games as {
    matchingPairs: MatchingPairItem[];
    chronologicalQuiz: QuizQuestionItem[];
    wordScramble: WordScrambleItem[];
    symbolPaletteGuide: SymbolPaletteItem[];
  },
  printablePacket: legacyData.printablePacket as PrintablePacketData,
  adultGuide: legacyData.adultGuide as AdultGuideData,
  counts: {
    total_assets: full495ColoringPages.length,
    creation: 50,
    noah: 26,
    maps: 89,
    characters: 30,
    general_scenes: 300
  }
};

export default KIDS_ASSETS;
