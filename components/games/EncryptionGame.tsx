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

// Items to decode
const ITEMS = [
  { id: 'apple', emoji: '🍎' },
  { id: 'banana', emoji: '🍌' },
  { id: 'grape', emoji: '🍇' },
  { id: 'orange', emoji: '🍊' },
  { id: 'melon', emoji: '🍉' },
];

// Shapes acting as the "Code"
const SHAPES = ['⭐', '⬜', '🔺', '🔵', '🔶'];

export const EncryptionGame: React.FC<Props> = ({ character, difficulty, onBack, onFinish }) => {
  const [cipher, setCipher] = useState<{shape: string, item: string, itemId: string}[]>([]);
  const [codeSequence, setCodeSequence] = useState<string[]>([]); // Array of shapes
  const [playerAnswer, setPlayerAnswer] = useState<string[]>([]); // Array of itemIds
  const [isWrong, setIsWrong] = useState(false);

  useEffect(() => {
    startNewGame();
    speakText(`Help ${character.name} crack the secret code! Look at the shapes and pick the right fruit.`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [difficulty]);

  const startNewGame = () => {
    // 1. Determine Difficulty Settings
    let poolSize = 3;
    let codeLength = 3;

    if (difficulty === Difficulty.MEDIUM) {
      poolSize = 4;
      codeLength = 5;
    } else if (difficulty === Difficulty.HARD) {
      poolSize = 5;
      codeLength = 7;
    }

    // 2. Create Cipher (Map Shape -> Item)
    const currentItems = ITEMS.slice(0, poolSize);
    const currentShapes = SHAPES.slice(0, poolSize);
    
    // Shuffle items to randomize pairings
    const shuffledItems = [...currentItems].sort(() => Math.random() - 0.5);
    
    const newCipher = currentShapes.map((shape, index) => ({
      shape,
      item: shuffledItems[index].emoji,
      itemId: shuffledItems[index].id
    }));
    setCipher(newCipher);

    // 3. Generate Code Sequence
    const newCode = [];
    for (let i = 0; i < codeLength; i++) {
      const randomPair = newCipher[Math.floor(Math.random() * newCipher.length)];
      newCode.push(randomPair.shape);
    }
    setCodeSequence(newCode);
    setPlayerAnswer(new Array(codeLength).fill(null));
  };

  const handleItemClick = (itemId: string) => {
    // Find first empty slot
    const firstEmptyIndex = playerAnswer.findIndex(val => val === null);
    
    if (firstEmptyIndex !== -1) {
      const targetShape = codeSequence[firstEmptyIndex];
      const correctPair = cipher.find(c => c.shape === targetShape);

      if (correctPair && correctPair.itemId === itemId) {
        // Correct
        playTone(600 + (firstEmptyIndex * 50), 'sine', 0.1);
        const newAnswer = [...playerAnswer];
        newAnswer[firstEmptyIndex] = itemId;
        setPlayerAnswer(newAnswer);

        // Check Win
        if (firstEmptyIndex === codeSequence.length - 1) {
          setTimeout(() => {
            speakText("You cracked the code! Amazing!");
            onFinish('solving the puzzle');
          }, 500);
        }
      } else {
        // Wrong
        playTone(150, 'sawtooth', 0.3);
        setIsWrong(true);
        setTimeout(() => setIsWrong(false), 500);
      }
    }
  };

  return (
    <Layout title="Secret Code" onHome={onBack} bgColor="bg-purple-50">
      <div className="flex flex-col items-center justify-between h-full w-full max-w-4xl py-2">
        
        {/* TOP: Cipher Key */}
        <div className="bg-white rounded-2xl p-4 shadow-md w-full">
          <h3 className="text-center text-gray-500 font-bold mb-2 uppercase tracking-widest text-sm">Decoder Key</h3>
          <div className="flex justify-around items-center">
            {cipher.map((pair, idx) => (
              <div key={idx} className="flex flex-col items-center gap-1">
                <div className="text-3xl md:text-5xl text-purple-600">{pair.shape}</div>
                <div className="h-6 w-0.5 bg-gray-300"></div>
                <div className="text-3xl md:text-5xl">{pair.item}</div>
              </div>
            ))}
          </div>
        </div>

        {/* MIDDLE: The Puzzle (Code) */}
        <div className="flex-1 flex items-center justify-center w-full my-4">
          <div className="flex flex-wrap justify-center gap-2 md:gap-4 bg-purple-100 p-6 rounded-3xl shadow-inner w-full">
            {codeSequence.map((shape, idx) => {
              const filledItemId = playerAnswer[idx];
              const filledItem = filledItemId ? cipher.find(c => c.itemId === filledItemId)?.item : null;
              const isNext = idx === playerAnswer.findIndex(val => val === null);

              return (
                <div key={idx} className="flex flex-col items-center gap-2">
                   {/* Question Shape */}
                   <span className="text-4xl text-purple-800 opacity-70">{shape}</span>
                   
                   {/* Answer Slot */}
                   <div className={`
                      w-16 h-16 md:w-20 md:h-20 bg-white rounded-xl border-4 flex items-center justify-center transition-all
                      ${isNext ? 'border-yellow-400 scale-110 shadow-lg' : 'border-purple-200'}
                      ${filledItem ? 'border-green-400' : ''}
                      ${isNext && isWrong ? 'bg-red-100 border-red-400 animate-pulse' : ''}
                   `}>
                      {filledItem && <span className="text-4xl md:text-5xl animate-bounce">{filledItem}</span>}
                   </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* BOTTOM: Input Buttons */}
        <div className="w-full">
           <p className="text-center text-purple-800 font-bold mb-2 animate-pulse">Tap the matching fruit!</p>
           <div className="flex flex-wrap justify-center gap-4 pb-4">
              {cipher.map((pair) => (
                <button
                  key={pair.itemId}
                  onClick={() => handleItemClick(pair.itemId)}
                  className="bg-white p-4 rounded-2xl shadow-lg border-b-4 border-purple-200 active:border-b-0 active:translate-y-1 transition-all hover:scale-105"
                >
                  <span className="text-5xl md:text-6xl">{pair.item}</span>
                </button>
              ))}
           </div>
        </div>

      </div>
    </Layout>
  );
};