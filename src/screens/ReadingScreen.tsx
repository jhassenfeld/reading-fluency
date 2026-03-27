import { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGame } from '../context/GameContext';
import { getVerseSet } from '../data/verses';
import { useHebrewSpeech } from '../hooks/useHebrewSpeech';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { normalizeForComparison } from '../utils/hebrewUtils';
import type { Word } from '../types';

type Phase = 'preview' | 'countdown' | 'reading' | 'finishing';

export function ReadingScreen() {
  const { state, dispatch } = useGame();
  const verseSet = getVerseSet(state.difficulty, state.currentVerseSetIndex);
  const { speak, stop: stopSpeech, isSpeaking, isSupported: speechSupported } = useHebrewSpeech();
  const {
    isListening,
    isSupported: micSupported,
    transcript,
    interimTranscript,
    start: startMic,
    stop: stopMic,
    reset: resetMic,
  } = useSpeechRecognition();

  const [phase, setPhase] = useState<Phase>('preview');
  const [countdown, setCountdown] = useState(3);
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const startTimeRef = useRef<number>(0);
  const lastMatchedIndexRef = useRef(-1);

  // Flatten all words across all verses
  const allWords = useMemo<{ word: Word; verseIdx: number; wordIdx: number }[]>(() => {
    const words: { word: Word; verseIdx: number; wordIdx: number }[] = [];
    verseSet.verses.forEach((verse, vi) => {
      verse.words.forEach((w, wi) => {
        words.push({ word: w, verseIdx: vi, wordIdx: wi });
      });
    });
    return words;
  }, [verseSet]);

  // Normalized expected words for matching
  const normalizedExpected = useMemo(() => {
    return allWords.map(w => normalizeForComparison(w.word.word));
  }, [allWords]);

  // Full text for listen-first
  const fullText = useMemo(() => {
    return verseSet.verses.map(v => v.fullText).join('. ');
  }, [verseSet]);

  // Check transcript against current expected word
  const checkMatch = useCallback(() => {
    if (phase !== 'reading') return;
    const idx = currentWordIndex;
    if (idx >= allWords.length) return;

    const expected = normalizedExpected[idx];
    if (!expected) {
      // Empty word (shouldn't happen), skip it
      setCurrentWordIndex(prev => prev + 1);
      return;
    }

    // Combine final + interim transcripts
    const fullTranscript = (transcript + ' ' + interimTranscript).trim();
    const normalizedTranscript = normalizeForComparison(fullTranscript);

    // Get only the part of the transcript after the last matched word
    // We split and take words after the ones already consumed
    const allTranscriptWords = normalizedTranscript.split(/\s+/).filter(Boolean);

    // Check the recent transcript words (anything after last match position)
    const searchStart = Math.max(0, lastMatchedIndexRef.current + 1);
    const recentWords = allTranscriptWords.slice(searchStart);

    // Also check the full joined recent text for substring matches
    const recentJoined = recentWords.join('');

    let matched = false;

    // Strategy 1: Exact word match in recent words
    if (recentWords.some(tw => tw === expected)) {
      matched = true;
    }

    // Strategy 2: Substring match (for compound words the recognizer might split differently)
    if (!matched && expected.length >= 2 && recentJoined.includes(expected)) {
      matched = true;
    }

    // Strategy 3: Fuzzy - check if any recent word is close
    if (!matched && recentWords.length > 0) {
      for (const tw of recentWords) {
        const dist = levenshteinDistance(tw, expected);
        const threshold = expected.length <= 3 ? 1 : Math.floor(expected.length * 0.3);
        if (dist <= threshold) {
          matched = true;
          break;
        }
      }
    }

    if (matched) {
      // Find the position of the match in the full transcript words
      lastMatchedIndexRef.current = allTranscriptWords.length - 1;
      const nextIndex = idx + 1;

      if (nextIndex >= allWords.length) {
        // Done!
        setCurrentWordIndex(nextIndex);
        setPhase('finishing');
        stopMic();
        const elapsed = Math.round((Date.now() - startTimeRef.current) / 1000);
        setTimeout(() => {
          dispatch({ type: 'FINISH_READING', payload: { elapsedTime: elapsed } });
        }, 1500);
      } else {
        setCurrentWordIndex(nextIndex);
      }
    }
  }, [phase, currentWordIndex, allWords.length, normalizedExpected, transcript, interimTranscript, stopMic, dispatch]);

  // Run match check whenever transcript updates
  useEffect(() => {
    checkMatch();
  }, [checkMatch]);

  const handleListenFirst = () => {
    if (isSpeaking) {
      stopSpeech();
    } else {
      speak(fullText);
    }
  };

  const handleStart = () => {
    stopSpeech();
    setPhase('countdown');
    setCountdown(3);

    // Start mic during countdown so it warms up
    if (micSupported) {
      startMic();
    }

    setTimeout(() => setCountdown(2), 1000);
    setTimeout(() => setCountdown(1), 2000);
    setTimeout(() => {
      setPhase('reading');
      setCurrentWordIndex(0);
      lastMatchedIndexRef.current = -1;
      startTimeRef.current = Date.now();
    }, 3000);
  };

  const handleBack = () => {
    stopSpeech();
    stopMic();
    dispatch({ type: 'GO_HOME' });
  };

  // Compute word status for each word
  const getWordStatus = (flatIdx: number): 'upcoming' | 'current' | 'done' => {
    if (flatIdx < currentWordIndex) return 'done';
    if (flatIdx === currentWordIndex) return 'current';
    return 'upcoming';
  };

  // Build a flat index for each word position
  let flatIdx = 0;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-dvh flex flex-col p-6 max-w-3xl mx-auto"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={handleBack}
          className="text-gray-400 hover:text-gray-600 transition-colors"
        >
          ← Back
        </button>
        <div className="text-sm text-gray-400">
          {verseSet.verses[0].bookEn} {verseSet.verses[0].chapter}:{verseSet.verses[0].verse}
          –{verseSet.verses[verseSet.verses.length - 1].verse}
        </div>
        <div className="flex items-center gap-2">
          {isListening && (
            <span className="inline-block w-3 h-3 bg-red-500 rounded-full animate-pulse" title="Recording" />
          )}
        </div>
      </div>

      {/* Verses */}
      <div className="flex-1 flex flex-col justify-center relative">
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
          {verseSet.verses.map((verse, vIdx) => {
            const verseStartIdx = flatIdx;
            const verseElement = (
              <div key={vIdx} className="mb-6 last:mb-0">
                <div className="text-sm text-gray-400 mb-1 text-left font-sans">
                  {verse.bookEn} {verse.chapter}:{verse.verse}
                </div>
                <div dir="rtl" className="hebrew-text text-3xl leading-[2.8] text-gray-800">
                  {verse.words.map((word, wIdx) => {
                    const wordFlatIdx = verseStartIdx + wIdx;
                    const status = phase === 'reading' || phase === 'finishing'
                      ? getWordStatus(wordFlatIdx)
                      : 'upcoming';

                    return (
                      <span
                        key={wIdx}
                        className="inline-block ml-3 relative"
                      >
                        {/* Bouncing ball */}
                        <AnimatePresence>
                          {status === 'current' && phase === 'reading' && (
                            <motion.div
                              initial={{ opacity: 0, y: -10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, scale: 0 }}
                              className="absolute -top-7 left-1/2 -translate-x-1/2 z-10"
                            >
                              <div className="bouncing-ball w-5 h-5 bg-primary rounded-full shadow-lg" />
                            </motion.div>
                          )}
                        </AnimatePresence>

                        <span
                          className={`transition-colors duration-300 ${
                            status === 'current'
                              ? 'text-primary font-bold'
                              : status === 'done'
                                ? 'text-emerald-500'
                                : 'text-gray-800'
                          }`}
                        >
                          {word.syllables.join('')}
                        </span>
                      </span>
                    );
                  })}
                </div>
              </div>
            );
            flatIdx += verse.words.length;
            return verseElement;
          })}
        </div>

        {/* Countdown overlay */}
        <AnimatePresence>
          {phase === 'countdown' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex items-center justify-center z-10"
            >
              <motion.div
                key={countdown}
                initial={{ scale: 2, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.5, opacity: 0 }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
                className="text-8xl font-bold text-primary"
              >
                {countdown}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Preview controls */}
        {phase === 'preview' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <p className="text-gray-500 mb-6">
              Read each word out loud. The ball moves to the next word when you get it right!
            </p>

            {!micSupported && (
              <p className="text-amber-600 text-sm mb-4">
                Voice recognition is not supported in this browser. Try Chrome or Edge.
              </p>
            )}

            <div className="flex flex-col items-center gap-4">
              {speechSupported && (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleListenFirst}
                  className={`px-8 py-3 rounded-full font-semibold text-lg transition-colors shadow-md
                    ${isSpeaking
                      ? 'bg-amber-500 hover:bg-amber-600 text-white'
                      : 'bg-white hover:bg-gray-50 text-primary border-2 border-primary'}
                  `}
                >
                  {isSpeaking ? '\u23F9 Stop Listening' : '\uD83D\uDD0A Listen First'}
                </motion.button>
              )}

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleStart}
                disabled={!micSupported}
                className="bg-primary hover:bg-primary-dark text-white text-xl font-bold
                  px-10 py-4 rounded-full shadow-lg transition-colors disabled:opacity-50"
              >
                Start Reading
              </motion.button>
            </div>
          </motion.div>
        )}

        {/* Progress bar */}
        {(phase === 'reading' || phase === 'finishing') && (
          <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden mt-4">
            <motion.div
              className="bg-primary h-full rounded-full"
              initial={{ width: '0%' }}
              animate={{ width: `${(currentWordIndex / allWords.length) * 100}%` }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            />
          </div>
        )}

        {/* Word counter */}
        {phase === 'reading' && (
          <div className="text-center mt-3 text-sm text-gray-400">
            {currentWordIndex} / {allWords.length} words
          </div>
        )}

        {/* Finishing state */}
        {phase === 'finishing' && (
          <div className="text-center mt-4">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="text-4xl"
            >
              🎉
            </motion.div>
          </div>
        )}
      </div>
    </motion.div>
  );
}

function levenshteinDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[m][n];
}
