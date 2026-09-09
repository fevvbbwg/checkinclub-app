import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Bar from '@components/v3/Bar';
import { Type, V3 } from '@/constants/v3';

interface Props {
    rate: number;
    label?: string;
}

/**
 * 목표 도달률. 트랙 · 자동차 · 체커는 v3 Bar 가 그린다.
 * 예전엔 자체 트랙을 그렸는데 자동차와 깃발이 양 끝에서 잘려 나갔다.
 */
export default function GoalProgressCar({ rate, label = '목표 도달률' }: Props) {
    const pct = Math.min(Math.max(Math.round(rate ?? 0), 0), 100);

    return (
        <View style={styles.wrap}>
            <View style={styles.headRow}>
                <Text style={styles.label}>{label}</Text>
                <Text style={styles.pct}>{pct}%</Text>
            </View>
            <Bar percent={pct} racer />
        </View>
    );
}

const styles = StyleSheet.create({
    wrap: { marginTop: 4 },
    headRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
    label: { ...Type.bodyB, color: V3.navy700 },
    pct: { ...Type.num, color: V3.red },
});
