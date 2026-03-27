import React, { createContext, useContext, useReducer, type ReactNode } from 'react';
import type { GameState, Difficulty, Screen } from '../types';

type GameAction =
  | { type: 'SET_DIFFICULTY'; payload: Difficulty }
  | { type: 'SET_SCREEN'; payload: Screen }
  | { type: 'START_READING' }
  | { type: 'FINISH_READING'; payload: { elapsedTime: number } }
  | { type: 'NEXT_LEVEL' }
  | { type: 'GO_HOME' };

const initialState: GameState = {
  difficulty: 'easy',
  currentVerseSetIndex: 0,
  screen: 'home',
  elapsedTime: 0,
};

function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'SET_DIFFICULTY':
      return { ...state, difficulty: action.payload, currentVerseSetIndex: 0 };
    case 'SET_SCREEN':
      return { ...state, screen: action.payload };
    case 'START_READING':
      return { ...state, screen: 'reading', elapsedTime: 0 };
    case 'FINISH_READING':
      return { ...state, screen: 'complete', elapsedTime: action.payload.elapsedTime };
    case 'NEXT_LEVEL':
      return {
        ...state,
        currentVerseSetIndex: state.currentVerseSetIndex + 1,
        screen: 'reading',
        elapsedTime: 0,
      };
    case 'GO_HOME':
      return { ...state, screen: 'home', elapsedTime: 0 };
    default:
      return state;
  }
}

const GameContext = createContext<{
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
} | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(gameReducer, initialState);
  return (
    <GameContext.Provider value={{ state, dispatch }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) throw new Error('useGame must be used within a GameProvider');
  return context;
}
