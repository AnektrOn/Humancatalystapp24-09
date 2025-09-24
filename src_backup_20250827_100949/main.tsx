import { createRoot } from 'react-dom/client'
import { ThemeProvider } from './components/ThemeProvider'
import AppRoutes from './Routes'
import './index.css'
import { BrowserRouter } from 'react-router-dom';

createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <ThemeProvider>
      <AppRoutes />
    </ThemeProvider>
  </BrowserRouter>
);
