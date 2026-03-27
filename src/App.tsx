import { AnimatePresence } from 'framer-motion';
import { GameProvider, useGame } from './context/GameContext';
import { HomeScreen } from './screens/HomeScreen';
import { ReadingScreen } from './screens/ReadingScreen';
import { CompleteScreen } from './screens/CompleteScreen';

function AppContent() {
  const { state } = useGame();

  return (
    <AnimatePresence mode="wait">
      {state.screen === 'home' && <HomeScreen key="home" />}
      {state.screen === 'reading' && <ReadingScreen key="reading" />}
      {state.screen === 'complete' && <CompleteScreen key="complete" />}
    </AnimatePresence>
  );
}

function App() {
  return (
    <GameProvider>
      <AppContent />
    </GameProvider>
  );
}

export default App;
