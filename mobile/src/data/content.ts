import { Prophet, QuizQuestion, StoryPage } from '../types';

export const prophets: Prophet[] = [
  { id: 'adam', name: 'Adam', symbol: 'tree', status: 'done', readingMinutes: 4 },
  { id: 'nuh', name: 'Nouh', symbol: 'boat', status: 'done', readingMinutes: 5 },
  { id: 'ibrahim', name: 'Ibrahim', symbol: 'star', status: 'current', readingMinutes: 6 },
  { id: 'musa', name: 'Moussa', symbol: 'staff', status: 'locked', readingMinutes: 7 },
  { id: 'issa', name: 'Issa', symbol: 'palm', status: 'locked', readingMinutes: 6 },
  { id: 'muhammad', name: 'Mohammed', symbol: 'kaaba', status: 'locked', readingMinutes: 8 }
];

export const storyPage: StoryPage = {
  title: "L'arche de Nouh",
  prophetId: 'nuh',
  page: 3,
  body:
    "Allah demanda à Nouh de construire une grande arche. Il obéit avec patience, même quand les gens ne comprenaient pas encore la sagesse de son effort.",
  audioDuration: '1:24'
};

export const quiz: QuizQuestion[] = [
  {
    prompt: 'Nouh construisit une arche avec patience.',
    choices: ['Vrai', 'Faux'],
    answerIndex: 0
  },
  {
    prompt: 'Nouh resta patient et confiant en Allah.',
    choices: ['Vrai', 'Faux'],
    answerIndex: 0
  }
];

export const duas = [
  { title: 'Avant de manger', arabic: 'بسم الله', transliteration: 'Bismillah', symbol: 'plate' },
  { title: 'Avant de dormir', arabic: 'باسمك اللهم', transliteration: 'Bismika Allahumma', symbol: 'moon' },
  { title: 'Au réveil', arabic: 'الحمد لله', transliteration: 'Alhamdulillah', symbol: 'sun' },
  { title: 'En sortant', arabic: 'توكلت على الله', transliteration: "Tawakkaltu 'ala Allah", symbol: 'door' }
];

export const badges = [
  { title: "Ami d'Adam", symbol: 'tree', unlocked: true },
  { title: 'Ami de Nouh', symbol: 'boat', unlocked: true },
  { title: "Sage d'Ibrahim", symbol: 'star', unlocked: false },
  { title: 'Ami de Moussa', symbol: 'staff', unlocked: false },
  { title: "Ami d'Issa", symbol: 'palm', unlocked: false },
  { title: 'Compagnon', symbol: 'kaaba', unlocked: false }
];

export const symbolText: Record<string, string> = {
  tree: '🌳',
  boat: '⛵',
  star: '⭐',
  staff: '✨',
  palm: '🌴',
  kaaba: '◼',
  moon: '🌙',
  plate: '🍽',
  sun: '☀',
  door: '⌂',
  butterfly: '🦋',
  crescent: '🌙',
  goldStar: '⭐',
  flower: '🌸',
  book: '📖',
  lantern: '🏮'
};
