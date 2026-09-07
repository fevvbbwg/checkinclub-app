import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';

const SEG_W = 7;
const SEG_GAP = 2;

interface SegmentProgressProps {
    percent: number;
    color?: string;
    height?: number;
    style?: ViewStyle;
}

export default function SegmentProgress({
    percent,
    color = '#FF3048',
    height = 11,
    style,
}: SegmentProgressProps) {
    const clamped = Math.max(0, Math.min(percent, 100));
    const inner = height - 6;

    return (
        <View style={[styles.track, { height, borderRadius: height / 2 + 1 }, style]}>
            <View style={[styles.fill, { height: inner, width: `${clamped}%` }]}>
                {Array.from({ length: 60 }).map((_, i) => (
                    <View
                        key={i}
                        style={{ width: SEG_W, height: inner, marginRight: SEG_GAP, backgroundColor: color }}
                    />
                ))}
            </View>
        </View>
    );
}

interface SegmentMaskProps {
    segments?: number;
    gap?: number;
    color?: string;
}

export function SegmentMask({ segments = 18, gap = 3, color = 'rgba(249, 242, 228, 0.92)' }: SegmentMaskProps) {
    return (
        <View style={[StyleSheet.absoluteFill, styles.mask]} pointerEvents="none">
            {Array.from({ length: segments - 1 }).map((_, i) => (
                <View key={i} style={styles.maskCell}>
                    <View style={{ width: gap, height: '100%', backgroundColor: color }} />
                </View>
            ))}
            <View style={styles.maskCell} />
        </View>
    );
}

const styles = StyleSheet.create({
    track: {
        padding: 3,
        backgroundColor: 'rgba(120, 104, 78, 0.15)',
        overflow: 'hidden',
    },
    fill: {
        flexDirection: 'row',
        overflow: 'hidden',
    },
    mask: {
        flexDirection: 'row',
    },
    maskCell: {
        flex: 1,
        alignItems: 'flex-end',
    },
});
