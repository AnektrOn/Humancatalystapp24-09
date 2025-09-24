// 🎨 THEME HOOK
// React hook for using the theme system

import { useState, useEffect } from 'react';
import { ThemeManager, Theme, getRadarChartTheme, getRadarGradient, getProgressColor } from './theme';

export const useTheme = () => {
  const [theme, setTheme] = useState<Theme>(ThemeManager.getCurrentTheme());

  useEffect(() => {
    const unsubscribe = ThemeManager.subscribe(setTheme);
    return unsubscribe;
  }, []);

  return {
    theme,
    setLightTheme: ThemeManager.setLightTheme,
    setDarkTheme: ThemeManager.setDarkTheme,
    getColor: ThemeManager.getColor,
    getFontSize: ThemeManager.getFontSize,
    getSpacing: ThemeManager.getSpacing,
    getBorderRadius: ThemeManager.getBorderRadius,
    getShadow: ThemeManager.getShadow,
    getRadarChartTheme: () => getRadarChartTheme(theme),
    getRadarGradient: () => getRadarGradient(theme),
    getProgressColor,
  };
};

// 🎯 RADAR CHART HOOK
export const useRadarChartTheme = () => {
  const { theme, getRadarChartTheme, getRadarGradient } = useTheme();
  
  return {
    chartTheme: getRadarChartTheme(),
    gradient: getRadarGradient(),
    theme,
  };
};

// 🎨 THEME PROVIDER COMPONENT
export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const { theme } = useTheme();

  useEffect(() => {
    // Apply theme to document root
    const root = document.documentElement;
    
    // Set CSS custom properties
    Object.entries(theme.colors).forEach(([key, value]) => {
      root.style.setProperty(`--color-${key}`, value);
    });
    
    Object.entries(theme.typography.fontSize).forEach(([key, value]) => {
      root.style.setProperty(`--font-size-${key}`, value);
    });
    
    Object.entries(theme.spacing.spacing).forEach(([key, value]) => {
      root.style.setProperty(`--spacing-${key}`, value);
    });
    
    Object.entries(theme.spacing.borderRadius).forEach(([key, value]) => {
      root.style.setProperty(`--border-radius-${key}`, value);
    });
    
    Object.entries(theme.spacing.shadow).forEach(([key, value]) => {
      root.style.setProperty(`--shadow-${key}`, value);
    });
  }, [theme]);

  return children;
};
