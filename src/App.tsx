import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Award, Info, RefreshCcw, LayoutDashboard } from 'lucide-react';
import { levels } from './data/tasks';
import { LevelSelector } from './components/LevelSelector';
import { TaskView } from './components/TaskView';

export default function App() {
  const [currentLevelId, setCurrentLevelId] = useState<number | null>(null);
  const [currentTaskIndex, setCurrentTaskIndex] = useState(0);
  const [unlockedLevelId, setUnlockedLevelId] = useState(1);
  const [completedLevels, setCompletedLevels] = useState<number[]>([]);
  const [gameState, setGameState] = useState<'intro' | 'active' | 'summary'>('intro');

  const currentLevel = levels.find(l => l.id === currentLevelId);
  const currentTask = currentLevel?.tasks[currentTaskIndex];

  // Calculate total progress
  const totalTasks = levels.reduce((acc, l) => acc + l.tasks.length, 0);
  const completedTasksCount = completedLevels.reduce((acc, levelId) => {
    const level = levels.find(l => l.id === levelId);
    return acc + (level?.tasks.length || 0);
  }, 0) + (gameState === 'active' && currentLevelId ? currentTaskIndex : 0);
  
  const progressPercentage = Math.round((completedTasksCount / totalTasks) * 100);

  const handleStart = () => {
    setCurrentLevelId(1);
    setGameState('active');
  };

  const handleLevelSelect = (id: number) => {
    setCurrentLevelId(id);
    setCurrentTaskIndex(0);
    setGameState('active');
  };

  const handleTaskComplete = () => {
    if (currentLevel && currentTaskIndex < currentLevel.tasks.length - 1) {
      setCurrentTaskIndex(prev => prev + 1);
    } else {
      // Level completed
      if (currentLevelId && !completedLevels.includes(currentLevelId)) {
        setCompletedLevels(prev => [...prev, currentLevelId]);
        if (currentLevelId === unlockedLevelId && unlockedLevelId < 5) {
          setUnlockedLevelId(prev => prev + 1);
        }
      }
      setGameState('summary');
    }
  };

  const resetGame = () => {
    setCurrentLevelId(null);
    setCurrentTaskIndex(0);
    setUnlockedLevelId(1);
    setCompletedLevels([]);
    setGameState('intro');
  };

  return (
    <div className="w-full h-screen bg-[#f0f4f8] font-sans flex flex-col overflow-hidden text-slate-800">
      <header className="bg-white border-b border-slate-200 px-8 py-4 flex justify-between items-center shrink-0 shadow-sm z-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200 cursor-pointer" onClick={() => setGameState('intro')}>
             <LayoutDashboard size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">MammalQuest v1.0</h1>
            <p className="text-xs text-slate-500 font-medium uppercase tracking-widest">Інтерактивний тренажер з біології</p>
          </div>
        </div>

        <div className="flex gap-6 items-center">
          <div className="flex flex-col items-end">
            <span className="text-[10px] uppercase font-bold text-slate-400">Поточний прогрес</span>
            <div className="w-32 h-2 bg-slate-100 rounded-full mt-1 overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${progressPercentage}%` }}
                className="h-full bg-indigo-500" 
              />
            </div>
          </div>
          <div className="bg-slate-100 px-4 py-2 rounded-lg border border-slate-200 flex items-center gap-2">
            <span className="text-sm font-semibold">{completedTasksCount}/{totalTasks} Завдань</span>
          </div>
          {gameState !== 'intro' && (
            <button onClick={resetGame} className="p-2 text-slate-400 hover:text-slate-600 transition-colors">
              <RefreshCcw size={18} />
            </button>
          )}
        </div>
      </header>

      <main className="flex flex-1 overflow-hidden">
        <AnimatePresence mode="wait">
          {gameState === 'intro' ? (
            <motion.div 
              key="intro"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex flex-col items-center justify-center p-8 bg-white/50 backdrop-blur-sm"
            >
              <div className="max-w-2xl text-center space-y-8">
                <div className="w-20 h-20 bg-indigo-100 rounded-3xl flex items-center justify-center mx-auto text-indigo-600">
                  <Info size={40} />
                </div>
                <h2 className="text-4xl font-bold text-slate-900">Вітаємо в MammalQuest</h2>
                <p className="text-lg text-slate-600 leading-relaxed">
                   Чи готові ви перевірити свої знання про ссавців? Пройдіть через 5 рівнів складності: від базової класифікації до складного екологічного аналізу. Кожен рівень наближає вас до звання експерта.
                </p>
                <button
                  onClick={handleStart}
                  className="px-10 py-4 bg-indigo-600 text-white rounded-2xl font-bold text-lg shadow-xl shadow-indigo-200 hover:bg-indigo-700 transition-all active:scale-95"
                >
                  Розпочати навчання
                </button>
              </div>
            </motion.div>
          ) : (
            <>
              <aside className="w-64 bg-white border-r border-slate-200 flex flex-col p-4 shrink-0 shadow-inner">
                <h2 className="text-xs font-bold text-slate-400 uppercase mb-4 px-2 tracking-widest">Рівні складності</h2>
                <LevelSelector 
                  levels={levels}
                  currentLevelId={currentLevelId || 0}
                  unlockedLevelId={unlockedLevelId}
                  onSelectLevel={handleLevelSelect}
                  completedLevels={completedLevels}
                />
                
                <div className="mt-auto p-4 bg-slate-50 rounded-2xl border border-slate-200">
                  <p className="text-xs text-slate-500 italic">"Ми не успадкували Землю у наших предків, ми беремо її в борг у наших дітей."</p>
                </div>
              </aside>

              <section className="flex-1 p-8 overflow-y-auto bg-[#f0f4f8]">
                <AnimatePresence mode="wait">
                  {gameState === 'active' && currentLevel && currentTask ? (
                    <motion.div
                      key={currentTask.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                    >
                      <TaskView 
                        task={currentTask} 
                        onComplete={handleTaskComplete}
                        levelTitle={currentLevel.title.split(': ')[0]}
                        taskIndex={currentTaskIndex}
                      />
                    </motion.div>
                  ) : gameState === 'summary' && currentLevel ? (
                    <motion.div
                      key="summary"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="max-w-2xl mx-auto bg-white rounded-3xl p-10 border border-slate-200 shadow-xl text-center"
                    >
                      <div className="w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-6 text-indigo-600">
                        <Award size={40} />
                      </div>
                      <h2 className="text-3xl font-bold text-slate-900 mb-2">Рівень завершено!</h2>
                      <p className="text-indigo-600 font-semibold mb-8">Ви успішно опанували матеріал: {currentLevel.title}</p>
                      
                      <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 mb-8 text-left">
                        <p className="text-slate-600 italic leading-relaxed">
                          {currentLevel.description}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <button
                          onClick={() => setGameState('active')} // Redraw current level if needed, or selector
                          className="px-6 py-3 border-2 border-slate-100 rounded-xl font-bold text-slate-500 hover:bg-slate-50 transition-all"
                        >
                          Переглянути ще раз
                        </button>
                        {unlockedLevelId > currentLevel.id && (
                          <button
                            onClick={() => handleLevelSelect(currentLevel.id + 1)}
                            className="px-8 py-3 bg-indigo-600 text-white rounded-xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all"
                          >
                            Наступний рівень
                          </button>
                        )}
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </section>
            </>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
