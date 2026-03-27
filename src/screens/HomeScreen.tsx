import { motion } from 'framer-motion';
import { useGame } from '../context/GameContext';
import { DIFFICULTY_LABELS } from '../types';
import type { Difficulty } from '../types';
import { getVerseSetCount } from '../data/verses';

export function HomeScreen() {
  const { state, dispatch } = useGame();

  const totalSets = getVerseSetCount(state.difficulty);
  const currentSet = (state.currentVerseSetIndex % totalSets) + 1;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="min-h-dvh flex flex-col items-center justify-center p-6"
    >
      {/* Title */}
      <div className="mb-12 text-center">
        <h1 className="text-5xl font-bold text-primary mb-2">Kria Quest</h1>
        <p className="text-xl text-gray-500 hebrew-text" dir="rtl">!קריאה בקצב</p>
        <p className="text-sm text-gray-400 mt-1">Hebrew Reading Fluency Practice</p>
      </div>

      {/* Difficulty Selection */}
      <div className="mb-10 w-full max-w-md">
        <h2 className="text-lg font-semibold text-gray-700 mb-3 text-center">Difficulty</h2>
        <div className="flex gap-3 justify-center">
          {(Object.keys(DIFFICULTY_LABELS) as Difficulty[]).map((diff) => {
            const label = DIFFICULTY_LABELS[diff];
            const isSelected = state.difficulty === diff;
            return (
              <motion.button
                key={diff}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => dispatch({ type: 'SET_DIFFICULTY', payload: diff })}
                className={`px-6 py-4 rounded-2xl text-white font-bold text-lg shadow-lg transition-all
                  ${label.color}
                  ${isSelected ? 'ring-4 ring-offset-2 ring-primary scale-105' : 'opacity-70'}
                `}
              >
                <div className="hebrew-text text-2xl" dir="rtl">{label.hebrew}</div>
                <div className="text-sm font-normal opacity-90">{label.english}</div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Level indicator */}
      <div className="mb-6 text-sm text-gray-400">
        Level {currentSet} of {totalSets}
      </div>

      {/* Start Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => dispatch({ type: 'START_READING' })}
        className="bg-primary hover:bg-primary-dark text-white text-2xl font-bold
          px-12 py-5 rounded-full shadow-xl transition-colors"
      >
        <span className="hebrew-text" dir="rtl">!בואו נתחיל</span>
        <div className="text-sm font-normal opacity-80 mt-1">Let's Start!</div>
      </motion.button>
    </motion.div>
  );
}
