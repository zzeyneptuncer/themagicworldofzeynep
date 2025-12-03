import React, { useEffect, useRef } from 'react';
import { speakText } from '../services/geminiService';
import { Character } from '../types';

interface RewardVideoProps {
  character: Character;
  activity: string; 
  onClose: () => void;
}

export const RewardVideo: React.FC<RewardVideoProps> = ({ character, activity, onClose }) => {
  const hasSpokenRef = useRef(false);

  useEffect(() => {
    if (!hasSpokenRef.current) {
        speakText(`Yay! Great job! Look at ${character.name} go!`);
        hasSpokenRef.current = true;
    }
  }, [character.name]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/90 p-4">
      {/* Celebration Container */}
      <div className="bg-gradient-to-b from-blue-300 to-blue-500 rounded-3xl p-8 w-full max-w-3xl aspect-video relative flex flex-col items-center justify-center overflow-hidden shadow-2xl ring-8 ring-yellow-400">
        
        {/* Animated Character */}
        <div className="text-[150px] animate-bounce mb-4 filter drop-shadow-2xl">
          {character.emoji}
        </div>

        {/* Confetti / Sparkles (Simple CSS representation) */}
        <div className="absolute top-10 left-10 text-6xl animate-pulse">✨</div>
        <div className="absolute top-20 right-20 text-6xl animate-pulse delay-75">⭐</div>
        <div className="absolute bottom-10 left-1/4 text-6xl animate-bounce delay-100">🎈</div>
        <div className="absolute bottom-20 right-10 text-6xl animate-bounce delay-150">🎉</div>

        <h2 className="text-3xl md:text-5xl font-bold text-white text-center mt-4 drop-shadow-md">
          Good Job {activity}!
        </h2>
      </div>

      <button 
        onClick={onClose}
        className="mt-8 bg-pink-500 hover:bg-pink-400 text-white text-3xl font-bold py-4 px-12 rounded-full shadow-[0_8px_0_rgb(190,24,93)] active:shadow-none active:translate-y-2 transition-all"
      >
        Play Again!
      </button>
    </div>
  );
};