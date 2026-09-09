import React from 'react';
import { Platform, StyleSheet, View, ViewProps, ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import Svg, { Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useTheme } from '@/context/ThemeContext';

interface GlassViewProps extends ViewProps {
    intensity?: number;
    gloss?: boolean;
    children?: React.ReactNode;
}

let seq = 0;

function Sheen({ radius, dark }: { radius: number; dark: boolean }) {
    // 한 화면에 여러 장이 깔리므로 그라디언트 id 가 겹치면 안 된다
    const uid = React.useMemo(() => seq++, []);
    const main = `ccSheen${uid}`;
    const spot = `ccSheenSpot${uid}`;
    const streak = `ccSheenStreak${uid}`;

    return (
        <View style={[StyleSheet.absoluteFill, { borderRadius: radius, overflow: 'hidden' }]} pointerEvents="none">
            <Svg width="100%" height="100%">
                <Defs>
                    <LinearGradient id={main} x1="0.1" y1="0" x2="0.55" y2="1">
                        <Stop offset="0" stopColor="#FFFFFF" stopOpacity={dark ? 0.18 : 0.52} />
                        <Stop offset="0.14" stopColor="#FFFFFF" stopOpacity={dark ? 0.06 : 0.16} />
                        <Stop offset="0.46" stopColor="#FFFFFF" stopOpacity={dark ? 0.02 : 0.04} />
                        <Stop offset="0.74" stopColor="#FFFFFF" stopOpacity="0" />
                        <Stop offset="1" stopColor={dark ? '#FFFFFF' : '#D8E9FF'} stopOpacity={dark ? 0.07 : 0.22} />
                    </LinearGradient>
                    <RadialGradient id={spot} cx="0.06" cy="0" r="0.7">
                        <Stop offset="0" stopColor="#FFFFFF" stopOpacity={dark ? 0.14 : 0.40} />
                        <Stop offset="0.4" stopColor="#FFFFFF" stopOpacity={dark ? 0.03 : 0.08} />
                        <Stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
                    </RadialGradient>
                    <LinearGradient id={streak} x1="0" y1="0" x2="1" y2="0.92">
                        <Stop offset="0.16" stopColor="#FFFFFF" stopOpacity="0" />
                        <Stop offset="0.24" stopColor="#FFFFFF" stopOpacity={dark ? 0.12 : 0.38} />
                        <Stop offset="0.29" stopColor="#FFFFFF" stopOpacity="0" />
                    </LinearGradient>
                </Defs>
                <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${main})`} />
                <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${spot})`} />
                <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${streak})`} />
            </Svg>
            <View style={[styles.topEdge, dark && styles.topEdgeDark]} />
            <View style={[styles.bottomEdge, dark && styles.bottomEdgeDark]} />
        </View>
    );
}

export default function GlassView({ style, intensity = 16, gloss = true, children, ...rest }: GlassViewProps) {
    const { isDark } = useTheme();
    const flat = (StyleSheet.flatten(style) ?? {}) as ViewStyle;
    const fill = flat.backgroundColor ?? (isDark ? 'rgba(255, 250, 240, 0.05)' : 'rgba(255, 255, 255, 0.16)');
    const radius = (flat.borderRadius as number) ?? 0;

    if (Platform.OS === 'android') {
        return (
            <View style={style} {...rest}>
                {gloss && <Sheen radius={radius} dark={isDark} />}
                {children}
            </View>
        );
    }

    return (
        <View style={[style, { backgroundColor: 'transparent', overflow: 'hidden' }]} {...rest}>
            <BlurView
                intensity={intensity}
                tint={isDark ? 'dark' : 'light'}
                style={[StyleSheet.absoluteFill, { backgroundColor: fill as string }]}
                pointerEvents="none"
            />
            {gloss && <Sheen radius={radius} dark={isDark} />}
            {children}
        </View>
    );
}

const styles = StyleSheet.create({
    topEdge: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 1.5,
        backgroundColor: 'rgba(255, 255, 255, 0.98)',
    },
    // 바닥 바운스만 푸르다 — 여기서 유리의 두께가 읽힌다
    bottomEdge: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 1.5,
        backgroundColor: 'rgba(216, 233, 255, 0.52)',
    },
    topEdgeDark: { backgroundColor: 'rgba(255, 250, 240, 0.20)' },
    bottomEdgeDark: { backgroundColor: 'rgba(255, 250, 240, 0.07)' },
});
