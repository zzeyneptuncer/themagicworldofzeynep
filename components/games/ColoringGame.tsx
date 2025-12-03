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

// Data for different build targets
const LEVEL_DATA = {
  [Difficulty.EASY]: {
    name: 'Face',
    parts: [
      { id: 'l_eye', emoji: '👁️', x: 35, y: 35, label: 'Eye' },
      { id: 'r_eye', emoji: '👁️', x: 65, y: 35, label: 'Eye' },
      { id: 'nose', emoji: '👃', x: 50, y: 50, label: 'Nose' },
      { id: 'mouth', emoji: '👄', x: 50, y: 70, label: 'Mouth' },
    ],
    baseEmoji: '⚪' // Big circle face
  },
  [Difficulty.MEDIUM]: {
    name: 'Car',
    parts: [
      { id: 'w1', emoji: '⚫', x: 25, y: 80, label: 'Wheel' },
      { id: 'w2', emoji: '⚫', x: 75, y: 80, label: 'Wheel' },
      { id: 'body', emoji: '🚙', x: 50, y: 50, label: 'Body' },
      { id: 'light', emoji: '💡', x: 90, y: 55, label: 'Light' },
      { id: 'driver', emoji: '🐻', x: 50, y: 35, label: 'Driver' },
    ],
    baseEmoji: '🛣️' // Road background
  },
  [Difficulty.HARD]: {
    name: 'Castle',
    parts: [
      { id: 'base', emoji: '🧱', x: 50, y: 70, label: 'Wall' },
      { id: 'door', emoji: '🚪', x: 50, y: 75, label: 'Door' },
      { id: 'tower1', emoji: '🏰', x: 20, y: 50, label: 'Tower' },
      { id: 'tower2', emoji: '🏰', x: 80, y: 50, label: 'Tower' },
      { id: 'flag1', emoji: '🚩', x: 20, y: 20, label: 'Flag' },
      { id: 'flag2', emoji: '🚩', x: 80, y: 20, label: 'Flag' },
      { id: 'king', emoji: '👑', x: 50, y: 10, label: 'Crown' },
    ],
    baseEmoji: '⛰️' // Mountain
  }
};

export const ColoringGame: React.FC<Props> = ({ character, difficulty, onBack, onFinish }) => {
  // NOTE: This component is now the "Build It" Game
  
  const [placedParts, setPlacedParts] = useState<string[]>([]);
  const level = LEVEL_DATA[difficulty];
  
  useEffect(() => {
    speakText(`Let's build a ${level.name}! Click the parts to put them in the picture.`);
  }, [difficulty, level.name]);

  const handlePartClick = (partId: string) => {
    if (placedParts.includes(partId)) return;
    
    playTone(600, 'sine', 0.1);
    setPlacedParts([...placedParts, partId]);
    
    if (placedParts.length + 1 === level.parts.length) {
      setTimeout(() => {
        speakText(`Wow! You built a ${level.name}!`);
        setTimeout(() => onFinish(`building a ${level.name}`), 1000);
      }, 500);
    }
  };

  return (
    <Layout title="Build It!" onHome={onBack} bgColor="bg-blue-50">
      <div className="flex flex-col items-center justify-between h-full w-full max-w-2xl py-2">
        
        {/* Build Area */}
        <div className="relative w-full aspect-square max-h-[50vh] bg-white rounded-3xl border-4 border-blue-300 shadow-xl overflow-hidden flex items-center justify-center">
            {/* Background Base */}
             <div className="text-[150px] md:text-[200px] opacity-20 select-none grayscale">
               {level.baseEmoji}
             </div>

            {/* Target Outlines & Placed Items */}
            {level.parts.map(part => (
              <div 
                key={part.id}
                className="absolute transform -translate-x-1/2 -translate-y-1/2 flex items-center justify-center transition-all duration-500"
                style={{ 
                  left: `${part.x}%`, 
                  top: `${part.y}%`,
                  opacity: placedParts.includes(part.id) ? 1 : 0.3,
                  scale: placedParts.includes(part.id) ? '1.5' : '1' 
                }}
              >
                {placedParts.includes(part.id) ? (
                  <span className="text-4xl md:text-6xl animate-bounce drop-shadow-lg">{part.emoji}</span>
                ) : (
                  <div className="w-12 h-12 md:w-16 md:h-16 border-4 border-dashed border-gray-300 rounded-full flex items-center justify-center bg-gray-50">
                     <span className="opacity-30 grayscale text-2xl">{part.emoji}</span>
                  </div>
                )}
              </div>
            ))}
        </div>

        {/* Inventory / Parts */}
        <div className="w-full bg-blue-100 p-4 rounded-3xl shadow-inner mt-4 flex-1">
          <p className="text-center text-blue-800 font-bold mb-2">Tap items to add them!</p>
          <div className="flex flex-wrap justify-center gap-4">
            {level.parts.map(part => (
               !placedParts.includes(part.id) && (
                <button
                  key={part.id}
                  onClick={() => handlePartClick(part.id)}
                  className="bg-white p-3 rounded-xl shadow-md text-5xl hover:scale-110 transition-transform active:scale-90"
                >
                  {part.emoji}
                </button>
               )
            ))}
            {placedParts.length === level.parts.length && (
               <div className="text-green-600 font-bold text-4xl animate-pulse mt-4">
                 Good Job!
               </div>
            )}
          </div>
        </div>

      </div>
    </Layout>
  );
};