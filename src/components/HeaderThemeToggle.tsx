import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/components/ThemeProvider';

export function HeaderThemeToggle() {
  const { theme, setTheme } = useTheme();

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  const getIcon = () => {
    return theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />;
  };

  const getLabel = () => {
    return theme === 'light' ? 'Dark' : 'Light';
  };

  return (
    <button 
      onClick={toggleTheme}
      className="px-4 py-2 rounded-full border border-border bg-glass-bg/80 backdrop-blur-sm shadow-sm text-foreground text-[14px] font-medium hover:bg-glass-bg hover:shadow-md transition-all duration-200 flex items-center gap-2"
      aria-label={`Switch to ${getLabel()} mode`}
    >
      {getIcon()}
      <span>{getLabel()}</span>
    </button>
  );
}
