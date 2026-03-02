import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router';
import './index.css';

import { RootLayout } from './pages/RootLayout.tsx';
import { AgentListingPage } from './pages/AgentListingPage.tsx';
import { AgentPage } from './pages/AgentPage.tsx';
import { AgentEmptyState } from './pages/AgentEmptyState.tsx';
import { SessionView } from './pages/SessionView.tsx';

const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      { index: true, element: <AgentListingPage /> },
      {
        path: 'agent/:agentName',
        element: <AgentPage />,
        children: [
          { index: true, element: <AgentEmptyState /> },
          { path: ':sessionId', element: <SessionView /> },
        ],
      },
    ],
  },
]);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
