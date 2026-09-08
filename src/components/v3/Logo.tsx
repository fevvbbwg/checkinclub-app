import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import PixelIcon from '@components/pixel/PixelIcon';
import { Type, V3 } from '@/constants/v3';

/** 픽셀 체커 깃발 + 워드마크. CheckIn 은 브랜드 레드, Club 은 놓인 자리의 색. */
export default function Logo({ size = 22, tint = V3.onNavy }: { size?: number; tint?: string }) {
    return (
        <View style={styles.row}>
            <PixelIcon name="flag" size={size} tint={V3.red} />
            <Text style={[styles.word, { fontSize: size, color: tint }]}>
                <Text style={{ color: V3.red }}>CheckIn</Text>Club
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    word: { ...Type.num, letterSpacing: -0.4 },
});
