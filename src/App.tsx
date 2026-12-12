import { createBrowserRouter, Navigate, RouterProvider } from 'react-router';
import { GameScreen } from './components/GameScreen.tsx';
import { HelpScreen } from './components/HelpScreen.tsx';

// Earlier versions used hash URLs (#/help): send those to the matching clean URL.
if (window.location.hash.startsWith('#/')) {
  window.history.replaceState(null, '', import.meta.env.BASE_URL + window.location.hash.slice(2));
}

const router = createBrowserRouter(
  [
    { path: '/', element: <GameScreen /> },
    { path: '/help', element: <HelpScreen /> },
    { path: '*', element: <Navigate to="/" replace /> },
  ],
  { basename: import.meta.env.BASE_URL },
);

export function App() {
  return <RouterProvider router={router} />;
}
