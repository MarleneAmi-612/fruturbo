import React, { createContext, useState, useEffect, useCallback } from 'react';
import { ConfigProvider } from 'antd';

type ThemeType = 'dark' | 'light';

interface ThemeContextValue {
  theme: ThemeType;
  toggleTheme: () => void;
}

export const ThemeContext = createContext<ThemeContextValue>({
  theme: 'dark',
  toggleTheme: () => {},
});

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const getInitialTheme = (): ThemeType => {
    try {
      const stored = localStorage.getItem('theme');
      if (stored === 'light' || stored === 'dark') return stored;
      const prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
      return prefersLight ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  };

  const [theme, setTheme] = useState<ThemeType>(getInitialTheme);

  useEffect(() => {
    document.body.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'));
  }, []);

  const antdTheme = theme === 'dark'
    ? {
        token: {
          colorPrimary: '#556B2F',
          colorSuccess: '#6B8E23',
          colorWarning: '#DAA520',
          colorError: '#708090',
          colorInfo: '#4A5D4E',
          colorBgContainer: '#1a1a1a',
          colorBgLayout: '#0d0d0d',
          colorText: '#f5f5f5',
          colorTextSecondary: '#b0b0b0',
          colorBorder: '#3d3d3d',
          borderRadius: 8,
          fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
        },
        components: {
          Layout: {
            siderBg: '#1a1a1a',
            headerBg: '#1a1a1a',
            bodyBg: '#0d0d0d',
          },
          Menu: {
            darkItemBg: '#1a1a1a',
            darkSubMenuItemBg: '#2d2d2d',
          },
        },
      }
    : {
        token: {
          colorPrimary: '#2f8f3b',
          colorSuccess: '#2f8f3b',
          colorWarning: '#b57b00',
          colorError: '#a0a8ae',
          colorInfo: '#3b4f3b',
          colorBgContainer: '#ffffff',
          colorBgLayout: '#f5f5f5',
          colorText: '#111827',
          colorTextSecondary: '#6b7280',
          colorBorder: '#e6e6e6',
          borderRadius: 8,
          fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
        },
        components: {
          Layout: {
            siderBg: '#ffffff',
            headerBg: '#ffffff',
            bodyBg: '#f5f5f5',
          },
          Menu: {
            darkItemBg: '#ffffff',
            darkSubMenuItemBg: '#f8f8f8',
          },
        },
      };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      <ConfigProvider theme={antdTheme}>{children}</ConfigProvider>
    </ThemeContext.Provider>
  );
};
