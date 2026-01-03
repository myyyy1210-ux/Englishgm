
export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  score: number;
  badge: string;
}

export interface VocabularyItem {
  word: string;
  ipa: string;
  type: string;
  meaning: string;
  audioUrl?: string;
}

export interface Question {
  id: number;
  text: string;
  options: string[];
  correctAnswer: string;
  explanation?: string;
}

export interface ListeningPart {
  id: number;
  title: string;
  script: string;
  questions: Question[];
}

export interface ReadingChallenge {
  id: string;
  topic: string;
  title: string;
  content: string;
  imageUrl?: string;
  questions: Question[];
}

export interface ModuleData {
  id: string;
  title: string;
  icon: string;
  description: string;
  objectives: string[];
  vocabulary: VocabularyItem[];
  listeningParts?: ListeningPart[];
  readingPart?: {
    title: string;
    content: string;
  };
  speakingPrompt?: string;
  suggestedGames?: string[];
}

export type View = 
  | 'home' 
  | 'modules' 
  | 'practice' 
  | 'games' 
  | 'leaderboard' 
  | 'module-detail' 
  | 'listening-test' 
  | 'practice-speaking'
  | 'practice-reading'
  | 'practice-writing'
  | 'lucky-wheel' 
  | 'vocab-match' 
  | 'escape-room' 
  | 'role-play';

export interface LeaderboardEntry {
  rank: number;
  name: string;
  score: number;
  badge: string;
  isCurrentUser?: boolean;
}

export interface EscapeChallenge {
  id: number;
  type: 'reading' | 'listening' | 'puzzle' | 'speaking' | 'match' | 'choice' | 'quiz';
  title: string;
  description: string;
  content: string; 
  question?: string;
  options?: string[];
  correctAnswer?: string;
  prompt?: string;
  pairs?: { left: string, right: string, id: string }[];
  scenarios?: { text: string, isCorrect: boolean }[];
}

export interface RolePlayScenario {
  id: string;
  topic: string;
  role: string;
  icon: string;
  situation: string;
  task: string;
  prompts: string[];
  color: string;
}

export interface VoicePersona {
  id: string;
  name: string;
  icon: string;
  color: string;
  accentNote: string;
  description: string;
}

export interface FunnyTopic {
  id: string;
  name: string;
  icon: string;
  prompt: string;
}

export type GameCategory = 'Vocabulary' | 'Listening' | 'Speaking' | 'Reading' | 'Writing' | 'Lucky Bonus';

export interface GameQuestion {
  category: GameCategory;
  question: string;
  options?: string[];
  correctAnswer?: string;
  prompt?: string;
  dialogue?: string;
  multiQuestions?: { text: string; options: string[]; correctAnswer: string }[];
}

export interface VocabMatchPair {
  id: string;
  word: string;
  ipa: string;
  icon: string;
}

export interface FlashTapItem {
  icon: string;
  text: string;
  tags: string[];
}

export interface ChaosItem {
  icon: string;
  label: string;
  attributes: string[];
}

export interface ChaosRule {
  text_en: string;
  text_vi: string;
  target_attribute: string;
  is_reverse: boolean;
}