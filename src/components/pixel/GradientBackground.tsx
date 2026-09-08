import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useTheme } from '@/context/ThemeContext';
import { V3 } from '@/constants/v3';

interface GradientBackgroundProps {
    style?: ViewStyle;
    strong?: boolean;
}

/**
 * v3 바탕 — 아이스 블루 단색에 가깝다.
 * v2 는 배경 메시가 주인공이라 흰 카드가 묻혔다. v3 는 배경을 조용히 두고 카드를 띄운다.
 */
const MESH_LIGHT = {
    base: V3.bg,
    bloomA: '#DCE6FA',
    bloomB: '#E9EDF7',
    tint: '#F7D9DC',
};

const MESH_DARK = {
    base: '#0E1424',
    bloomA: '#16203A',
    bloomB: '#131A2C',
    tint: '#3A1D24',
};

export default function GradientBackground({ style, strong = false }: GradientBackgroundProps) {
    const { isDark } = useTheme();
    const M = isDark ? MESH_DARK : MESH_LIGHT;

    return (
        <View style={[StyleSheet.absoluteFill, style]} pointerEvents="none">
            <Svg width="100%" height="100%">
                <Defs>
                    <RadialGradient id="ccBloomA" cx="0.12" cy="0.02" r="1.05">
                        <Stop offset="0" stopColor={M.bloomA} stopOpacity="0.9" />
                        <Stop offset="0.62" stopColor={M.bloomA} stopOpacity="0" />
                    </RadialGradient>
                    <RadialGradient id="ccBloomB" cx="0.9" cy="0.86" r="1.0">
                        <Stop offset="0" stopColor={M.bloomB} stopOpacity="0.85" />
                        <Stop offset="0.6" stopColor={M.bloomB} stopOpacity="0" />
                    </RadialGradient>
                    <RadialGradient id="ccTint" cx="1.02" cy="0.24" r="0.7">
                        <Stop offset="0" stopColor={M.tint} stopOpacity={strong ? '0.34' : '0.18'} />
                        <Stop offset="0.6" stopColor={M.tint} stopOpacity="0" />
                    </RadialGradient>
                </Defs>
                <Rect x="0" y="0" width="100%" height="100%" fill={M.base} />
                <Rect x="0" y="0" width="100%" height="100%" fill="url(#ccBloomA)" />
                <Rect x="0" y="0" width="100%" height="100%" fill="url(#ccBloomB)" />
                <Rect x="0" y="0" width="100%" height="100%" fill="url(#ccTint)" />
            </Svg>
        </View>
    );
}
