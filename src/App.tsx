import { createHashRouter, Navigate, RouterProvider } from 'react-router';
import { GameScreen } from './components/GameScreen.tsx';
import { HelpScreen } from './components/HelpScreen.tsx';

// Hash URLs (#/help) work on any static host and from any folder, with no server rewrites.
const router = createHashRouter([
  { path: '/', element: <GameScreen /> },
  { path: '/help', element: <HelpScreen /> },
  { path: '*', element: <Navigate to="/" replace /> },
]);

export function App() {
  return <RouterProvider router={router} />;
}
