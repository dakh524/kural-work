'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export type FontSizeOption = 'sm' | 'base' | 'lg';

interface LayoutStateContextType {
  isCollapsed: boolean;
  hasInteractedCollapse: boolean;
  toggleCollapse: () => void;
  fontSize: FontSizeOption;
  adjustFontSize: (size: FontSizeOption) => void;
}

const LayoutStateContext = createContext<LayoutStateContextType>({
  isCollapsed: false,
  hasInteractedCollapse: false,
  toggleCollapse: () => {},
  fontSize: 'base',
  adjustFontSize: () => {},
});

export const useLayoutState = () => useContext(LayoutStateContext);

export function LayoutStateProvider({ children }: { children: React.ReactNode }) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [hasInteractedCollapse, setHasInteractedCollapse] = useState(false);
  const [fontSize, setFontSize] = useState<FontSizeOption>('base');

  useEffect(() => {
    try {
      const savedCollapsed = localStorage.getItem('kural_sidebar_collapsed');
      if (savedCollapsed !== null) {
        setIsCollapsed(savedCollapsed === 'true');
      }
      const savedFont = localStorage.getItem('kural_font_size') as FontSizeOption | null;
      if (savedFont === 'sm' || savedFont === 'base' || savedFont === 'lg') {
        setFontSize(savedFont);
        const root = document.documentElement;
        root.style.fontSize = savedFont === 'sm' ? '14px' : savedFont === 'lg' ? '18px' : '16px';
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleCollapse = () => {
    setHasInteractedCollapse(true);
    setIsCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('kural_sidebar_collapsed', String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const adjustFontSize = (size: FontSizeOption) => {
    setFontSize(size);
    try {
      localStorage.setItem('kural_font_size', size);
    } catch {
      // Ignore storage errors
    }
    if (typeof document !== 'undefined') {
      const root = document.documentElement;
      if (size === 'sm') root.style.fontSize = '14px';
      if (size === 'base') root.style.fontSize = '16px';
      if (size === 'lg') root.style.fontSize = '18px';
    }
  };

  return (
    <LayoutStateContext.Provider
      value={{
        isCollapsed,
        hasInteractedCollapse,
        toggleCollapse,
        fontSize,
        adjustFontSize,
      }}
    >
      {children}
    </LayoutStateContext.Provider>
  );
}
