import { Platform, TextStyle, ViewStyle } from 'react-native';

/**
 * Design v3 토큰 — 단일 출처.
 * 스펙: docs/design/design_v3.md
 * 화면에서 색·크기를 하드코딩하지 말고 여기서 가져다 쓴다.
 */

export const V3 = {
    // 브랜드
    navy900: '#12295C',
    navy800: '#183472',
    navy700: '#1E3F94',
    navy600: '#2B4FA8',
    navy500: '#3A63C4',

    red: '#E8192C',
    redDark: '#C10F20',
    redSoft: '#FFECEE',

    // 서피스
    bg: '#EFF2F9',
    bgDeep: '#E4E9F5',
    card: '#FFFFFF',
    cardAlt: '#F5F7FC',
    line: '#E5EAF3',

    // 텍스트
    ink: '#101B36',
    ink2: '#3D4A68',
    ink3: '#6B7897',
    ink4: '#9AA5BD',
    onNavy: '#FFFFFF',
    onNavyDim: '#C3D0F0',

    ok: '#18A65B',
    warn: '#E5860B',
} as const;

/** 유리 — 네비 · 말풍선 · 모달에만. 그 외 카드는 불투명 흰색. */
export const V3Glass = {
    light: {
        fill: 'rgba(255, 255, 255, 0.82)',
        border: 'rgba(255, 255, 255, 0.90)',
        intensity: 24,
    },
    onNavy: {
        fill: 'rgba(255, 255, 255, 0.16)',
        border: 'rgba(255, 255, 255, 0.32)',
        intensity: 18,
    },
} as const;

/**
 * Mona 는 12px 격자 픽셀 폰트라 12 · 24 · 36 에서만 또렷하다.
 * 큰 제목(display · title)만 Pretendard-Bold 로 두고 나머지는 전부 픽셀이다.
 */
export const Type = {
    // 큰 제목만 고딕 — 시안의 헤드라인 인상을 유지한다
    display: { fontSize: 30, lineHeight: 40, fontFamily: 'Pretendard-Bold', letterSpacing: -0.8 } as TextStyle,
    title: { fontSize: 22, lineHeight: 30, fontFamily: 'Pretendard-Bold', letterSpacing: -0.5 } as TextStyle,

    // 그 아래는 전부 픽셀. 위계는 굵기가 아니라 크기(12 · 24)와 색으로 잡는다.
    h: { fontSize: 24, lineHeight: 32, fontFamily: 'Mona', letterSpacing: -0.4 } as TextStyle,
    body: { fontSize: 12, lineHeight: 18, fontFamily: 'Mona' } as TextStyle,
    bodyM: { fontSize: 12, lineHeight: 18, fontFamily: 'Mona' } as TextStyle,
    bodyB: { fontSize: 12, lineHeight: 18, fontFamily: 'Mona' } as TextStyle,
    small: { fontSize: 12, lineHeight: 18, fontFamily: 'Mona' } as TextStyle,
    smallM: { fontSize: 12, lineHeight: 18, fontFamily: 'Mona' } as TextStyle,

    // 버튼 — 24px 픽셀은 버튼 안에서 너무 커진다
    btn: { fontSize: 12, lineHeight: 18, fontFamily: 'Mona', letterSpacing: 0.6 } as TextStyle,

    // 라벨 · 숫자
    pixel: { fontSize: 12, lineHeight: 18, fontFamily: 'Mona', letterSpacing: 0.4 } as TextStyle,
    num: { fontSize: 24, lineHeight: 32, fontFamily: 'Mona' } as TextStyle,
    numLg: { fontSize: 36, lineHeight: 46, fontFamily: 'Mona' } as TextStyle,
} as const;

export const R = {
    sm: 8,
    md: 12,
    card: 18,
    hero: 24,
    band: 28,
    full: 999,
} as const;

export const Gap = {
    xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, xxxl: 32,
} as const;

export const V3Layout = {
    pad: 16,
    navHeight: 64,
    navFab: 56,
    /** 하단 네비에 가리지 않을 만큼의 스크롤 여백 */
    scrollBottom: 132,
} as const;

const shadow = (color: string, opacity: number, radius: number, y: number, elevation: number): ViewStyle =>
    (Platform.select({
        ios: { shadowColor: color, shadowOffset: { width: 0, height: y }, shadowOpacity: opacity, shadowRadius: radius },
        android: { elevation },
        default: {},
    }) ?? {}) as ViewStyle;

export const V3Shadow = {
    card: shadow('#13285F', 0.08, 16, 6, 2),
    cardStrong: shadow('#13285F', 0.12, 24, 10, 5),
    red: shadow(V3.red, 0.34, 18, 8, 6),
    nav: shadow('#13285F', 0.10, 20, -4, 12),
};
