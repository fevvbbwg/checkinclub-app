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

export const ColorsLight: AppColors = {
    primary: '#FF3048',
    primaryDark: '#D81B3A',
    primaryGlow: 'rgba(255, 48, 72, 0.10)',
    primaryBorder: 'rgba(255, 48, 72, 0.25)',
    bg100: '#FBF4FA',
    bg200: '#F3E9F4',
    bg300: 'rgba(255, 255, 255, 0.86)',
    bg400: 'rgba(255, 255, 255, 0.62)',
    bg500: '#EFE7FA',
    border100: 'rgba(255, 255, 255, 0.9)',
    border200: '#E7DCF0',
    border300: '#D4C7E2',
    text100: '#151A2D',
    text200: '#3A3350',
    text300: '#6F7588',
    text400: '#9A8BB5',
    text500: '#C4B8D4',
    success: '#27C36A',
    successBg: '#E7F9EF',
    successBorder: 'rgba(39, 195, 106, 0.25)',
    warning: '#F39B28',
    warningBg: '#FFF3E0',
    warningBorder: 'rgba(243, 155, 40, 0.25)',
    info: '#5B8DEF',
    infoBg: '#E9F1FF',
    infoBorder: 'rgba(91, 141, 239, 0.25)',
    danger: '#FF3048',
    dangerBg: '#FFECEF',
    dangerBorder: 'rgba(255, 48, 72, 0.25)',
    gaugeTrack: '#E8DFF0',
    gaugeFill: '#FF3048',
    overlay: 'rgba(60, 40, 80, 0.35)',
    overlayLight: 'rgba(60, 40, 80, 0.15)',
};

export const ColorsDark: AppColors = ColorsLight;
export const Spacing = {
    xs: 4, sm: 8, md: 12, lg: 16,
    xl: 20, xxl: 24, xxxl: 32, huge: 48,
} as const;

export const Typography = {
    h1: { fontSize: 28, fontWeight: 'bold' as const, letterSpacing: 0.3, fontFamily: 'SUIT-Bold' },
    h2: { fontSize: 22, fontWeight: 'bold' as const, letterSpacing: 0.2, fontFamily: 'SUIT-Bold' },
    h3: { fontSize: 18, fontWeight: 'bold' as const, fontFamily: 'SUIT-Bold' },
    h4: { fontSize: 16, fontWeight: '600' as const, fontFamily: 'SUIT-SemiBold' },
    h5: { fontSize: 14, fontWeight: '600' as const, fontFamily: 'SUIT-SemiBold' },
    h6: { fontSize: 13, fontWeight: '600' as const, fontFamily: 'SUIT-SemiBold' },
    body: { fontSize: 15, fontWeight: 'normal' as const, lineHeight: 22, fontFamily: 'SUIT' },
    bodyS: { fontSize: 13, fontWeight: 'normal' as const, lineHeight: 19, fontFamily: 'SUIT' },
    caption: { fontSize: 12, fontWeight: 'normal' as const, fontFamily: 'SUIT' },
    label: { fontSize: 11, fontWeight: '600' as const, letterSpacing: 0.8, fontFamily: 'SUIT-SemiBold' },
} as const;

export const Radius = {
    xs: 4, sm: 6, md: 8, lg: 12,
    xl: 16, xxl: 20, full: 999,
} as const;

const SOFT_SHADOW = '#9A78AF';
export const getShadows = (colors: AppColors) => ({
    red: Platform.select({
        ios: {
            shadowColor: colors.primary,
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.3,
            shadowRadius: 14,
        },
        android: { elevation: 5 },
    }),
    redStrong: Platform.select({
        ios: {
            shadowColor: colors.primary,
            shadowOffset: { width: 0, height: 10 },
            shadowOpacity: 0.4,
            shadowRadius: 18,
        },
        android: { elevation: 8 },
    }),
    card: Platform.select({
        ios: {
            shadowColor: SOFT_SHADOW,
            shadowOffset: { width: 0, height: 10 },
            shadowOpacity: 0.16,
            shadowRadius: 18,
        },
        android: { elevation: 3 },
    }),
    modal: Platform.select({
        ios: {
            shadowColor: SOFT_SHADOW,
            shadowOffset: { width: 0, height: -6 },
            shadowOpacity: 0.18,
            shadowRadius: 24,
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
        TYPE_A: { color: '#3E6FC4', bg: '#E2ECFF', label: '수치 도달형' },
        TYPE_B: { color: '#27905E', bg: '#DCF6EA', label: '누적 산출형' },
        TYPE_C: { color: '#E08A1E', bg: '#FFF0DA', label: '프로젝트형' },
        TYPE_D: { color: '#D33D67', bg: '#FFE3EC', label: '습관 지속형' },
    },
    difficultyColors: {
        1: '#27C36A', 2: '#5B8DEF', 3: '#F39B28',
        4: '#FF3048', 5: '#D81B3A',
    },
    energyColor: (energy: number) => {
        if (energy >= 70) return '#27C36A';
        if (energy >= 40) return '#F39B28';
        return '#FF3048';
    },
} as const;
