export type ScreenName =
  | 'onboarding'
  | 'paywall'
  | 'home'
  | 'stories'
  | 'reader'
  | 'quiz'
  | 'duas'
  | 'sleep'
  | 'stars'
  | 'parents';

export type ThemeMode = 'garden' | 'night';

export type ChildProfile = {
  id?: number;
  name: string;
  avatar:
    | 'camel'
    | 'lion'
    | 'turtle'
    | 'rabbit'
    | 'duck'
    | 'fox'
    | 'owl'
    | 'deer'
    | 'elephant'
    | 'butterfly'
    | 'crescent'
    | 'goldStar'
    | 'flower'
    | 'book'
    | 'lantern'
    | 'moon'
    | 'tree'
    | 'boat'
    | 'star';
  storyTime?: string;
  stars: number;
  level: string;
};

export type ParentAccount = {
  id: number;
  name: string;
  email: string;
};

export type AppScreen = {
  screen: ScreenName;
  setScreen: (screen: ScreenName) => void;
  selectedProphetId: string | number;
  setSelectedProphetId: (id: string | number) => void;
  hasPremium: boolean;
  setHasPremium: (enabled: boolean) => void;
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  profile: ChildProfile;
  setProfile: (profile: ChildProfile) => void;
  parent?: ParentAccount | null;
  setParent?: (parent: ParentAccount | null) => void;
  parentToken?: string | null;
  setParentToken?: (token: string | null) => void;
};

export type Prophet = {
  id: string | number;
  slug?: string;
  name: string;
  symbol: string;
  symbol_url?: string | null;
  image_url?: string | null;
  status?: 'done' | 'current' | 'locked';
  readingMinutes?: number;
  reading_minutes?: number;
  is_premium?: boolean;
  story?: {
    title: string;
    summary?: string;
    reading_minutes?: number;
  };
};

export type StoryPage = {
  title: string;
  prophetId: string;
  page: number;
  body: string;
  audioDuration: string;
  audioUrl?: string | null;
};

export type QuizQuestion = {
  prompt: string;
  choices: string[];
  answerIndex: number;
};

export type ProphetStory = Prophet & {
  story?: {
    id: number;
    title: string;
    summary?: string;
    reading_minutes?: number;
    audio_url?: string | null;
    pages?: Array<{
      id: number;
      page_number: number;
      body: string;
      audio_url?: string | null;
      audio_duration?: string | null;
    }>;
  };
  quizzes?: Array<{
    id: number;
    title: string;
    questions?: Array<{
      id: number;
      prompt: string;
      choices: string[];
      answer_index: number;
      sort_order: number;
    }>;
  }>;
};
