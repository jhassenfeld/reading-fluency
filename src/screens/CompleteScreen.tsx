import { motion } from 'framer-motion';
import { useGame } from '../context/GameContext';
import { getVerseSet, getVerseSetCount } from '../data/verses';

export function CompleteScreen() {
  const { state, dispatch } = useGame();
  const verseSet = getVerseSet(state.difficulty, state.currentVerseSetIndex);
  const totalSets = getVerseSetCount(state.difficulty);
  const hasMoreLevels = (state.currentVerseSetIndex + 1) < totalSets;

  const minutes = Math.floor(state.elapsedTime / 60);
  const seconds = state.elapsedTime % 60;
  const timeStr = minutes > 0
    ? `${minutes}m ${seconds}s`
    : `${seconds}s`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="min-h-dvh flex flex-col items-center justify-center p-6"
    >
      {/* Celebration */}
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', delay: 0.2 }}
        className="text-7xl mb-6"
      >
        🎉
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="text-4xl font-bold text-primary mb-2"
      >
        !כל הכבוד
      </motion.h1>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="text-xl text-gray-600 mb-2"
      >
        Great job!
      </motion.p>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="text-sm text-gray-400 mb-8 text-center"
      >
        <div>
          {verseSet.verses[0].bookEn} {verseSet.verses[0].chapter}:{verseSet.verses[0].verse}
          –{verseSet.verses[verseSet.verses.length - 1].verse}
        </div>
        <div className="mt-1">Completed in {timeStr}</div>
      </motion.div>

      {/* Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1 }}
        className="flex flex-col items-center gap-3"
      >
        {/* Try Again */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => dispatch({ type: 'START_READING' })}
          className="bg-white hover:bg-gray-50 text-primary border-2 border-primary
            font-semibold text-lg px-8 py-3 rounded-full shadow-md transition-colors"
        >
          Try Again
        </motion.button>

        {/* Next Level */}
        {hasMoreLevels && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => dispatch({ type: 'NEXT_LEVEL' })}
            className="bg-primary hover:bg-primary-dark text-white font-bold text-lg
              px-10 py-4 rounded-full shadow-lg transition-colors"
          >
            Next Level →
          </motion.button>
        )}

        {/* Home */}
        <button
          onClick={() => dispatch({ type: 'GO_HOME' })}
          className="text-gray-400 hover:text-gray-600 text-sm transition-colors mt-2"
        >
          Back to Menu
        </button>
      </motion.div>
    </motion.div>
  );
}
