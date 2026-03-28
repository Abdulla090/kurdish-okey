import React, { createContext, useContext, useState } from 'react';
import { colors } from '../theme/colors';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
    const [mode, setMode] = useState('dark');
    const [isRTL, setIsRTL] = useState(true);

    const activeColors = { ...colors[mode], brand: colors.brand };

    const toggleTheme = () => setMode(prev => (prev === 'dark' ? 'light' : 'dark'));

    const value = {
        colors: activeColors,
        theme: activeColors,
        mode,
        isDark: mode === 'dark',
        isLight: mode === 'light',
        isRTL,
        toggleTheme,
        setIsRTL,
        rtl: (ltr, rtl) => (isRTL ? rtl : ltr),
    };

    return (
        <ThemeContext.Provider value={value}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => useContext(ThemeContext);
