import React, { useState, useEffect, useRef } from 'react';
import { Character, Difficulty } from '../../types';
import { Layout } from '../Layout';
import { speakText, playTone } from '../../services/geminiService';

interface Props {
  character: Character;
  difficulty: Difficulty;
  onBack: () => void;
  onFinish: (activity: string) => void;
}

const COLORS = [
  { id: 0, color: 'bg-red-500', active: 'bg-red-300', sound: 261.63 }, // C4
  { id: 1, color: 'bg-blue-500', active: 'bg-blue-300', sound: 329.63 }, // E4
  { id: 2, color: 'bg-green-500', active: 'bg-green-300', sound: 392.00 }, // G4
  { id: 3, color: 'bg-yellow-500', active: 'bg-yellow-200', sound: 523.25 }, // C5
];

export const LogicGame: React.FC<Props> = ({ character, difficulty, onBack, onFinish }) => {
  // NOTE: This component is now the "Dance Party" Game (Simon Says)
  
  const [sequence, setSequence] = useState<number[]>([]);
  const [playerInput, setPlayerInput] = useState<number[]>([]);
  const [isPlayingSequence, setIsPlayingSequence] = useState(false);
  const [activeBtn, setActiveBtn] = useState<number | null>(null);
  const [round, setRound] = useState(1);
  const [status, setStatus] = useState("Watch the dance!");

  const roundTarget = difficulty === Difficulty.EASY ? 3 : difficulty === Difficulty.MEDIUM ? 5 : 8;
  const speed = difficulty === Difficulty.HARD ? 400 : difficulty === Difficulty.MEDIUM ? 600 : 800;

  useEffect(() => {
    speakText(`Watch ${character.name} dance, then you do it!`);
    startRound();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startRound = () => {
    setIsPlayingSequence(true);
    setPlayerInput([]);
    setStatus("Watch...");
    
    // Add new step
    const nextStep = Math.floor(Math.random() * 4);
    const newSequence = [...sequence, nextStep];
    setSequence(newSequence);

    // Play sequence
    let i = 0;
    const interval = setInterval(() => {
      if (i >= newSequence.length) {
        clearInterval(interval);
        setIsPlayingSequence(false);
        setActiveBtn(null);
        setStatus("Your turn!");
        return;
      }
      activateButton(newSequence[i]);
      i++;
    }, speed);
  };

  const activateButton = (id: number) => {
    setActiveBtn(id);
    playTone(COLORS[id].sound, 'sine', speed / 2000);
    setTimeout(() => setActiveBtn(null), speed / 2);
  };

  const handleInput = (id: number) => {
    if (isPlayingSequence) return;
    
    activateButton(id);
    const newInput = [...playerInput, id];
    setPlayerInput(newInput);

    // Check correctness
    const currentIndex = newInput.length - 1;
    if (newInput[currentIndex] !== sequence[currentIndex]) {
      playTone(150, 'sawtooth', 0.5);
      setStatus("Oh no! Try again.");
      speakText("Oops! Let's try again from the start.");
      setSequence([]);
      setRound(1);
      setTimeout(() => {
          setSequence([]); // Clear to force restart logic if needed, but here we just reset
          setTimeout(startRound, 1000); 
      }, 1000);
      return;
    }

    // Check if round complete
    if (newInput.length === sequence.length) {
      if (newInput.length >= roundTarget) {
        speakText(`You are a great dancer!`);
        setTimeout(() => onFinish('dancing to the beat'), 1000);
      } else {
        setStatus("Good job!");
        setRound(r => r + 1);
        setTimeout(startRound, 1000);
      }
    }
  };

  return (
    <Layout title="Dance Party" onHome={onBack} bgColor="bg-purple-50">
       <div className="flex flex-col items-center justify-center h-full w-full max-w-lg">
          
          <div className="text-3xl font-bold text-purple-600 mb-4 animate-pulse">
            {status}
          </div>

          <div className="relative w-full aspect-square max-w-[350px]">
             {/* Character Center */}
             <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-10 text-6xl md:text-8xl bg-white p-4 rounded-full shadow-xl border-4 border-gray-100">
                {character.emoji}
             </div>

             {/* Buttons arranged in circle quadrant */}
             <div className="grid grid-cols-2 grid-rows-2 gap-4 w-full h-full">
                {COLORS.map((btn) => (
                  <button
                    key={btn.id}
                    onClick={() => handleInput(btn.id)}
                    className={`
                      ${activeBtn === btn.id ? btn.active : btn.color} 
                      ${activeBtn === btn.id ? 'scale-95 ring-4 ring-white' : ''}
                      rounded-3xl shadow-lg transition-all duration-100 hover:opacity-90 active:scale-95
                    `}
                    aria-label="Dance Button"
                  />
                ))}
             </div>
          </div>
          
          <div className="mt-8 flex gap-2">
            {Array.from({length: roundTarget}).map((_, i) => (
                <div key={i} className={`h-4 w-4 rounded-full ${i < round - 1 ? 'bg-purple-600' : 'bg-gray-300'}`} />
            ))}
          </div>

       </div>
    </Layout>
  );
};