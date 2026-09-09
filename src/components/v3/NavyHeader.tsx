import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Logo from './Logo';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { Gap, R, Type, V3, V3Layout } from '@/constants/v3';

interface NavyHeaderProps {
    /** 로고 줄 위/아래의 작은 라벨 — 날짜, 섹션명 */
    eyebrow?: string;
    title?: string;
    subtitle?: string;
    /** 큰 히어로 제목(홈) vs 일반 화면 제목 */
    large?: boolean;
    /** 제목 줄 수. 기본 2, 문장 제목은 3 */
    titleLines?: number;
    /**
     * 제목이 섹션 이름이 아니라 사용자가 쓴 문장일 때.
     * 라벨은 크게 키워도 되지만 문장은 키우면 잘린다 — 본문 크기로 둔다.
     */
    sentence?: boolean;
    onBack?: () => void;
    showBack?: boolean;
    showBell?: boolean;
    bellDot?: boolean;
    /** 제목 오른쪽 슬롯 — 캐릭터 · 말풍선 */
    right?: React.ReactNode;
    children?: React.ReactNode;
}

/**
 * 화면 상단 네이비 밴드. 가로 꽉 차고 아래 두 모서리만 둥글다.
 * v3 에서 모든 화면이 이 헤더로 시작한다.
 */
