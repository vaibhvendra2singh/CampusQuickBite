/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useEffect } from 'react';

interface ThemeContextType {
    isDark: boolean;
    toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType>({ isDark: false, toggleTheme: () => { } });

export const useTheme = () => useContext(ThemeContext);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const isDark = true; // Kinetic Orange dark brutalist theme

    useEffect(() => {
        document.documentElement.classList.add('dark');
        localStorage.setItem('ace-d-comida-theme', 'kinetic-orange-dark');
    }, []);

    const toggleTheme = () => { /* No-op: Kinetic Orange dark theme */ };

    return (
        <ThemeContext.Provider value={{ isDark, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
};
