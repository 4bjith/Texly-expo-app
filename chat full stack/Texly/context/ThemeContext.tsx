import React, { createContext, useContext, useState, useEffect } from 'react';
import { Appearance, ColorSchemeName } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

type ThemeMode = 'light' | 'dark';

interface ThemeContextType {
    theme: ThemeMode;
    toggleTheme: () => void;
    colors: typeof Colors.dark | typeof Colors.light;
}

export const Colors = {
    light: {
        background: '#F8F9FA',
        card: '#FFFFFF',
        text: '#1A1A1A',
        subtext: '#666',
        primary: '#007AFF',
        secondary: '#1E1E1E',
        border: '#E0E0E0',
        input: '#FFFFFF',
        tabBar: '#FFFFFF',
        tabIconDefault: '#999',
        tabIconSelected: '#1E1E1E',
        status: '#F8F9FA'
    },
    dark: {
        background: '#121212',
        card: '#1E1E1E',
        text: '#FFFFFF',
        subtext: '#999',
        primary: '#007AFF',
        secondary: '#007AFF',
        border: '#333',
        input: '#2C2C2C',
        tabBar: '#1E1E1E',
        tabIconDefault: '#666',
        tabIconSelected: '#FFFFFF',
        status: '#1E1E1E'
    }
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [theme, setTheme] = useState<ThemeMode>('dark'); // Default to dark as per current design

    useEffect(() => {
        loadTheme();
    }, []);

    const loadTheme = async () => {
        try {
            const savedTheme = await AsyncStorage.getItem('user-theme');
            if (savedTheme) {
                setTheme(savedTheme as ThemeMode);
            } else {
                const systemTheme = Appearance.getColorScheme();
                if (systemTheme) setTheme(systemTheme);
            }
        } catch (e) {
            console.error("Failed to load theme", e);
        }
    };

    const toggleTheme = async () => {
        const newTheme = theme === 'light' ? 'dark' : 'light';
        setTheme(newTheme);
        await AsyncStorage.setItem('user-theme', newTheme);
    };

    const colors = Colors[theme];

    return (
        <ThemeContext.Provider value={{ theme, toggleTheme, colors }}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
};
