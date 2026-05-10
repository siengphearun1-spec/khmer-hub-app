import React, { useState, useRef } from 'react';
import { motion, useAnimation } from 'motion/react';
import { Target, RefreshCcw, Trophy, Sparkles } from 'lucide-react';

const prizes = [
  "រង្វាន់ពិសេស (Grand Prize)",
  "សំណាងល្អ (Good Luck)",
  "មិត្តភាព (Friendship)",
  "ចំណេះដឹង (Knowledge)",
  "ជោគជ័យ (Success)",
  "សុភមង្គល (Happiness)",
  "សុខភាព (Health)",
  "ស្នាមញញឹម (Smile)"
];

export const LuckySpin: React.FC<{ isDarkMode: boolean }> = ({ isDarkMode }) => {
  const [isSpinning, setIsSpinning] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const controls = useAnimation();
  const rotationRef = useRef(0);

  const spin = async () => {
    if (isSpinning) return;
    
    setIsSpinning(true);
    setResult(null);
    
    const extraDegrees = 1800 + Math.random() * 360; // At least 5 full spins
    const newRotation = rotationRef.current + extraDegrees;
    
    await controls.start({
      rotate: newRotation,
      transition: { duration: 4, ease: [0.15, 0, 0.15, 1] }
    });
    
    rotationRef.current = newRotation;
    setIsSpinning(false);
    
    // Calculate result index
    const finalDegree = newRotation % 360;
    const index = Math.floor((360 - finalDegree) / (360 / prizes.length)) % prizes.length;
    setResult(prizes[index]);
  };

  return (
    <div className="flex flex-col items-center justify-center space-y-12 py-10 animate-in fade-in zoom-in duration-500">
      <div className="text-center space-y-4">
        <div className="inline-flex p-4 bg-red-100 dark:bg-red-900/30 rounded-3xl text-red-600 mb-2">
          <Target className="w-10 h-10" />
        </div>
        <h2 className="text-4xl font-bold font-moul">Lucky Spin Khmer</h2>
        <p className="text-slate-500 dark:text-slate-400 font-sans">បង្វិលកង់សំណាង ដើម្បីទទួលបានពាក្យជូនពរល្អៗ!</p>
      </div>

      <div className="relative">
        {/* Pointer */}
        <div className="absolute -top-6 left-1/2 -translate-x-1/2 z-20">
          <div className="w-8 h-10 bg-red-600 clip-path-triangle shadow-lg" style={{ clipPath: 'polygon(50% 100%, 0 0, 100% 0)' }} />
        </div>

        {/* Wheel */}
        <motion.div 
          animate={controls}
          className="w-[300px] h-[300px] md:w-[450px] md:h-[450px] rounded-full border-[10px] border-slate-900 dark:border-slate-800 relative overflow-hidden shadow-2xl flex items-center justify-center bg-white"
        >
          {prizes.map((prize, i) => (
            <div 
              key={i}
              className="absolute w-full h-full"
              style={{ 
                transform: `rotate(${i * (360 / prizes.length)}deg)`,
                background: `linear-gradient(to right, transparent 50%, ${i % 2 === 0 ? '#4F46E5' : '#6366F1'} 50%)`,
                opacity: 0.9
              }}
            >
               <span 
                 className="absolute left-[70%] top-1/2 -translate-y-1/2 text-white font-bold text-[10px] md:text-sm whitespace-nowrap rotate-90"
                 style={{ transform: 'rotate(90deg) translate(-50%, -50%)' }}
               >
                 {prize}
               </span>
            </div>
          ))}
          <div className="absolute inset-0 rounded-full border-[1px] border-white/20 pointer-events-none" />
          <div className="w-12 h-12 md:w-20 md:h-20 bg-slate-900 rounded-full shadow-2xl z-10 flex items-center justify-center text-white border-4 border-white">
            <Sparkles className="w-6 h-6 md:w-10 md:h-10 text-yellow-400" />
          </div>
        </motion.div>
      </div>

      <button 
        onClick={spin}
        disabled={isSpinning}
        className="px-16 py-6 bg-red-600 text-white rounded-full font-bold text-2xl shadow-2xl shadow-red-500/30 hover:bg-red-700 active:scale-95 disabled:opacity-50 transition-all flex items-center gap-3"
      >
        {isSpinning ? <RefreshCcw className="w-8 h-8 animate-spin" /> : 'បង្វិលកង់ (SPIN)'}
      </button>

      {result && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.5, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          className={`p-10 rounded-[3rem] border-4 border-yellow-400 shadow-2xl text-center max-w-md w-full ${isDarkMode ? 'bg-slate-900' : 'bg-white'}`}
        >
          <Trophy className="w-16 h-16 text-yellow-500 mx-auto mb-6" />
          <h3 className="text-xl text-slate-400 uppercase tracking-widest font-bold mb-2">អ្នកទទួលបាន៖</h3>
          <div className="text-3xl font-bold font-moul text-indigo-600 dark:text-indigo-400">{result}</div>
        </motion.div>
      )}
    </div>
  );
};
