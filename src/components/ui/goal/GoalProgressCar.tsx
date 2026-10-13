import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Progress from '@components/v4/Progress';
import MorphText from '@components/v4/MorphText';
import { T, V4 } from '@/constants/v4';

interface Props {
    rate: number;
    label?: string;
}

/**
 * 목표 도달률. 예전엔 트랙 위로 픽셀 자동차가 달렸는데,
 * v4 에서는 빨강에서 산호로 번지는 바 하나로 줄였다 — 숫자가 주인공이다.
 */
export default function GoalProgressCar({ rate, label = '목표 도달률' }: Props) {
    const pct = Math.min(Math.max(Math.round(rate ?? 0), 0), 100);

    return (
        <View style={styles.wrap}>
            <View style={styles.headRow}>
                <Text style={styles.label}>{label}</Text>
                <MorphText value={`${pct}%`} style={styles.pct} stagger={30} />
            </View>
            <Progress percent={pct} height={8} />
        </View>
    );
}

const styles = StyleSheet.create({
    wrap: { marginTop: 4 },
    headRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
    label: { ...T.caption, color: V4.ink3 },
    pct: { ...T.h, color: V4.ink },
});