export default function NavyHeader({
    eyebrow,
    title,
    subtitle,
    large = false,
    titleLines,
    sentence = false,
    onBack,
    showBack = false,
    showBell = true,
    bellDot = true,
    right,
    children,
}: NavyHeaderProps) {
    const insets = useSafeAreaInsets();

    const back = onBack ?? (() =>
        router.canGoBack() ? router.back() : router.replace('/main/MainScreen' as any));

    return (
        <View style={[styles.band, { paddingTop: insets.top + 10 }]}>
            <BandTexture />
            <View style={styles.topRow}>
                <View style={styles.side}>
                    {showBack && (
                        <TouchableOpacity onPress={back} hitSlop={12} activeOpacity={0.7}>
                            <Ionicons name="chevron-back" size={24} color={V3.onNavy} />
                        </TouchableOpacity>
                    )}
                </View>

                <Logo size={22} />

                <View style={[styles.side, styles.sideRight]}>
                    {showBell && (
                        <TouchableOpacity
                            onPress={() => router.push('/notification/NotificationScreen' as any)}
                            hitSlop={12}
                            activeOpacity={0.7}
                        >
                            <Ionicons name="notifications-outline" size={23} color={V3.onNavy} />
                            {bellDot && <View style={styles.dot} />}
                        </TouchableOpacity>
                    )}
                </View>
            </View>

            <View style={styles.body}>
                <View style={styles.textCol}>
                    {!!eyebrow && <Text style={styles.eyebrow}>{eyebrow}</Text>}
                    {!!title && (
                        <Text
                            style={[
                                large ? styles.display : sentence ? styles.sentence : styles.title,
                                !!eyebrow && { marginTop: 6 },
                            ]}
                            numberOfLines={titleLines ?? (sentence ? 3 : 2)}
                        >
                            {title}
                        </Text>
                    )}
                    {!!subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
                </View>
                {right}
            </View>

            {children}

            {/* 네이비는 그냥 사각형으로 뒤에 깔리고, 본문 바탕이 위로 올라와 덮는다.
                밴드를 깎는 것과 결과는 비슷해 보여도 층위가 반대다 —
                이쪽이 '본문이 헤더 위로 올라온다' 로 읽힌다. */}
            <View style={styles.sheet} />
        </View>
    );
}

/** 본문 바탕이 밴드를 덮는 높이. 둥근 모서리가 온전히 그려지려면 반경만큼은 필요하다 */
const SHEET = R.band;

/** 체커 한 칸 = 14px. 12px 격자보다 조금 크게 잡아야 얼룩으로 안 보인다 */
const CHK = 14;
const CHK_COLS = 20;
const CHK_ROWS = 4;

/**
 * 밴드가 단색이면 본문의 픽셀 워터마크와 따로 논다.
 * 대각 명암으로 면에 깊이를 주고, 왼쪽 아래에 체커기를 아주 옅게 깐다.
 * 글씨 뒤를 지나가므로 흰색 5% 를 넘기면 안 된다.
 */
function BandTexture() {
    const cells = React.useMemo(() => {
        const out: { r: number; c: number; o: number }[] = [];
        for (let r = 0; r < CHK_ROWS; r++) {
            for (let c = 0; c < CHK_COLS; c++) {
                if ((r + c) % 2 !== 0) continue;
                // 왼쪽 아래가 가장 진하고 오른쪽 · 위로 갈수록 사라진다
                const o = 0.055 * Math.pow(1 - c / CHK_COLS, 1.4) * ((r + 1) / CHK_ROWS);
                out.push({ r, c, o });
            }
        }
        return out;
    }, []);

    return (
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
            <Svg width="100%" height="100%">
                <Defs>
                    <LinearGradient id="ccBandTint" x1="0" y1="0" x2="1" y2="1">
                        <Stop offset="0" stopColor={V3.navy500} stopOpacity="0.30" />
                        <Stop offset="0.55" stopColor={V3.navy700} stopOpacity="0" />
                        <Stop offset="1" stopColor={V3.navy900} stopOpacity="0.55" />
                    </LinearGradient>
                </Defs>
                <Rect x="0" y="0" width="100%" height="100%" fill="url(#ccBandTint)" />
            </Svg>
            <Svg
                width={CHK_COLS * CHK}
                height={CHK_ROWS * CHK}
                style={styles.checker}
            >
                {cells.map(({ r, c, o }) => (
                    <Rect
                        key={`${r}-${c}`}
                        x={c * CHK}
                        y={r * CHK}
                        width={CHK}
                        height={CHK}
                        fill="#FFFFFF"
                        opacity={o}
                    />
                ))}
            </Svg>
        </View>
    );
}

const styles = StyleSheet.create({
    band: {
        backgroundColor: V3.navy700,
        paddingHorizontal: V3Layout.pad,
        // 캐릭터·말풍선이 들어오는 홈에서 18 은 밴드 아래에 붙어 보였다.
        // 12px 격자로 네 칸(48) + 본문 바탕이 덮는 만큼(SHEET).
        paddingBottom: 48 + SHEET,
        overflow: 'hidden',
    },
    sheet: {
        position: 'absolute', left: 0, right: 0, bottom: 0, height: SHEET,
        backgroundColor: V3.bg,
        borderTopLeftRadius: R.band,
        borderTopRightRadius: R.band,
        // 위로 지는 그림자가 있어야 '얹혀 있다' 로 읽힌다
        shadowColor: '#0A1836',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.16,
        shadowRadius: 10,
    },
    // 체커는 본문 바탕에 가리지 않게 그 위로 올린다
    checker: { position: 'absolute', left: 0, bottom: SHEET },
    topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    side: { width: 40, justifyContent: 'center' },
    sideRight: { alignItems: 'flex-end' },
    dot: {
        position: 'absolute',
        top: 1,
        right: 1,
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: V3.red,
        borderWidth: 1.5,
        borderColor: V3.navy700,
    },

    body: { flexDirection: 'row', alignItems: 'flex-end', gap: 12, marginTop: 14 },
    textCol: { flex: 1 },
    eyebrow: { ...Type.pixel, color: V3.onNavyDim },
    display: { ...Type.displayLg, color: V3.onNavy },
    // 섹션 이름은 24 — 픽셀 폰트가 또렷한 격자 위에 올린다. 18 은 격자 밖이었다
    title: { ...Type.display, color: V3.onNavy },
    sentence: { ...Type.title, color: V3.onNavy },
    subtitle: { ...Type.body, color: V3.onNavyDim, marginTop: 6 },
});
