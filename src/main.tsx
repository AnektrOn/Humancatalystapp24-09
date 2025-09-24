import { createRoot } from 'react-dom/client'
import { ThemeProvider } from './components/ThemeProvider'
import MinimalistAppRoutes from './RoutesMinimalist'
import './index.css'
import { BrowserRouter } from 'react-router-dom';

createRoot(document.getElementById("root")!).render(
  <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
    <ThemeProvider>
      <MinimalistAppRoutes />
    </ThemeProvider>
  </BrowserRouter>
);
