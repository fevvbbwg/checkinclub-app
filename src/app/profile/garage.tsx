import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import dashboardService from '@services/dashboardService';
import Screen from '@components/v4/Screen';
import Card from '@components/v4/Card';
import Press from '@components/v4/Press';
import Button from '@components/v4/Button';
import Progress from '@components/v4/Progress';
import Kart from '@components/race/Kart';
import { clampLevel } from '@components/race/carShapes';
import { VEHICLE_LEVELS } from '@/constants/vehicle';
import { useSupervisor } from '@/context/SupervisorContext';
import { R4, T, V4 } from '@/constants/v4';

const num = (n: number) => n.toLocaleString('ko-KR');

export default function GarageScreen() {
    const { supervisor } = useSupervisor();
    const [state, setState] = useState<'loading' | 'error' | 'ready'>('loading');
    const [level, setLevel] = useState(1);
    const [exp, setExp] = useState(0);
    const [picked, setPicked] = useState(1);

    const load = useCallback(async () => {
        setState('loading');
        try {
            const d = await dashboardService.getDashboard();
            const lv = clampLevel(d.vehicleLevel);
            setLevel(lv);
            setPicked(lv);
            setExp(d.exp ?? 0);
            setState('ready');
        } catch {
            setState('error');
        }
    }, []);

    useEffect(() => { load(); }, [load]);

    if (state !== 'ready') {
        return (
            <Screen showBack title="내 차고">
                {state === 'loading' ? (
                    <ActivityIndicator color={V4.red} style={styles.spinner} />
                ) : (
                    <Card padding={20} style={styles.failed}>
                        <Text style={styles.failedText}>차고를 불러오지 못했어요. 연결을 확인하고 다시 시도해 주세요.</Text>
                        <Button label="다시 시도" onPress={load} />
                    </Card>
                )}
            </Screen>
        );
    }

    const car = VEHICLE_LEVELS[picked - 1];
    const owned = picked <= level;
    const current = VEHICLE_LEVELS[level - 1];
    const next = VEHICLE_LEVELS[level];
    const percent = next ? ((exp - current.requiredExp) / (next.requiredExp - current.requiredExp)) * 100 : 100;
    const left = next ? Math.max(0, next.requiredExp - exp) : 0;
    const status = picked === level ? '지금 타는 차' : owned ? '지나온 차' : `${num(car.requiredExp)} EXP에 열려요`;

    return (
        <Screen showBack title="내 차고">
            <Animated.View entering={FadeInDown.springify().damping(18)}>
                <Card padding={20} style={styles.hero}>
                    <Animated.View key={picked} entering={FadeIn.duration(180)}>
                        <Kart driver={supervisor} level={picked} width={240} locked={!owned} />
                    </Animated.View>
                    <View style={[styles.lv, !owned && styles.lvLocked]}>
                        {!owned && <Ionicons name="lock-closed" size={11} color={V4.ink2} />}
                        <Text style={[styles.lvText, !owned && styles.lvTextLocked]}>LV {picked}</Text>
                    </View>
                    <Text style={styles.name}>{car.name}</Text>
                    <Text style={styles.status}>{status}</Text>
                </Card>
            </Animated.View>

            <Animated.View entering={FadeInDown.delay(70).springify().damping(18)}>
                <Card padding={18}>
                    <View style={styles.row}>
                        <Text style={styles.rowTitle}>{next ? '다음 진화까지' : '가장 높은 단계예요'}</Text>
                        {!!next && <Text style={styles.rowValue}>{num(left)} EXP</Text>}
                    </View>
                    <Progress percent={percent} height={8} delay={200} style={styles.bar} />
                    <View style={styles.row}>
                        <Text style={styles.small}>{current.name}</Text>
                        <Text style={styles.small}>{next ? next.name : `누적 ${num(exp)} EXP`}</Text>
                    </View>
                </Card>
            </Animated.View>

            <Animated.View entering={FadeInDown.delay(140).springify().damping(18)}>
                <Card padding={12} style={styles.grid}>
                    {VEHICLE_LEVELS.map((v) => {
                        const on = v.level === picked;
                        return (
                            <Press
                                key={v.level}
                                scale={0.92}
                                onPress={() => setPicked(v.level)}
                                style={styles.cell}
                                accessibilityLabel={`LV ${v.level} ${v.name}${v.level > level ? ', 잠김' : ''}`}
                            >
                                <View style={[styles.tile, on && styles.tileOn]}>
                                    <Kart level={v.level} width={50} still locked={v.level > level} />
                                </View>
                                <Text style={[styles.cellLabel, on && styles.cellLabelOn]}>LV {v.level}</Text>
                            </Press>
                        );
                    })}
                </Card>
            </Animated.View>
        </Screen>
    );
}

const styles = StyleSheet.create({
    spinner: { marginTop: 80 },
    failed: { gap: 14 },
    failedText: { ...T.body, color: V4.ink2 },
    hero: { alignItems: 'center' },
    lv: {
        flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 12,
        backgroundColor: V4.red, borderRadius: R4.full, paddingHorizontal: 11, paddingVertical: 4,
    },
    lvLocked: { backgroundColor: V4.surface2 },
    lvText: { ...T.caption, color: V4.onRed },
    lvTextLocked: { color: V4.ink2 },
    name: { ...T.title, color: V4.ink, marginTop: 8 },
    status: { ...T.small, color: V4.ink3, marginTop: 2 },
    row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
    rowTitle: { ...T.bodyB, color: V4.ink },
    rowValue: { ...T.bodyB, color: V4.red, fontVariant: ['tabular-nums'] },
    bar: { marginVertical: 10 },
    small: { ...T.small, color: V4.ink3 },
    grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 10 },
    cell: { width: '20%', alignItems: 'center', gap: 4 },
    tile: {
        width: 58, height: 46, borderRadius: 14, borderCurve: 'continuous',
        alignItems: 'center', justifyContent: 'center', backgroundColor: V4.surface2,
    },
    tileOn: { backgroundColor: V4.redSoft },
    cellLabel: { ...T.caption, fontSize: 10.5, color: V4.ink3 },
    cellLabelOn: { color: V4.red },
});
