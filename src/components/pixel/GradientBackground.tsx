import React from 'react';
import { StyleSheet, useWindowDimensions, View, ViewStyle } from 'react-native';
import Svg, { Defs, G, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useTheme } from '@/context/ThemeContext';

interface GradientBackgroundProps {
    style?: ViewStyle;
    strong?: boolean;
    /** 배경 체커 출발선 (기본 표시) */
    checker?: boolean;
}

const CELL = 34;
const BAND_ROWS = 4;

/** 아주 연한 체커 출발선 — 화면 최상단을 가로로 가로지른다 */
function StartLine({ w, color, alpha }: { w: number; color: string; alpha: number }) {
    const cells: { x: number; y: number }[] = [];
    const cols = Math.ceil(w / CELL);

    for (let r = 0; r < BAND_ROWS; r++) {
        for (let c = 0; c < cols; c++) {
            if ((r + c) % 2 !== 0) continue;
            cells.push({ x: c * CELL, y: r * CELL });
        }
    }

    return (
        <G opacity={alpha}>
            {cells.map((c, i) => (
                <Rect key={i} x={c.x} y={c.y} width={CELL} height={CELL} fill={color} />
            ))}
        </G>
    );
}

const MESH_LIGHT = {
    base: '#F9F2E4',
    sand: '#EEDFCC', sandA: 0.55,
    ivoryB: '#FBF3E4', ivoryBA: 0.92,
    ivoryA: '#F7EDDA', ivoryAA: 0.90,
    blue: '#AED5FB', blueA: 0.72,
    redB: '#FFA7A4',
    redA: '#FF897F',
    checker: '#2B2520', checkerA: 0.05,
};

// 같은 색조, 명도만 내린 값
const MESH_DARK = {
    base: '#1B1712',
    sand: '#3A3226', sandA: 0.55,
    ivoryB: '#2A241C', ivoryBA: 0.92,
    ivoryA: '#241F18', ivoryAA: 0.90,
    blue: '#2E4A6B', blueA: 0.62,
    redB: '#5C2D30',
    redA: '#7A2F35',
    checker: '#FFF6E6', checkerA: 0.045,
};

export default function GradientBackground({ style, strong = false, checker = true }: GradientBackgroundProps) {
    const { width } = useWindowDimensions();
    const { isDark } = useTheme();
    const M = isDark ? MESH_DARK : MESH_LIGHT;

    return (
        <View style={[StyleSheet.absoluteFill, style]} pointerEvents="none">
            <Svg width="100%" height="100%">
                <Defs>
                    <RadialGradient id="ccSand" cx="0.78" cy="1.10" r="1.05">
                        <Stop offset="0" stopColor={M.sand} stopOpacity={M.sandA} />
                        <Stop offset="0.56" stopColor={M.sand} stopOpacity="0" />
                    </RadialGradient>
                    <RadialGradient id="ccIvoryB" cx="0.38" cy="0.68" r="1.18">
                        <Stop offset="0" stopColor={M.ivoryB} stopOpacity={M.ivoryBA} />
                        <Stop offset="0.64" stopColor={M.ivoryB} stopOpacity="0" />
                    </RadialGradient>
                    <RadialGradient id="ccIvoryA" cx="0.86" cy="0.06" r="1.05">
                        <Stop offset="0" stopColor={M.ivoryA} stopOpacity={M.ivoryAA} />
                        <Stop offset="0.62" stopColor={M.ivoryA} stopOpacity="0" />
                    </RadialGradient>
                    <RadialGradient id="ccBlue" cx="0" cy="1.02" r="1.18">
                        <Stop offset="0" stopColor={M.blue} stopOpacity={M.blueA} />
                        <Stop offset="0.64" stopColor={M.blue} stopOpacity="0" />
                    </RadialGradient>
                    <RadialGradient id="ccRedB" cx="1.06" cy="0.58" r="0.82">
                        <Stop offset="0" stopColor={M.redB} stopOpacity={strong ? '0.30' : '0.22'} />
                        <Stop offset="0.56" stopColor={M.redB} stopOpacity="0" />
                    </RadialGradient>
                    <RadialGradient id="ccRedA" cx="0" cy="-0.08" r="1.08">
                        <Stop offset="0" stopColor={M.redA} stopOpacity={strong ? '0.56' : '0.42'} />
                        <Stop offset="0.58" stopColor={M.redA} stopOpacity="0" />
                    </RadialGradient>
                </Defs>
                <Rect x="0" y="0" width="100%" height="100%" fill={M.base} />
                <Rect x="0" y="0" width="100%" height="100%" fill="url(#ccSand)" />
                <Rect x="0" y="0" width="100%" height="100%" fill="url(#ccIvoryB)" />
                <Rect x="0" y="0" width="100%" height="100%" fill="url(#ccIvoryA)" />
                <Rect x="0" y="0" width="100%" height="100%" fill="url(#ccBlue)" />
                <Rect x="0" y="0" width="100%" height="100%" fill="url(#ccRedB)" />
                <Rect x="0" y="0" width="100%" height="100%" fill="url(#ccRedA)" />
                {checker && <StartLine w={width} color={M.checker} alpha={M.checkerA} />}
            </Svg>
        </View>
    );
}
