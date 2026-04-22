import React from 'react';
import { motion } from 'motion/react';
import { Lock, CheckCircle2 } from 'lucide-react';
import { Level } from '../types';

interface LevelSelectorProps {
  levels: Level[];
  currentLevelId: number;
  unlockedLevelId: number;
  onSelectLevel: (id: number) => void;
  completedLevels: number[];
}

export const LevelSelector: React.FC<LevelSelectorProps> = ({
  levels,
  currentLevelId,
  unlockedLevelId,
  onSelectLevel,
  completedLevels
}) => {
  const getLevelColor = (id: number) => {
    switch (id) {
      case 1: return 'green';
      case 2: return 'blue';
      case 3: return 'indigo';
      case 4: return 'orange';
      case 5: return 'slate';
      default: return 'indigo';
    }
  };

  return (
    <nav className="space-y-3 px-2" id="level-selector-nav">
      {levels.map((level) => {
        const isLocked = level.id > unlockedLevelId;
        const isCompleted = completedLevels.includes(level.id);
        const isActive = level.id === currentLevelId;
        const color = getLevelColor(level.id);

        const colorClasses = {
          green: isActive ? 'bg-green-50 text-green-700 border-green-200' : 'bg-transparent text-slate-600 hover:bg-green-50',
          blue: isActive ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-transparent text-slate-600 hover:bg-blue-50',
          indigo: isActive ? 'bg-indigo-50 text-indigo-700 border-indigo-200' : 'bg-transparent text-slate-600 hover:bg-indigo-50',
          orange: isActive ? 'bg-orange-50 text-orange-700 border-orange-200' : 'bg-transparent text-slate-600 hover:bg-orange-50',
          slate: isActive ? 'bg-slate-900 text-white border-slate-800' : 'bg-transparent text-slate-600 hover:bg-slate-100',
        }[color] || '';

        const badgeClasses = {
          green: 'bg-green-500 text-white',
          blue: 'bg-blue-500 text-white',
          indigo: 'bg-indigo-500 text-white',
          orange: 'bg-orange-500 text-white',
          slate: isActive ? 'bg-indigo-400 text-slate-900' : 'bg-slate-200 text-slate-500',
        }[color] || '';

        return (
          <button
            key={level.id}
            onClick={() => !isLocked && onSelectLevel(level.id)}
            disabled={isLocked}
            className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl border transition-all duration-200 mb-2 relative group ${
              isLocked 
                ? 'opacity-40 grayscale cursor-not-allowed border-transparent' 
                : `${colorClasses} ${!isActive ? 'border-transparent' : 'shadow-sm'}`
            }`}
            id={`side-level-${level.id}`}
          >
            <div className={`w-8 h-8 rounded-full text-[10px] flex items-center justify-center font-bold shrink-0 shadow-sm ${badgeClasses}`}>
              {isLocked ? <Lock size={12} /> : `L${level.id}`}
            </div>
            
            <div className="flex flex-col items-start overflow-hidden">
              <span className={`text-sm font-bold truncate ${isActive && color !== 'slate' ? color === 'green' ? 'text-green-800' : color === 'blue' ? 'text-blue-800' : color === 'indigo' ? 'text-indigo-800' : color === 'orange' ? 'text-orange-800' : '' : ''}`}>
                {level.title.split(': ')[1] || level.title}
              </span>
              {isCompleted && !isActive && (
                <div className="flex items-center text-[10px] text-green-500 font-bold uppercase tracking-widest mt-0.5">
                  <CheckCircle2 size={10} className="mr-1" /> Виконано
                </div>
              )}
            </div>

            {isActive && (
              <motion.div 
                layoutId="active-nav-indicator"
                className={`absolute right-2 w-1.5 h-1.5 rounded-full ${color === 'slate' ? 'bg-indigo-400' : 'bg-indigo-500'}`}
              />
            )}
          </button>
        );
      })}
    </nav>
  );
};
