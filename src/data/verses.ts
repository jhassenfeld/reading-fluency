import easyData from './easy.json';
import mediumData from './medium.json';
import hardData from './hard.json';
import type { LevelData, Difficulty } from '../types';

const data: Record<Difficulty, LevelData> = {
  easy: easyData as LevelData,
  medium: mediumData as LevelData,
  hard: hardData as LevelData,
};

export function getLevelData(difficulty: Difficulty): LevelData {
  return data[difficulty];
}

export function getVerseSet(difficulty: Difficulty, index: number) {
  const level = data[difficulty];
  return level.verseSets[index % level.verseSets.length];
}

export function getVerseSetCount(difficulty: Difficulty): number {
  return data[difficulty].verseSets.length;
}
