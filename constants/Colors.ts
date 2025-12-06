export const Colors = {
    light: {
        // Primary brand colors (green scheme)
        primary: '#28A745',
        primaryDark: '#1E7E34',
        primaryLight: '#5CD65C',

        // Secondary colors
        secondary: '#4ECDC4',
        accent: '#FFD93D',

        // Background colors
        background: '#FFFFFF',
        backgroundSecondary: '#F8F9FA',
        card: '#FFFFFF',

        // Text colors
        text: '#1A1A1A',
        textSecondary: '#6C757D',
        textTertiary: '#ADB5BD',

        // UI elements
        border: '#E9ECEF',
        divider: '#DEE2E6',
        shadow: 'rgba(0, 0, 0, 0.1)',

        // Status colors
        success: '#28A745',
        error: '#DC3545',
        warning: '#FFC107',
        info: '#17A2B8',

        // Player specific
        playerBackground: '#FFFFFF',
        progressBar: '#28A745',
        progressBackground: '#E9ECEF',
    },
    dark: {
        // Primary brand colors (green scheme)
        primary: '#28A745',
        primaryDark: '#1E7E34',
        primaryLight: '#5CD65C',

        // Secondary colors
        secondary: '#4ECDC4',
        accent: '#FFD93D',

        // Background colors
        background: '#121212',
        backgroundSecondary: '#1E1E1E',
        card: '#1E1E1E',

        // Text colors
        text: '#FFFFFF',
        textSecondary: '#B0B0B0',
        textTertiary: '#808080',

        // UI elements
        border: '#2C2C2C',
        divider: '#383838',
        shadow: 'rgba(0, 0, 0, 0.3)',

        // Status colors
        success: '#34D058',
        error: '#F85149',
        warning: '#FFD93D',
        info: '#58A6FF',

        // Player specific
        playerBackground: '#1E1E1E',
        progressBar: '#28A745',
        progressBackground: '#2C2C2C',
    },
};

export type ColorScheme = keyof typeof Colors;
export type ColorName = keyof typeof Colors.light;
