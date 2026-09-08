import React, { useEffect, useState } from 'react';
import { LayoutChangeEvent, StyleSheet, Text, TouchableOpacity, View, ViewStyle } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import GlassView from '@components/common/GlassView';
import { R, Type, V3, V3Glass, V3Shadow } from '@/constants/v3';

const PAD = 4;

/**
 * 네이비 헤더 바로 아래에 놓는 세그먼트 탭.
 * 활성 표시는 칸마다 켜고 끄는 게 아니라 레드 알약 하나가 미끄러져 이동한다.
 */
export default function SegmentTabs({
    tabs,
    active,
    onChange,
    style,
}: {
    tabs: string[];
    active: number;
    onChange: (i: number) => void;
    style?: ViewStyle;
}) {
    const [width, setWidth] = useState(0);
    const seg = width > 0 ? (width - PAD * 2) / tabs.length : 0;
    const x = useSharedValue(0);

    useEffect(() => {
        if (seg <= 0) return;
        x.value = withTiming(active * seg, { duration: 260, easing: Easing.out(Easing.cubic) });
    }, [active, seg, x]);

    const pill = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));

    const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);

    return (
        <GlassView intensity={V3Glass.card.intensity} style={[styles.wrap, style] as any} onLayout={onLayout}>
            {seg > 0 && (
                <Animated.View
                    pointerEvents="none"
                    style={[styles.pill, { width: seg, left: PAD }, pill]}
                />
            )}
            {tabs.map((t, i) => {
                const on = i === active;
                return (
                    <TouchableOpacity
                        key={t}
                        style={styles.tab}
                        onPress={() => onChange(i)}
                        activeOpacity={0.8}
                    >
                        <Text style={[styles.text, on && styles.textOn]} numberOfLines={1}>{t}</Text>
                    </TouchableOpacity>
                );
            })}
        </GlassView>
    );
}

const styles = StyleSheet.create({
    wrap: {
        flexDirection: 'row',
        backgroundColor: V3Glass.card.fill,
        borderRadius: R.card,
        borderWidth: 1,
        borderColor: V3Glass.card.border,
        padding: PAD,
        ...V3Shadow.card,
    },
    pill: {
        position: 'absolute',
        top: PAD,
        bottom: PAD,
        backgroundColor: V3.red,
        borderRadius: 14,
    },
    tab: { flex: 1, height: 40, alignItems: 'center', justifyContent: 'center' },
    text: { ...Type.pixel, color: V3.ink3 },
    textOn: { color: V3.onNavy },
});
