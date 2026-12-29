export type CharacterId = 'rashad' | 'aygun' | 'elcin' | 'narmin';

export interface Character {
  id: CharacterId;
  name: string;
  role: string;
  image: string;
  backdropClass: string;
  accentHex: string;
  neLines: string[];
  ufLines: string[];
  normalReplies: string[];
}

export interface DialogueEntry {
  text: string;
  isSempisem: boolean;
  hint?: string;
}

export type GameScreen = 'TITLE_MENU' | 'PLAYING' | 'FREE_STAGE' | 'GAME_OVER';

export type Difficulty = 'easy' | 'normal' | 'fast';

export type RoundStage =
  | 'SPEAKING'
  | 'WAIT_NE'
  | 'WAIT_UF'
  | 'RESOLVED_COMBO'
  | 'RESOLVED_NORMAL'
  | 'MISSED';

export interface HistoryItem {
  id: number;
  speakerId: CharacterId;
  listenerId: CharacterId;
  sentence: string;
  isSempisem: boolean;
  neReply?: string;
  ufReply?: string;
  normalReply?: string;
  outcome?: 'combo' | 'normal' | 'miss';
}
