import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { Canvas, Group, Rect, RoundedRect } from '@shopify/react-native-skia';
import { Easing, useDerivedValue, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import Kart from './Kart';
import CheckerFlag from './CheckerFlag';
import { RACERS } from '@components/supervisor/config';

/**
 * 로그인 전 화면의 레이스 장면 — 트랙 위를 카트 셋이 엎치락뒤치락 달리고,
 * 오른쪽 끝 결승선에 체커 깃발이 펄럭인다. 가운데 점선이 흘러가서 멈춰 있어도 달리는 걸로 보인다.
 */
export default function RaceHero({ width = 340 }: { width?: number }) {
    const h = width * 0.62;
    const roadTop = h * 0.56;
    const roadH = h * 0.36;
    const flow = useSharedValue(0);

    useEffect(() => {
        flow.value = withRepeat(withTiming(1, { duration: 420, easing: Easing.linear }), -1, false);
    }, [flow]);

    const dash = useDerivedValue(() => [{ translateX: -flow.value * 36 }]);

    const kartW = width * 0.4;

    return (
        <View style={{ width, height: h }}>
            {/* 트랙 */}
            <Canvas style={[StyleSheet.absoluteFill, { top: roadTop, height: roadH + 8 }]}>
                <RoundedRect x={0} y={0} width={width} height={roadH} r={roadH / 2} color="#EDEDF0" />
                {/* 연석 — 빨강 흰색이 번갈아 가는 줄 */}
                {Array.from({ length: Math.ceil(width / 18) }).map((_, i) => (
                    <Rect key={i} x={i * 18} y={roadH - 4} width={18} height={4} color={i % 2 ? '#FFFFFF' : '#F0283C'} opacity={0.85} />
                ))}
                <Group transform={dash}>
                    {Array.from({ length: Math.ceil(width / 36) + 2 }).map((_, i) => (
                        <Rect key={i} x={i * 36} y={roadH / 2 - 2} width={18} height={4} color="#FFFFFF" />
                    ))}
                </Group>
                {/* 결승선 — 노면에 깔린 체커 줄 */}
                {Array.from({ length: Math.ceil(roadH / 8) }).map((_, r) =>
                    [0, 1].map((c) => (
                        <Rect key={`${r}-${c}`} x={width - 46 + c * 8} y={r * 8} width={8} height={8} color={(r + c) % 2 ? '#FFFFFF' : '#26262B'} />
                    )),
                )}
            </Canvas>

            <CheckerFlag size={62} style={styles.flag} />

            {/* 뒤 줄 카트가 먼저, 앞 줄 카트가 나중 — 겹치면 앞이 위로.
                차선마다 바퀴 밑이 노면 위 그 줄에 닿도록 위치를 잡는다 (바퀴 밑 = 카트 높이의 118/126) */}
            {LANES.map((l, i) => {
                const w = kartW * l.scale;
                const wheelBottom = (118 / 160) * w;
                return (
                    <Kart
                        key={i}
                        driver={RACERS[l.racer]}
                        body={l.body}
                        number={l.number}
                        width={w}
                        delay={l.delay}
                        style={[styles.kart, { left: width * l.x, top: roadTop + roadH * l.lane - wheelBottom }]}
                    />
                );
            })}
        </View>
    );
}

const LANES = [
    { racer: 1, body: '#5AA9FF', number: '#5AA9FF', scale: 0.84, x: 0.02, lane: 0.32, delay: 140 },
    { racer: 2, body: '#FFB547', number: '#FF8A3D', scale: 0.92, x: 0.28, lane: 0.6, delay: 300 },
    { racer: 0, body: '#F0283C', number: '#26262B', scale: 1, x: 0.48, lane: 0.9, delay: 0 },
];

const styles = StyleSheet.create({
    kart: { position: 'absolute' },
    flag: { position: 'absolute', right: 2, top: 0 },
});
