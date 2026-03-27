import type { Verse } from '../types';

interface VerseDisplayProps {
  verse: Verse;
  verseIdx: number;
  currentHighlight: { verseIdx: number; wordIdx: number; sylIdx: number } | null;
  isFinished: boolean;
}

export function VerseDisplay({ verse, verseIdx, currentHighlight, isFinished }: VerseDisplayProps) {
  return (
    <div className="mb-6">
      {/* Verse reference */}
      <div className="text-sm text-gray-400 mb-1 text-left font-sans">
        {verse.bookEn} {verse.chapter}:{verse.verse}
      </div>

      {/* Hebrew text - RTL */}
      <div dir="rtl" className="hebrew-text text-3xl leading-[2.2] text-gray-800">
        {verse.words.map((word, wIdx) => (
          <span key={wIdx} className="inline-block ml-3">
            {word.syllables.map((syl, sIdx) => {
              const isActive =
                currentHighlight !== null &&
                currentHighlight.verseIdx === verseIdx &&
                currentHighlight.wordIdx === wIdx &&
                currentHighlight.sylIdx === sIdx;

              const isPast =
                currentHighlight !== null &&
                (currentHighlight.verseIdx > verseIdx ||
                  (currentHighlight.verseIdx === verseIdx &&
                    (currentHighlight.wordIdx > wIdx ||
                      (currentHighlight.wordIdx === wIdx &&
                        currentHighlight.sylIdx > sIdx))));

              return (
                <span
                  key={sIdx}
                  className={`transition-colors duration-150 ${
                    isActive
                      ? 'text-red-600 font-bold'
                      : isPast
                        ? 'text-red-400/60'
                        : isFinished
                          ? 'text-gray-400'
                          : 'text-gray-800'
                  }`}
                >
                  {syl}
                </span>
              );
            })}
          </span>
        ))}
      </div>
    </div>
  );
}
