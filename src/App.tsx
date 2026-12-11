import { GameScreen } from './components/GameScreen.tsx';
import { HelpScreen } from './components/HelpScreen.tsx';
import { useHashRoute } from './hooks/useHashRoute.ts';

export function App() {
  return useHashRoute() === '/help' ? <HelpScreen /> : <GameScreen />;
}
