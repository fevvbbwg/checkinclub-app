import { Platform, TextStyle, ViewStyle } from 'react-native';
import { Easing, WithSpringConfig } from 'react-native-reanimated';

/**
 * Design v4 토큰 — 흰 바탕 + 레드 하나. 모션은 Arc Search 를 참고한다.
 * 색을 늘리지 않는다. 위계는 크기 · 굵기 · 회색 단계로 잡고, 빨강은 '눌러야 하는 것'에만 쓴다.
 */

export const V4 = {
    red: '#F0283C',
    redDeep: '#D41A2E',
    redSoft: '#FFF0F1',
    redTint: '#FFE3E6',
    // 그라디언트 끝색 — 빨강이 혼자 칠해지면 납작해서 따뜻한 쪽으로 번지게 한다
    coral: '#FF6A4D',
    rose: '#FF4F8B',

    // 바탕 흰색은 #FEFEFE — 빨강 위 흰 글자(onRed)와 값이 달라야 다크 모드에서 바탕만 어둡게 바꿀 수 있다.
    // 눈으로는 같은 흰색이다
    bg: '#FEFEFE',
    surface: '#F5F5F7',
    surface2: '#EDEDF0',
    line: '#ECECEF',

    ink: '#111114',
    ink2: '#3C3C43',
    ink3: '#8A8A93',
    ink4: '#B8B8C0',
    onRed: '#FFFFFF',

    ok: '#1FAF62',
} as const;

/** 원티드 산스 — 글자 속 공간이 넓고 숫자가 또렷해서 작은 글씨까지 잘 읽힌다 (OFL) */
export const F = {
    regular: 'WantedSans',
    medium: 'WantedSans-Medium',
    semibold: 'WantedSans-SemiBold',
    bold: 'WantedSans-Bold',
};

/** 한글 본문은 자간을 살짝 좁혀야 단단해 보인다. 큰 제목일수록 더 좁힌다. */
export const T = {
    hero: { fontFamily: F.bold, fontSize: 34, lineHeight: 41, letterSpacing: -1.2 } as TextStyle,
    title: { fontFamily: F.bold, fontSize: 26, lineHeight: 32, letterSpacing: -0.8 } as TextStyle,
    h: { fontFamily: F.semibold, fontSize: 18, lineHeight: 24, letterSpacing: -0.4 } as TextStyle,
    bodyB: { fontFamily: F.semibold, fontSize: 15, lineHeight: 21, letterSpacing: -0.2 } as TextStyle,
    body: { fontFamily: F.regular, fontSize: 15, lineHeight: 22, letterSpacing: -0.2 } as TextStyle,
    small: { fontFamily: F.medium, fontSize: 13, lineHeight: 18, letterSpacing: -0.1 } as TextStyle,
    caption: { fontFamily: F.semibold, fontSize: 12, lineHeight: 16, letterSpacing: 0 } as TextStyle,
    num: { fontFamily: F.bold, fontSize: 28, lineHeight: 32, letterSpacing: -1 } as TextStyle,
    numLg: { fontFamily: F.bold, fontSize: 44, lineHeight: 48, letterSpacing: -2 } as TextStyle,
    btn: { fontFamily: F.semibold, fontSize: 16, lineHeight: 20, letterSpacing: -0.2 } as TextStyle,
} as const;

export const R4 = {
    sm: 10,
    md: 16,
    card: 24,
    sheet: 32,
    full: 999,
} as const;

export const L4 = {
    pad: 20,
    navHeight: 64,
    /** 하단 플로팅 네비에 가리지 않을 만큼의 스크롤 여백 */
    scrollBottom: 140,
} as const;

/**
 * 모션. Arc 는 거의 모든 움직임이 스프링이고, 짧게 넘쳤다가 제자리로 온다.
 * - snappy: 누름 · 토글처럼 손가락에 바로 붙어야 하는 것
 * - bouncy: 활성 표시가 옮겨 가는 것 — 한 번 살짝 넘친다
 * - gentle: 화면 진입 · 숫자 · 진행률
 */
export const Spring = {
    snappy: { damping: 18, stiffness: 420, mass: 0.6 } as WithSpringConfig,
    bouncy: { damping: 14, stiffness: 220, mass: 0.8 } as WithSpringConfig,
    gentle: { damping: 20, stiffness: 120, mass: 1 } as WithSpringConfig,
} as const;

export const Ease = {
    out: Easing.bezier(0.22, 1, 0.36, 1),
} as const;

const shadow = (opacity: number, radius: number, y: number, elevation: number, color = '#000000'): ViewStyle =>
    (Platform.select({
        ios: { shadowColor: color, shadowOffset: { width: 0, height: y }, shadowOpacity: opacity, shadowRadius: radius },
        android: { elevation },
        default: { boxShadow: `0px ${y}px ${radius}px rgba(0,0,0,${opacity})` } as ViewStyle,
    }) ?? {}) as ViewStyle;

export const S4 = {
    card: shadow(0.05, 16, 4, 2),
    float: shadow(0.12, 28, 10, 10),
    red: shadow(0.32, 18, 8, 6, V4.red),
} as const;
