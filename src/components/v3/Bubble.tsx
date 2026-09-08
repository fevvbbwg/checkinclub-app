import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import GlassView from '@components/common/GlassView';
import { R, Type, V3, V3Glass } from '@/constants/v3';

/** 캐릭터 말풍선. v3 에서 유리를 남겨두는 세 자리 중 하나. */
export default function Bubble({
    text,
    onNavy = false,
    style,
}: {
    text: string;
    onNavy?: boolean;
    style?: ViewStyle;
}) {
    const g = onNavy ? V3Glass.onNavy : V3Glass.light;
    const fg = onNavy ? V3.onNavy : V3.ink2;

    return (
        <View style={style}>
            <GlassView
                intensity={g.intensity}
                style={[styles.bubble, { backgroundColor: g.fill, borderColor: g.border }]}
            >
                <Text style={[styles.text, { color: fg }]}>{text}</Text>
            </GlassView>
            <View style={[styles.tail, { backgroundColor: g.fill, borderColor: g.border }]} />
        </View>
    );
}

const styles = StyleSheet.create({
    bubble: {
        borderRadius: R.md,
        borderWidth: 1,
        paddingHorizontal: 12,
        paddingVertical: 8,
    },
    text: { ...Type.smallM },
    tail: {
        position: 'absolute',
        bottom: -4,
        left: 22,
        width: 10,
        height: 10,
        borderRightWidth: 1,
        borderBottomWidth: 1,
        transform: [{ rotate: '45deg' }],
    },
});
