import React, { useState } from 'react';
import { AppView, Character, CharacterType, Difficulty } from './types';
import { speakText } from './services/geminiService';
import { Layout } from './components/Layout';

// Games
import { ColoringGame } from './components/games/ColoringGame'; // Contains Build It Logic
import { EncryptionGame } from './components/games/EncryptionGame';
import { StoryGame } from './components/games/StoryGame'; // Contains Jungle Path Logic
import { LogicGame } from './components/games/LogicGame'; // Contains Dance Party Logic
import { RewardVideo } from './components/RewardVideo';

const CHARACTERS: Character[] = [
  { id: CharacterType.BEAR, name: 'Barnaby Bear', emoji: '🐻', color: 'bg-amber-600', desc: 'Strong & Kind' },
  { id: CharacterType.BUNNY, name: 'Bella Bunny', emoji: '🐰', color: 'bg-pink-400', desc: 'Fast & Happy' },
  { id: CharacterType.FOX, name: 'Felix Fox', emoji: '🦊', color: 'bg-orange-500', desc: 'Clever & Fun' },
  { id: CharacterType.CAT, name: 'Chloe Cat', emoji: '🐱', color: 'bg-gray-400', desc: 'Curious & Sweet' },
];

export default function App() {
  const [view, setView] = useState<AppView>(AppView.LANDING);
  const [character, setCharacter] = useState<Character | null>(null);
  const [difficulty, setDifficulty] = useState<Difficulty>(Difficulty.EASY);
  const [rewardActivity, setRewardActivity] = useState<string>('');

  const handleStart = () => {
    setView(AppView.CHARACTER_SELECT);
    speakText("Welcome! Pick a friend to play with!");
  };

  const handleCharacterSelect = (char: Character) => {
    setCharacter(char);
    speakText(`Hi, I'm ${char.name}! Let's play!`);
    setView(AppView.MAIN_MENU);
  };

  const handleDifficultyChange = (diff: Difficulty) => {
    setDifficulty(diff);
    let msg = "Easy peasy!";
    if (diff === Difficulty.MEDIUM) msg = "Let's try a challenge!";
    if (diff === Difficulty.HARD) msg = "Super hard mode!";
    speakText(msg);
  }

  const handleGameFinish = (activity: string) => {
    setRewardActivity(activity);
    setView(AppView.REWARD_VIDEO);
  };

  const handleRewardClose = () => {
    setView(AppView.MAIN_MENU);
  };

  // View Renders
  if (view === AppView.LANDING) {
    return (
      <div className="h-screen w-full bg-yellow-100 flex flex-col items-center justify-center p-4 relative overflow-hidden">
        {/* Decorative BG elements */}
        <div className="absolute top-10 left-10 text-8xl opacity-20 animate-bounce">☀️</div>
        <div className="absolute bottom-10 right-10 text-8xl opacity-20 animate-pulse">🌳</div>
        
        <h1 className="text-5xl md:text-7xl font-bold text-blue-600 mb-8 text-center drop-shadow-lg relative z-10">
          Little Explorers
        </h1>
        <button 
          onClick={handleStart}
          className="bg-green-500 hover:bg-green-400 text-white text-3xl font-bold py-6 px-12 rounded-full shadow-[0_10px_0_rgb(21,128,61)] active:shadow-none active:translate-y-2 transition-all relative z-10"
        >
          START PLAYING ▶
        </button>
      </div>
    );
  }

  if (view === AppView.CHARACTER_SELECT) {
    return (
      <Layout title="Pick a Friend" onHome={() => setView(AppView.LANDING)}>
        <div className="grid grid-cols-2 gap-6 w-full max-w-2xl">
          {CHARACTERS.map(char => (
            <button
              key={char.id}
              onClick={() => handleCharacterSelect(char)}
              className="bg-white hover:bg-yellow-50 p-6 rounded-3xl shadow-xl flex flex-col items-center transition-transform hover:scale-105 border-b-8 border-gray-200"
            >
              <span className="text-7xl mb-4">{char.emoji}</span>
              <span className="text-xl font-bold text-gray-700">{char.name}</span>
            </button>
          ))}
        </div>
      </Layout>
    );
  }

  if (view === AppView.MAIN_MENU && character) {
    return (
      <Layout title={`Play with ${character.name}`} onHome={() => setView(AppView.LANDING)}>
        <div className="flex flex-col items-center w-full max-w-4xl h-full justify-center">
          
          {/* Difficulty Selector */}
          <div className="bg-white p-3 rounded-2xl mb-6 flex gap-2 shadow-sm">
            <button 
              onClick={() => handleDifficultyChange(Difficulty.EASY)}
              className={`px-4 py-2 rounded-xl text-lg font-bold transition-all ${difficulty === Difficulty.EASY ? 'bg-green-400 text-white shadow-md scale-105' : 'bg-gray-100 text-gray-400'}`}
            >
              ⭐ Easy
            </button>
            <button 
              onClick={() => handleDifficultyChange(Difficulty.MEDIUM)}
              className={`px-4 py-2 rounded-xl text-lg font-bold transition-all ${difficulty === Difficulty.MEDIUM ? 'bg-yellow-400 text-white shadow-md scale-105' : 'bg-gray-100 text-gray-400'}`}
            >
              ⭐⭐ Mid
            </button>
            <button 
              onClick={() => handleDifficultyChange(Difficulty.HARD)}
              className={`px-4 py-2 rounded-xl text-lg font-bold transition-all ${difficulty === Difficulty.HARD ? 'bg-red-400 text-white shadow-md scale-105' : 'bg-gray-100 text-gray-400'}`}
            >
              ⭐⭐⭐ Hard
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4 md:gap-8 w-full p-2 max-w-2xl">
              {/* Game Buttons - using updated names */}
              <GameButton 
                title="Build It!" 
                emoji="🔨" 
                color="bg-red-400" 
                onClick={() => setView(AppView.GAME_BUILD)} 
              />
              <GameButton 
                title="Secret Code" 
                emoji="🔍" 
                color="bg-purple-400" 
                onClick={() => setView(AppView.GAME_ENCRYPTION)} 
              />
              <GameButton 
                title="Jungle Path" 
                emoji="🌴" 
                color="bg-green-400" 
                onClick={() => setView(AppView.GAME_ADVENTURE)} 
              />
              <GameButton 
                title="Dance Party" 
                emoji="💃" 
                color="bg-blue-400" 
                onClick={() => setView(AppView.GAME_RHYTHM)} 
              />
          </div>
        </div>
      </Layout>
    );
  }

  if (view === AppView.REWARD_VIDEO && character) {
    return <RewardVideo character={character} activity={rewardActivity} onClose={handleRewardClose} />;
  }

  // Games Render - Mapped to the new Logic Components
  if (character) {
    switch (view) {
        case AppView.GAME_BUILD: // Was Coloring
            return <ColoringGame character={character} difficulty={difficulty} onBack={() => setView(AppView.MAIN_MENU)} onFinish={handleGameFinish} />;
        case AppView.GAME_ENCRYPTION:
            return <EncryptionGame character={character} difficulty={difficulty} onBack={() => setView(AppView.MAIN_MENU)} onFinish={handleGameFinish} />;
        case AppView.GAME_ADVENTURE: // Was Story
             return <StoryGame character={character} difficulty={difficulty} onBack={() => setView(AppView.MAIN_MENU)} onFinish={handleGameFinish} />;
        case AppView.GAME_RHYTHM: // Was Logic
             return <LogicGame character={character} difficulty={difficulty} onBack={() => setView(AppView.MAIN_MENU)} onFinish={handleGameFinish} />;
        default:
            return null;
    }
  }

  return null;
}

// Sub-component for Menu Button
const GameButton = ({ title, emoji, color, onClick }: { title: string, emoji: string, color: string, onClick: () => void }) => (
  <button 
    onClick={onClick}
    className={`${color} hover:brightness-110 text-white p-4 md:p-8 rounded-3xl shadow-[0_8px_0_rgba(0,0,0,0.2)] flex flex-col items-center justify-center aspect-square transition-all active:shadow-none active:translate-y-2`}
  >
    <span className="text-5xl md:text-8xl drop-shadow-md mb-2">{emoji}</span>
    <span className="text-xl md:text-2xl font-bold">{title}</span>
  </button>
);