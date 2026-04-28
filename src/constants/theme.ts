import { Platform } from 'react-native';

export interface AppColors {
    primary: string;
    primaryDark: string;
    primaryGlow: string;
    primaryBorder: string;
    bg100: string;
    bg200: string;
    bg300: string;
    bg400: string;
    bg500: string;
    border100: string;
    border200: string;
    border300: string;
    text100: string;
    text200: string;
    text300: string;
    text400: string;
    text500: string;
    success: string;
    successBg: string;
    successBorder: string;
    warning: string;
    warningBg: string;
    warningBorder: string;
    info: string;
    infoBg: string;
    infoBorder: string;
    danger: string;
    dangerBg: string;
    dangerBorder: string;
    gaugeTrack: string;
    gaugeFill: string;
    overlay: string;
    overlayLight: string;
}

export const ColorsDark: AppColors = {
    primary: '#E53935',
    primaryDark: '#B71C1C',
    primaryGlow: 'rgba(229, 57, 53, 0.12)',
    primaryBorder: 'rgba(229, 57, 53, 0.3)',
    bg100: '#11151C',
    bg200: '#161B24',
    bg300: '#1A212D',
    bg400: '#1F2837',
    bg500: '#0D1117',
    border100: '#2A3441',
    border200: '#3D4F63',
    border300: '#516070',
    text100: '#FFFFFF',
    text200: '#C8D0DA',
    text300: '#A0AAB5',
    text400: '#7A879E',
    text500: '#4A5568',
    success: '#22C55E',
    successBg: '#0F2419',
    successBorder: 'rgba(34, 197, 94, 0.3)',
    warning: '#F59E0B',
    warningBg: '#2A1F00',
    warningBorder: 'rgba(245, 158, 11, 0.3)',
    info: '#60A5FA',
    infoBg: '#0C1929',
    infoBorder: 'rgba(96, 165, 250, 0.3)',
    danger: '#EF4444',
    dangerBg: '#2A0A0A',
    dangerBorder: 'rgba(239, 68, 68, 0.3)',
    gaugeTrack: '#2A3441',
    gaugeFill: '#E53935',
    overlay: 'rgba(0, 0, 0, 0.6)',
    overlayLight: 'rgba(0, 0, 0, 0.3)',
};


export const ColorsLight: AppColors = {
    primary: '#E53935',
    primaryDark: '#B71C1C',
    primaryGlow: 'rgba(229, 57, 53, 0.08)',
    primaryBorder: 'rgba(229, 57, 53, 0.25)',
    bg100: '#F5F7FA',
    bg200: '#ECEEF2',
    bg300: '#FFFFFF',
    bg400: '#F0F2F5',
    bg500: '#E8EBF0',
    border100: '#DDE1E9',
    border200: '#C5CAD5',
    border300: '#A8B0BF',
    text100: '#111827',
    text200: '#1F2937',
    text300: '#4B5563',
    text400: '#9CA3AF',
    text500: '#D1D5DB',
    success: '#16A34A',
    successBg: '#F0FDF4',
    successBorder: 'rgba(22, 163, 74, 0.25)',
    warning: '#D97706',
    warningBg: '#FFFBEB',
    warningBorder: 'rgba(217, 119, 6, 0.25)',
    info: '#2563EB',
    infoBg: '#EFF6FF',
    infoBorder: 'rgba(37, 99, 235, 0.25)',
    danger: '#DC2626',
    dangerBg: '#FEF2F2',
    dangerBorder: 'rgba(220, 38, 38, 0.25)',
    gaugeTrack: '#E5E7EB',
    gaugeFill: '#E53935',
    overlay: 'rgba(0, 0, 0, 0.4)',
    overlayLight: 'rgba(0, 0, 0, 0.15)',


};
export const Spacing = {
    xs: 4, sm: 8, md: 12, lg: 16,
    xl: 20, xxl: 24, xxxl: 32, huge: 48,
} as const;

export const Typography = {
    h1: { fontSize: 28, fontWeight: 'bold' as const, letterSpacing: 0.3, fontFamily: 'SB어그로M' },
    h2: { fontSize: 22, fontWeight: 'bold' as const, letterSpacing: 0.2, fontFamily: 'SB어그로M' },
    h3: { fontSize: 18, fontWeight: 'bold' as const, fontFamily: 'SB어그로M' },
    h4: { fontSize: 16, fontWeight: '600' as const, fontFamily: '이서윤체' },
    h5: { fontSize: 14, fontWeight: '600' as const, fontFamily: '이서윤체' },
    h6: { fontSize: 13, fontWeight: '600' as const, fontFamily: '이서윤체' },
    body: { fontSize: 15, fontWeight: 'normal' as const, lineHeight: 22, fontFamily: '이서윤체' },
    bodyS: { fontSize: 13, fontWeight: 'normal' as const, lineHeight: 19, fontFamily: '이서윤체' },
    caption: { fontSize: 12, fontWeight: 'normal' as const, fontFamily: '이서윤체' },
    label: { fontSize: 11, fontWeight: '600' as const, letterSpacing: 0.8, fontFamily: '이서윤체' },
} as const;

export const Radius = {
    xs: 4, sm: 6, md: 8, lg: 12,
    xl: 16, xxl: 20, full: 999,
} as const;

export const getShadows = (colors: AppColors) => ({
    red: Platform.select({
        ios: {
            shadowColor: colors.primary,
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0.5,
            shadowRadius: 10,
        },
        android: { elevation: 5 },
    }),
    redStrong: Platform.select({
        ios: {
            shadowColor: colors.primary,
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0.8,
            shadowRadius: 16,
        },
        android: { elevation: 8 },
    }),
    card: Platform.select({
        ios: {
            shadowColor: '#000000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.12,
            shadowRadius: 8,
        },
        android: { elevation: 3 },
    }),
    modal: Platform.select({
        ios: {
            shadowColor: '#000000',
            shadowOffset: { width: 0, height: -4 },
            shadowOpacity: 0.3,
            shadowRadius: 16,
        },
        android: { elevation: 12 },
    }),
});

export const Layout = {
    screenPaddingH: Spacing.xl,
    cardPadding: Spacing.xxl,
    bottomTabHeight: Platform.select({ ios: 50, android: 80 }) ?? 0,
    maxContentWidth: 800,
} as const;

export const RacingTheme = {
    goalTypeColors: {
        TYPE_A: { color: '#60A5FA', bg: '#0C1929', label: '수치 도달형' },
        TYPE_B: { color: '#22C55E', bg: '#0F2419', label: '누적 산출형' },
        TYPE_C: { color: '#F59E0B', bg: '#2A1F00', label: '프로젝트형' },
        TYPE_D: { color: '#E53935', bg: '#2A0A0A', label: '습관 지속형' },
    },
    difficultyColors: {
        1: '#22C55E', 2: '#60A5FA', 3: '#F59E0B',
        4: '#E53935', 5: '#B71C1C',
    },
    energyColor: (energy: number) => {
        if (energy >= 70) return '#22C55E';
        if (energy >= 40) return '#F59E0B';
        return '#E53935';
    },
} as const;