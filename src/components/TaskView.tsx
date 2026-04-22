import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, X, ArrowRight, Lightbulb, Info } from 'lucide-react';
import { Task } from '../types';

interface TaskViewProps {
  task: Task;
  onComplete: (isCorrect: boolean) => void;
  nextTaskLabel?: string;
  levelTitle?: string;
  taskIndex?: number;
}

export const TaskView: React.FC<TaskViewProps> = ({ 
  task, 
  onComplete, 
  nextTaskLabel = "Перевірити відповідь",
  levelTitle,
  taskIndex
}) => {
  const [userAnswer, setUserAnswer] = useState<string>('');
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [matchingPairs, setMatchingPairs] = useState<{ [key: string]: string }>({});
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [activeMatchingLeft, setActiveMatchingLeft] = useState<string | null>(null);

  useEffect(() => {
    setUserAnswer('');
    setSelectedOption(null);
    setMatchingPairs({});
    setSubmitted(false);
    setIsCorrect(null);
    setShowExplanation(false);
    setActiveMatchingLeft(null);
  }, [task.id]);

  const handleSubmit = () => {
    if (submitted) return;

    let correct = false;
    if (task.type === 'multiple-choice' || task.type === 'case') {
      correct = selectedOption === task.correctAnswer;
    } else if (task.type === 'matching') {
      const totalPairs = task.pairs?.length || 0;
      const matchedCount = Object.keys(matchingPairs).length;
      correct = matchedCount === totalPairs;
    } else {
      correct = true; 
    }

    setIsCorrect(correct);
    setSubmitted(true);
    setShowExplanation(true);
  };

  const handleNext = () => {
    onComplete(isCorrect || false);
  };

  const handlePairClick = (leftId: string, rightValue: string) => {
    if (submitted) return;
    setMatchingPairs(prev => ({ ...prev, [leftId]: rightValue }));
  };

  return (
    <div className="flex flex-col gap-6" id={`task-container-${task.id}`}>
      <div className="flex justify-between items-end">
        <div className="space-y-1">
          <span className="px-2 py-0.5 bg-indigo-100 text-indigo-700 text-[10px] font-bold rounded uppercase tracking-wider">
            {levelTitle} • Завдання {taskIndex !== undefined ? taskIndex + 1 : ''}
          </span>
          <h2 className="text-2xl font-bold text-slate-900">{task.type === 'case' ? 'Кейс: ' : ''}{task.question.split(':')[1] || task.question}</h2>
        </div>
        <div className="flex gap-2">
          <div className="px-3 py-1 bg-white border border-slate-200 rounded-md text-xs font-medium text-slate-600">
            Тип: {task.type.charAt(0).toUpperCase() + task.type.slice(1).replace('-', ' ')}
          </div>
          <div className="px-3 py-1 bg-indigo-50 border border-indigo-100 rounded-md text-xs font-medium text-indigo-600">
            Складність: Висока
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm flex-1 flex flex-col gap-6">
        <div className="bg-slate-50 p-6 rounded-2xl border-l-4 border-indigo-500">
          <p className="text-slate-700 leading-relaxed font-medium">
            {task.question}
          </p>
          {task.data && (
            <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
              <div className="flex items-center gap-2 text-slate-500 font-mono">
                <div className="w-2 h-2 rounded-full bg-indigo-400"></div> Дані аналізу
              </div>
            </div>
          )}
        </div>

        <div className="flex-1 space-y-4">
          {/* Options / Interactive Area */}
          {(task.type === 'multiple-choice' || task.type === 'case') && task.options && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {task.options.map((option, idx) => {
                const isSelected = selectedOption === option;
                const isCorrectOption = submitted && option === task.correctAnswer;
                const isWrongSelection = submitted && isSelected && option !== task.correctAnswer;

                return (
                  <button
                    key={idx}
                    onClick={() => !submitted && setSelectedOption(option)}
                    className={`p-4 text-left border-2 rounded-xl transition-all group relative ${
                      isSelected 
                        ? submitted 
                          ? isCorrectOption ? 'border-emerald-500 bg-emerald-50' : 'border-red-500 bg-red-50'
                          : 'border-indigo-500 bg-indigo-50' 
                        : isCorrectOption 
                          ? 'border-emerald-500 bg-emerald-50' 
                          : 'border-slate-100 hover:border-indigo-200 hover:bg-indigo-50/30'
                    }`}
                    disabled={submitted}
                  >
                    <span className="block text-[10px] text-slate-400 font-bold uppercase mb-1">Варіант {String.fromCharCode(65 + idx)} {isSelected && '(Вибрано)'}</span>
                    <span className={`text-sm font-semibold ${isSelected && !submitted ? 'text-indigo-900' : 'text-slate-800'}`}>{option}</span>
                    {submitted && (isCorrectOption || isWrongSelection) && (
                      <div className={`absolute top-2 right-2 ${isCorrectOption ? 'text-emerald-500' : 'text-red-500'}`}>
                        {isCorrectOption ? <Check size={16} strokeWidth={3} /> : <X size={16} strokeWidth={3} />}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {task.type === 'matching' && task.pairs && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-8 mb-4">
                <div className="space-y-3">
                   <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1">Групи</h4>
                  {task.pairs.map(pair => (
                    <button
                      key={pair.id}
                      onClick={() => !submitted && setActiveMatchingLeft(pair.id)}
                      className={`w-full p-4 rounded-xl text-sm text-left border-2 transition-all ${
                        activeMatchingLeft === pair.id ? 'border-indigo-500 bg-indigo-50' : 'border-slate-100 bg-white'
                      } ${matchingPairs[pair.id] ? 'opacity-40 grayscale pointer-events-none' : ''}`}
                    >
                      {pair.left}
                    </button>
                  ))}
                </div>
                <div className="space-y-3">
                   <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1">Представники</h4>
                  {task.pairs.map((pair, idx) => (
                    <button
                      key={`right-${idx}`}
                      onClick={() => activeMatchingLeft && handlePairClick(activeMatchingLeft, pair.right)}
                      className={`w-full p-4 rounded-xl text-sm text-left border-2 transition-all ${
                        activeMatchingLeft ? 'border-indigo-200 hover:bg-indigo-50/50' : 'border-slate-100 bg-slate-50 cursor-default'
                      }`}
                    >
                      {pair.right}
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
                {Object.entries(matchingPairs).map(([leftId, rightVal]) => {
                  const leftLabel = task.pairs?.find(p => p.id === leftId)?.left;
                  return (
                    <div key={leftId} className="flex items-center text-xs bg-indigo-50 p-3 rounded-xl border border-indigo-100 text-indigo-700 font-medium">
                      <span className="font-bold mr-2">{leftLabel}</span>
                      <ArrowRight size={12} className="mx-2" />
                      <span>{rightVal}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {(task.type === 'open-question' || task.type === 'logic' || task.type === 'what-if' || task.type === 'calculation' || task.type === 'cause-effect' || task.type === 'logical') && (
            <div className="space-y-4">
              <textarea
                value={userAnswer}
                onChange={(e) => setUserAnswer(e.target.value)}
                placeholder="Впишіть ваше обґрунтування або розрахунок тут..."
                className="w-full p-6 bg-slate-50 rounded-2xl border-2 border-slate-100 focus:border-indigo-300 outline-none min-h-[150px] transition-all text-slate-800 placeholder:text-slate-400"
                disabled={submitted}
              />
            </div>
          )}
        </div>

        <AnimatePresence>
          {showExplanation && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-6 bg-emerald-50 rounded-2xl border border-emerald-100"
            >
              <div className="flex items-start mb-3">
                <Lightbulb size={20} className="text-emerald-600 mr-2 mt-0.5" />
                <h4 className="font-bold text-emerald-800 italic">Рішення та аналіз:</h4>
              </div>
              <p className="text-sm text-emerald-900 font-bold mb-2">{task.correctAnswer}</p>
              <p className="text-sm text-emerald-700/80 leading-relaxed">{task.explanation}</p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex justify-between items-center pt-4 border-t border-slate-100 mt-auto">
          <div className="text-xs text-slate-400 flex items-center gap-2">
            <Info size={14} className="text-indigo-400" />
            <span>{task.hint || 'Використовуйте знання з біології та логіку для вирішення.'}</span>
          </div>
          <div className="flex gap-3">
            {!submitted ? (
              <>
                <button className="px-6 py-2 rounded-xl text-sm font-bold text-slate-500 hover:bg-slate-100 transition-colors">Пропустити</button>
                <button
                  onClick={handleSubmit}
                  className="px-8 py-2 rounded-xl text-sm font-bold bg-indigo-600 text-white shadow-lg shadow-indigo-200 hover:bg-indigo-700 active:scale-95 transition-all"
                >
                  Перевірити відповідь
                </button>
              </>
            ) : (
              <button
                onClick={handleNext}
                className="px-8 py-2 rounded-xl text-sm font-bold bg-slate-900 text-white shadow-lg hover:bg-black active:scale-95 transition-all flex items-center gap-2"
              >
                {nextTaskLabel} <ArrowRight size={16} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const ChevronRight = ({ size, className }: { size: number, className: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="m9 18 6-6-6-6"/>
  </svg>
);
