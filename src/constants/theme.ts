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
    primaryGlow: 'rgba(255, 48, 72, 0.12)',
    primaryBorder: 'rgba(255, 48, 72, 0.28)',
    bg100: '#F5EDDD',
    bg200: '#EFE6D3',
    bg300: 'rgba(255, 255, 255, 0.27)',
    bg400: 'rgba(255, 255, 255, 0.24)',
    bg500: '#EAE0CB',
    border100: 'rgba(255, 255, 255, 0.78)',
    border200: '#E3D8C2',
    border300: '#D2C5AA',
    text100: '#2B2520',
    text200: '#635A50',
    text300: '#736A5F',
    text400: '#7E7568',
    text500: '#B0A897',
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
    gaugeTrack: 'rgba(120, 104, 78, 0.18)',
    gaugeFill: '#FF3048',
    overlay: 'rgba(43, 37, 32, 0.38)',
    overlayLight: 'rgba(43, 37, 32, 0.16)',
};

// 라이트와 같은 색조(웜 뉴트럴 + 브랜드 레드/블루), 명도만 내린 값
export const ColorsDark: AppColors = {
    primary: '#FF3048',
    primaryDark: '#D81B3A',
    primaryGlow: 'rgba(255, 48, 72, 0.16)',
    primaryBorder: 'rgba(255, 48, 72, 0.34)',
    bg100: '#1C1813',
    bg200: '#241F19',
    bg300: 'rgba(255, 250, 240, 0.09)',
    bg400: 'rgba(255, 250, 240, 0.06)',
    bg500: '#2E2820',
    border100: 'rgba(255, 250, 240, 0.16)',
    border200: '#3A3329',
    border300: '#4A4237',
    text100: '#F4EEE2',
    text200: '#D2C9BA',
    text300: '#B6AC9C',
    text400: '#9B9182',
    text500: '#6F675B',
    success: '#3ED47E',
    successBg: 'rgba(62, 212, 126, 0.14)',
    successBorder: 'rgba(62, 212, 126, 0.30)',
    warning: '#F5A93D',
    warningBg: 'rgba(245, 169, 61, 0.14)',
    warningBorder: 'rgba(245, 169, 61, 0.30)',
    info: '#7BA5F2',
    infoBg: 'rgba(123, 165, 242, 0.14)',
    infoBorder: 'rgba(123, 165, 242, 0.30)',
    danger: '#FF4A5E',
    dangerBg: 'rgba(255, 74, 94, 0.14)',
    dangerBorder: 'rgba(255, 74, 94, 0.30)',
    gaugeTrack: 'rgba(255, 250, 240, 0.12)',
    gaugeFill: '#FF3048',
    overlay: 'rgba(10, 8, 6, 0.58)',
    overlayLight: 'rgba(10, 8, 6, 0.30)',
};
export const Spacing = {
    xs: 4, sm: 8, md: 12, lg: 16,
    xl: 20, xxl: 24, xxxl: 32, huge: 48,
} as const;

export const Typography = {
    h1: { fontSize: 36, fontWeight: '400' as const, letterSpacing: 0, fontFamily: 'Mona' },
    h2: { fontSize: 24, fontWeight: '400' as const, letterSpacing: 0, fontFamily: 'Mona' },
    h3: { fontSize: 24, fontWeight: '400' as const, fontFamily: 'Mona' },
    h4: { fontSize: 12, fontWeight: '400' as const, fontFamily: 'Mona' },
    h5: { fontSize: 12, fontWeight: '400' as const, fontFamily: 'Mona' },
    h6: { fontSize: 12, fontWeight: '400' as const, fontFamily: 'Mona' },
    body: { fontSize: 12, fontWeight: '400' as const, lineHeight: 18, fontFamily: 'Mona' },
    bodyS: { fontSize: 12, fontWeight: '400' as const, lineHeight: 18, fontFamily: 'Mona' },
    caption: { fontSize: 12, fontWeight: '400' as const, fontFamily: 'Mona' },
    label: { fontSize: 12, fontWeight: '400' as const, letterSpacing: 0.6, fontFamily: 'Mona' },
} as const;

export const Radius = {
    xs: 6, sm: 8, md: 12, lg: 18,
    xl: 20, xxl: 22, hero: 26, full: 999,
} as const;

export const Glass = {
    hero: {
        backgroundColor: 'rgba(255, 255, 255, 0.24)',
        borderWidth: 1.5,
        borderColor: 'rgba(255, 255, 255, 0.80)',
        borderRadius: 26,
    },
    panel: {
        backgroundColor: 'rgba(255, 255, 255, 0.22)',
        borderWidth: 1.5,
        borderColor: 'rgba(255, 255, 255, 0.76)',
        borderRadius: 22,
    },
    tile: {
        backgroundColor: 'rgba(255, 255, 255, 0.19)',
        borderWidth: 1.5,
        borderColor: 'rgba(255, 255, 255, 0.70)',
        borderRadius: 18,
    },
    nav: {
        backgroundColor: 'rgba(255, 255, 255, 0.38)',
        borderWidth: 1.5,
        borderColor: 'rgba(255, 255, 255, 0.82)',
    },
    divider: 'rgba(120, 104, 78, 0.14)',
} as const;

const SOFT_SHADOW = '#6E5F45';
const SOFT_SHADOW_DARK = '#050403';
export const getShadows = (colors: AppColors) => {
    const soft = colors.bg100 === ColorsDark.bg100 ? SOFT_SHADOW_DARK : SOFT_SHADOW;
    return ({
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
            shadowColor: soft,
            shadowOffset: { width: 0, height: 10 },
            shadowOpacity: 0.14,
            shadowRadius: 32,
        },
        android: { elevation: 3 },
    }),
    modal: Platform.select({
        ios: {
            shadowColor: soft,
            shadowOffset: { width: 0, height: -6 },
            shadowOpacity: 0.18,
            shadowRadius: 24,
        },
        android: { elevation: 12 },
    }),
    });
};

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
