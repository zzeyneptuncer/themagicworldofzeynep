import React, { useState, useEffect } from 'react';
import { Character, Difficulty } from '../../types';
import { Layout } from '../Layout';
import { speakText, playTone } from '../../services/geminiService';

interface Props {
  character: Character;
  difficulty: Difficulty;
  onBack: () => void;
  onFinish: (activity: string) => void;
}

interface Scene {
  obstacle: string; // Emoji
  desc: string;
  correct: string; // Emoji key
  options: { emoji: string, name: string, isCorrect: boolean }[];
}

export const StoryGame: React.FC<Props> = ({ character, difficulty, onBack, onFinish }) => {
  // NOTE: This component is now the "Jungle Path" Game
  const [currentSceneIndex, setCurrentSceneIndex] = useState(0);
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [isWrong, setIsWrong] = useState(false);

  useEffect(() => {
    generateScenes();
    speakText(`Oh no! ${character.name} is stuck. Help ${character.name} choose the right tool!`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [difficulty]);

  const generateScenes = () => {
    const allScenes: Scene[] = [
      { 
        obstacle: '🌧️', desc: 'It is raining!', correct: '☂️',
        options: [{emoji: '☂️', name: 'Umbrella', isCorrect: true}, {emoji: '🍦', name: 'Ice Cream', isCorrect: false}]
      },
      { 
        obstacle: '🔒', desc: 'A locked door!', correct: '🔑',
        options: [{emoji: '🍌', name: 'Banana', isCorrect: false}, {emoji: '🔑', name: 'Key', isCorrect: true}]
      },
      { 
        obstacle: '🌊', desc: 'A big river!', correct: '🛶',
        options: [{emoji: '🛶', name: 'Boat', isCorrect: true}, {emoji: '🚲', name: 'Bike', isCorrect: false}]
      },
      { 
        obstacle: '🌑', desc: 'It is too dark!', correct: '🔦',
        options: [{emoji: '🕶️', name: 'Sunglasses', isCorrect: false}, {emoji: '🔦', name: 'Flashlight', isCorrect: true}]
      },
      { 
        obstacle: '🔥', desc: 'A hot fire!', correct: '🧯',
        options: [{emoji: '🧯', name: 'Extinguisher', isCorrect: true}, {emoji: '🪵', name: 'Wood', isCorrect: false}]
      },
      { 
        obstacle: '🐕', desc: 'A hungry dog!', correct: '🍖',
        options: [{emoji: '⚽', name: 'Ball', isCorrect: false}, {emoji: '🍖', name: 'Bone', isCorrect: true}]
      },
      { 
        obstacle: '🌵', desc: 'Prickly cactus!', correct: '🧤',
        options: [{emoji: '🧤', name: 'Gloves', isCorrect: true}, {emoji: '🦶', name: 'Foot', isCorrect: false}]
      }
    ];

    let count = 3;
    if (difficulty === Difficulty.MEDIUM) count = 5;
    if (difficulty === Difficulty.HARD) count = 7;

    // Shuffle and slice
    const gameScenes = allScenes.sort(() => Math.random() - 0.5).slice(0, count);
    setScenes(gameScenes);
  };

  const handleChoice = (isCorrect: boolean) => {
    if (isCorrect) {
      playTone(800, 'sine', 0.2);
      if (currentSceneIndex + 1 >= scenes.length) {
        speakText(`Hooray! ${character.name} made it home!`);
        onFinish('completing the adventure');
      } else {
        speakText("Good job! Next one!");
        setCurrentSceneIndex(prev => prev + 1);
        setIsWrong(false);
      }
    } else {
      playTone(200, 'sawtooth', 0.4);
      speakText("Oops, that won't work. Try again!");
      setIsWrong(true);
      setTimeout(() => setIsWrong(false), 1000);
    }
  };

  if (scenes.length === 0) return <div>Loading...</div>;

  const scene = scenes[currentSceneIndex];

  return (
    <Layout title="Jungle Path" onHome={onBack} bgColor="bg-green-50">
      <div className="flex flex-col items-center justify-center w-full max-w-3xl h-full py-4 gap-8">
        
        {/* Progress Bar */}
        <div className="w-full h-4 bg-gray-200 rounded-full overflow-hidden border border-gray-300">
          <div 
            className="h-full bg-green-500 transition-all duration-500"
            style={{ width: `${((currentSceneIndex) / scenes.length) * 100}%` }}
          />
        </div>

        {/* Scene Container */}
        <div className="flex items-center justify-center gap-4 md:gap-12 w-full">
            {/* Character */}
            <div className="text-6xl md:text-8xl animate-bounce">
                {character.emoji}
            </div>

            {/* Path */}
            <div className="h-4 w-12 md:w-24 bg-stone-300 rounded-full relative overflow-hidden">
                <div className="absolute top-0 left-0 h-full w-full border-t-2 border-dashed border-stone-400"></div>
            </div>

            {/* Obstacle */}
            <div className={`text-7xl md:text-9xl p-6 bg-white rounded-3xl shadow-lg border-4 border-red-200 transition-transform ${isWrong ? 'animate-shake bg-red-50' : ''}`}>
                {scene.obstacle}
            </div>
        </div>

        <p className="text-2xl font-bold text-gray-700 text-center">{scene.desc}</p>

        {/* Choices */}
        <div className="grid grid-cols-2 gap-6 w-full max-w-lg mt-4">
            {scene.options.map((opt, idx) => (
                <button
                    key={idx}
                    onClick={() => handleChoice(opt.isCorrect)}
                    className="bg-white hover:bg-yellow-50 border-b-8 border-gray-200 active:border-b-0 active:translate-y-2 p-6 rounded-3xl shadow-xl flex flex-col items-center transition-all hover:scale-105"
                >
                    <span className="text-6xl md:text-7xl mb-2">{opt.emoji}</span>
                </button>
            ))}
        </div>

      </div>
      <style>{`
        @keyframes shake {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-10px); }
            75% { transform: translateX(10px); }
        }
        .animate-shake { animation: shake 0.4s ease-in-out; }
      `}</style>
    </Layout>
  );
};