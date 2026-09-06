import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import PixelIcon from '@components/pixel/PixelIcon';

interface Props {
    rate: number;
    label?: string;
}

export default function GoalProgressCar({ rate, label = '목표 도달률' }: Props) {
    const pct = Math.min(Math.max(Math.round(rate ?? 0), 0), 100);

    return (
        <View style={styles.wrap}>
            <View style={styles.headRow}>
                <Text style={styles.label}>{label}</Text>
                <Text style={styles.pct}>
                    {pct}
                    <Text style={styles.pctUnit}>%</Text>
                </Text>
            </View>

            <View style={styles.track}>
                <View style={styles.trackBg} />
                <View style={[styles.fill, { width: `${pct}%` }]} />
                <View style={[styles.carWrap, { left: `${pct}%` }]}>
                    <PixelIcon name="car" size={28} />
                </View>
                <View style={styles.flag}>
                    <PixelIcon name="flag" size={16} />
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    wrap: { marginTop: 4 },
    headRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 7 },
    label: { fontSize: 12, color: '#9A8BB5', fontFamily: 'Maru' },
    pct: { fontSize: 22, color: '#FF3048', fontFamily: 'Pretendard-SemiBold', lineHeight: 24 },
    pctUnit: { fontSize: 13, fontFamily: 'Maru' },
    track: { height: 34, justifyContent: 'center' },
    trackBg: { position: 'absolute', left: 0, right: 0, top: 20, height: 9, borderRadius: 999, backgroundColor: '#F1E4EC' },
    fill: { position: 'absolute', left: 0, top: 20, height: 9, borderRadius: 999, backgroundColor: '#FF3048' },
    carWrap: { position: 'absolute', top: 4, marginLeft: -14 },
    flag: { position: 'absolute', right: -2, top: 9 },
});
