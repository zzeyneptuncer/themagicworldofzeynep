export enum AppView {
  LANDING = 'LANDING',
  CHARACTER_SELECT = 'CHARACTER_SELECT',
  MAIN_MENU = 'MAIN_MENU',
  GAME_BUILD = 'GAME_BUILD', // Formerly Coloring
  GAME_ENCRYPTION = 'GAME_ENCRYPTION',
  GAME_ADVENTURE = 'GAME_ADVENTURE', // Formerly Story
  GAME_RHYTHM = 'GAME_RHYTHM', // Formerly Logic
  REWARD_VIDEO = 'REWARD_VIDEO'
}

export enum CharacterType {
  BEAR = 'Bear',
  BUNNY = 'Bunny',
  FOX = 'Fox',
  CAT = 'Cat'
}

export enum Difficulty {
  EASY = 'EASY',
  MEDIUM = 'MEDIUM',
  HARD = 'HARD'
}

export interface Character {
  id: CharacterType;
  name: string;
  emoji: string;
  color: string;
  desc: string;
}

export interface EncryptionSymbol {
  id: number;
  shape: string;
  matchId: number;
}
