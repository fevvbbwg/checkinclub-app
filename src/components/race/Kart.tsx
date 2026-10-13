import React, { useEffect } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import {
    Blur,
    Canvas,
    Circle,
    Group,
    LinearGradient,
    Oval,
    Path,
    Rect,
    vec,
} from '@shopify/react-native-skia';
import {
    Easing,
    useDerivedValue,
    useSharedValue,
    withDelay,
    withRepeat,
    withSequence,
    withTiming,
} from 'react-native-reanimated';
import Supervisor from '@components/supervisor/Supervisor';
import type { SupervisorConfig } from '@components/supervisor/config';

const W = 160;
const H = 92;
const TIRE = '#26262B';

/**
 * 레이싱 카트 — 옆에서 본 모습, 오른쪽으로 달린다.
 * 캐릭터는 차체 뒤에 앉고, 차체가 하반신을 가린다. 그래서 캐릭터가 '타고' 있는 걸로 읽힌다.
 * 바퀴 살이 돌고, 차체는 노면을 타고 살짝 들썩이고, 꽁무니로 속도선이 흐른다.
 */
export default function Kart({
    driver,
    width = 150,
    body = '#F0283C',
    number,
    delay = 0,
    still = false,
    style,
}: {
    driver: SupervisorConfig;
    width?: number;
    /** 차체 색 */
    body?: string;
    /** 차체 옆 체커 스티커 대신 숫자 원을 둘지 — 지금은 원 색만 바꾼다 */
    number?: string;
    delay?: number;
    still?: boolean;
    style?: StyleProp<ViewStyle>;
}) {
    const k = width / W;
    const spin = useSharedValue(0);
    const bump = useSharedValue(0);
    const flow = useSharedValue(0);

    useEffect(() => {
        if (still) return;
        spin.value = withRepeat(withTiming(1, { duration: 420, easing: Easing.linear }), -1, false);
        flow.value = withRepeat(withTiming(1, { duration: 520, easing: Easing.linear }), -1, false);
        bump.value = withDelay(
            delay,
            withRepeat(
                withSequence(
                    withTiming(-1.6, { duration: 180, easing: Easing.out(Easing.quad) }),
                    withTiming(0, { duration: 220, easing: Easing.in(Easing.quad) }),
                    withTiming(0, { duration: 260 }),
                ),
                -1,
                false,
            ),
        );
    }, [still, spin, flow, bump, delay]);

    const wheelSpin = useDerivedValue(() => [{ rotate: spin.value * Math.PI * 2 }]);
    const bodyLift = useDerivedValue(() => [{ translateY: bump.value }]);
    const lines = useDerivedValue(() => [{ translateX: -flow.value * 22 }]);
    const linesOpacity = useDerivedValue(() => 0.25 + 0.35 * (1 - flow.value));

    const driverSize = width * 0.62;

    return (
        <View style={[{ width, height: (H + 34) * k }, style]}>
            {/* 캐릭터 — 차체 뒤 운전석 자리. 몸을 앞으로 살짝 기울인다 */}
            <View style={[styles.driver, { width: driverSize, left: width * 0.2, top: 0 }]}>
                <Supervisor config={driver} size={driverSize} mood="happy" glow={0.4} interactive={false} still={still} />
            </View>

            <Canvas style={[styles.kart, { width, height: H * k, top: 34 * k }]}>
                <Group transform={[{ scale: k }]}>
                    {/* 바닥 그림자 */}
                    <Oval x={20} y={78} width={126} height={10} color="#000000" opacity={0.16}>
                        <Blur blur={4} />
                    </Oval>

                    {/* 속도선 — 꽁무니 뒤로 흘러간다 */}
                    <Group transform={lines} opacity={linesOpacity}>
                        <Rect x={-6} y={40} width={20} height={3} color="#C9C9D1" />
                        <Rect x={-14} y={52} width={26} height={3} color="#C9C9D1" />
                        <Rect x={-2} y={62} width={14} height={3} color="#C9C9D1" />
                    </Group>

                    <Group transform={bodyLift}>
                        {/* 뒷날개 */}
                        <Path path="M14 30 L30 30 L32 44 L20 44 Z" color={mixDark(body)} />
                        <Rect x={10} y={26} width={26} height={6} color={TIRE} />

                        {/* 차체 — 위가 밝고 아래가 깊은 둥근 덩어리 */}
                        <Path path="M18 54 Q16 38 40 36 L104 36 Q128 36 146 46 Q156 52 154 60 Q152 66 142 66 L28 66 Q18 66 18 54 Z">
                            <LinearGradient start={vec(0, 34)} end={vec(0, 68)} colors={[mixLight(body), body, mixDark(body)]} positions={[0, 0.45, 1]} />
                        </Path>
                        {/* 위쪽 반사광 줄 */}
                        <Path path="M40 40 L104 40 Q122 40 136 46" style="stroke" strokeWidth={3} strokeCap="round" color="#FFFFFF" opacity={0.45} />
                        {/* 옆구리 흰 줄 + 체커 스티커 */}
                        <Rect x={30} y={52} width={96} height={5} color="#FFFFFF" opacity={0.9} />
                        <Checker x={92} y={41} cell={4} cols={4} rows={2} />
                        {/* 번호 원 */}
                        <Circle cx={60} cy={47} r={7} color="#FFFFFF" />
                        <Circle cx={60} cy={47} r={4} color={number ?? '#26262B'} />
                        {/* 앞코 범퍼 */}
                        <Path path="M146 56 L160 58 L158 64 L144 64 Z" color={TIRE} />
                    </Group>

                    {/* 바퀴 — 고무 + 휠 + 도는 살 */}
                    {[42, 126].map((cx, i) => (
                        <Group key={cx}>
                            <Circle cx={cx} cy={70} r={14} color={TIRE} />
                            <Circle cx={cx} cy={70} r={7} color="#8A8A93" />
                            <Group origin={vec(cx, 70)} transform={wheelSpin}>
                                <Rect x={cx - 1} y={63} width={2} height={14} color="#E9E9EE" />
                                <Rect x={cx - 7} y={69} width={14} height={2} color="#E9E9EE" />
                            </Group>
                            <Circle cx={cx - 4} cy={65} r={2.4} color="#FFFFFF" opacity={0.35} />
                        </Group>
                    ))}
                </Group>
            </Canvas>
        </View>
    );
}

function Checker({ x, y, cell, cols, rows }: { x: number; y: number; cell: number; cols: number; rows: number }) {
    const out = [];
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            out.push(
                <Rect key={`${r}-${c}`} x={x + c * cell} y={y + r * cell} width={cell} height={cell} color={(r + c) % 2 ? '#FFFFFF' : TIRE} />,
            );
        }
    }
    return <>{out}</>;
}

function shift(hex: string, to: number, t: number) {
    const n = parseInt(hex.slice(1), 16);
    const ch = (s: number) => Math.round(((n >> s) & 255) * (1 - t) + to * t);
    return `#${((1 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).slice(1)}`;
}
const mixLight = (c: string) => shift(c, 255, 0.35);
const mixDark = (c: string) => shift(c, 0, 0.28);

const styles = StyleSheet.create({
    driver: { position: 'absolute' },
    kart: { position: 'absolute', left: 0 },
});
