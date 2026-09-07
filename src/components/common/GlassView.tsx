import React from 'react';
import { Platform, StyleSheet, View, ViewProps, ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { useTheme } from '@/context/ThemeContext';

interface GlassViewProps extends ViewProps {
    intensity?: number;
    gloss?: boolean;
    children?: React.ReactNode;
}

function Sheen({ radius, dark }: { radius: number; dark: boolean }) {
    return (
        <View style={[StyleSheet.absoluteFill, { borderRadius: radius, overflow: 'hidden' }]} pointerEvents="none">
            <Svg width="100%" height="100%">
                <Defs>
                    <LinearGradient id="ccGloss" x1="0.1" y1="0" x2="0.55" y2="1">
                        <Stop offset="0" stopColor="#FFFFFF" stopOpacity={dark ? 0.16 : 0.40} />
                        <Stop offset="0.42" stopColor="#FFFFFF" stopOpacity={dark ? 0.04 : 0.08} />
                        <Stop offset="0.72" stopColor="#FFFFFF" stopOpacity="0" />
                        <Stop offset="1" stopColor="#FFFFFF" stopOpacity={dark ? 0.06 : 0.16} />
                    </LinearGradient>
                </Defs>
                <Rect x="0" y="0" width="100%" height="100%" fill="url(#ccGloss)" />
            </Svg>
            <View style={[styles.topEdge, dark && styles.topEdgeDark]} />
            <View style={[styles.bottomEdge, dark && styles.bottomEdgeDark]} />
        </View>
    );
}

export default function GlassView({ style, intensity = 16, gloss = true, children, ...rest }: GlassViewProps) {
    const { isDark } = useTheme();
    const flat = (StyleSheet.flatten(style) ?? {}) as ViewStyle;
    const fill = flat.backgroundColor ?? (isDark ? 'rgba(255, 250, 240, 0.07)' : 'rgba(255, 255, 255, 0.22)');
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
    bottomEdge: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 1,
        backgroundColor: 'rgba(255, 255, 255, 0.22)',
    },
    topEdgeDark: { backgroundColor: 'rgba(255, 250, 240, 0.20)' },
    bottomEdgeDark: { backgroundColor: 'rgba(255, 250, 240, 0.07)' },
});
