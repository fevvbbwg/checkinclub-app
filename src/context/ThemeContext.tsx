import React, {
    createContext, useContext, useState,
    ReactNode,
} from 'react';
import { useColorScheme } from 'react-native';
import {
    ColorsDark, ColorsLight, AppColors,
    Spacing, Typography, Radius, Layout,
    getShadows, RacingTheme,
} from '@/constants/theme';

interface Theme {
    colors: AppColors;
    spacing: typeof Spacing;
    typography: typeof Typography;
    radius: typeof Radius;
    shadows: ReturnType<typeof getShadows>;
    layout: typeof Layout;
    racing: typeof RacingTheme;
    isDark: boolean;
}

interface ThemeContextType {
    theme: Theme;
    isDark: boolean;
    toggleTheme: () => void;
    setDark: (dark: boolean) => void;
}

const ThemeContext = createContext<ThemeContextType | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
    const systemScheme = useColorScheme();

    const [userOverride, setUserOverride] = useState<boolean | null>(null);

    const isDark = userOverride !== null
        ? userOverride
        : systemScheme === 'dark';

    const colors = isDark ? ColorsDark : ColorsLight;

    const theme: Theme = {
        colors,
        spacing: Spacing,
        typography: Typography,
        radius: Radius,
        shadows: getShadows(colors),
        layout: Layout,
        racing: RacingTheme,
        isDark,
    };

    const toggleTheme = () => setUserOverride(prev =>
        prev !== null ? !prev : !(systemScheme === 'dark')
    );

    const setDark = (dark: boolean) => setUserOverride(dark);

    return (
        <ThemeContext.Provider value={{ theme, isDark, toggleTheme, setDark }}>
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    const ctx = useContext(ThemeContext);
    if (!ctx) throw new Error('useTheme 는 반드시  ThemeProvider와 사용되어야 합니다.');
    return ctx;
}

export function useColors() {
    return useTheme().theme.colors;
}