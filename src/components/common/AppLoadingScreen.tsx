import React, { useEffect, useState } from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withDelay,
    withRepeat,
    withSequence,
    withTiming,
} from 'react-native-reanimated';
import Svg, { Rect } from 'react-native-svg';
import GradientBackground from '@components/pixel/GradientBackground';
import GlassView from '@components/common/GlassView';

const { width: SW } = Dimensions.get('window');

const PAL: Record<string, string> = {
    k: '#4A4239', w: '#FFFFFF', B: '#FF9DBA', p: '#FF3048', a: '#FF3048',
    e: '#3A342D', m: '#E0466E', h: '#FFFFFF', r: '#E0466E', g: '#6FD79A',
    c: '#3A342D', P: '#4A4239', G: '#FFC23C',
};

const BASE = [
    '.....rr.....',
    '.....gg.....',
    '...kkkkkk...',
    '..kwwwwwwk..',
    '.kBwwwwwwBk.',
    '.kwweeweewk.',
    '.kwwwwwwwwk.',
    '.kwBwmmwBwk.',
    '.kwwwwwwwwk.',
    '..kwwwwwwk..',
    '..kBBBBBBk..',
    '...pppppp...',
    'appphhppppa',
    '..pppppppp..',
];
const LEG_A = ['..pp..pp..', '.pp....p..', 'kk.....kk.'];
const LEG_B = ['..pp..pp..', '..p....pp.', '.kk....kk.'];

const RGW = 12;
const RGH = 18;

function stamp(out: any[], map: string[], ox: number, oy: number) {
    for (let y = 0; y < map.length; y++) {
        const row = map[y];
        for (let x = 0; x < row.length; x++) {
            const ch = row[x];
            if (ch === '.' || ch === ' ') continue;
            out.push({ x: ox + x, y: oy + y, f: PAL[ch] ?? '#000' });
        }
    }
}

function Runner({ legFrame, size }: { legFrame: number; size: number }) {
    const out: any[] = [];
    stamp(out, BASE, 0, 0);
    stamp(out, legFrame === 0 ? LEG_A : LEG_B, 1, 14);
    const h = (RGH / RGW) * size;
    return (
        <Svg width={size} height={h} viewBox={`0 0 ${RGW} ${RGH}`}>
            {out.map((r, i) => (
                <Rect key={i} x={r.x} y={r.y} width={1.04} height={1.04} fill={r.f} />
            ))}
        </Svg>
    );
}

function FinishFlag({ size }: { size: number }) {
    const out: any[] = [];
    out.push({ x: 4, y: 1, w: 1.2, h: 20, f: PAL.P });
    for (let col = 0; col < 4; col++) {
        for (let row = 0; row < 4; row++) {
            const dark = (col + row) % 2 === 0;
            out.push({ x: 5 + col * 2.2, y: 2 + row * 2.2, w: 2.2, h: 2.2, f: dark ? PAL.c : '#FFFFFF' });
        }
    }
    const h = (24 / 14) * size;
    return (
        <Svg width={size} height={h} viewBox="0 0 14 24">
            {out.map((r, i) => (
                <Rect key={i} x={r.x} y={r.y} width={(r.w ?? 1) + 0.04} height={(r.h ?? 1) + 0.04} fill={r.f} />
            ))}
        </Svg>
    );
}

const CONFETTI = [
    { x: 0.18, c: '#6FD79A', delay: 0 },
    { x: 0.34, c: '#7FB0F0', delay: 400 },
    { x: 0.52, c: '#FFD34D', delay: 200 },
    { x: 0.68, c: '#7FB0F0', delay: 600 },
    { x: 0.82, c: '#FF8AA3', delay: 100 },
];

function Confetti({ x, c, delay }: { x: number; c: string; delay: number }) {
    const t = useSharedValue(0);
    useEffect(() => {
        t.value = withDelay(delay, withRepeat(withTiming(1, { duration: 1800, easing: Easing.linear }), -1, false));
    }, []);
    const style = useAnimatedStyle(() => ({
        transform: [{ translateY: t.value * 120 }, { rotate: `${t.value * 360}deg` }],
        opacity: 1 - t.value,
    }));
    return <Animated.View style={[styles.confetti, { left: SW * x, backgroundColor: c }, style]} />;
}

export default function AppLoadingScreen() {
    const [legFrame, setLegFrame] = useState(0);

    const bob = useSharedValue(0);
    const tilt = useSharedValue(0);
    const dashX = useSharedValue(0);
    const sl = useSharedValue(0);
    const flag = useSharedValue(0);
    const prog = useSharedValue(0);
    const dust = useSharedValue(0);
    const d1 = useSharedValue(0.3);
    const d2 = useSharedValue(0.3);
    const d3 = useSharedValue(0.3);

    useEffect(() => {
        const id = setInterval(() => setLegFrame((f) => (f === 0 ? 1 : 0)), 130);

        bob.value = withRepeat(withSequence(
            withTiming(-7, { duration: 130, easing: Easing.out(Easing.quad) }),
            withTiming(0, { duration: 130, easing: Easing.in(Easing.quad) }),
        ), -1, false);
        tilt.value = withRepeat(withSequence(
            withTiming(-4, { duration: 260 }), withTiming(4, { duration: 260 }),
        ), -1, true);
        dashX.value = withRepeat(withTiming(-44, { duration: 480, easing: Easing.linear }), -1, false);
        sl.value = withRepeat(withTiming(1, { duration: 600, easing: Easing.linear }), -1, false);
        flag.value = withRepeat(withSequence(
            withTiming(1, { duration: 420 }), withTiming(0, { duration: 420 }),
        ), -1, true);
        prog.value = withRepeat(withTiming(1, { duration: 2200, easing: Easing.inOut(Easing.quad) }), -1, false);
        dust.value = withRepeat(withTiming(1, { duration: 460, easing: Easing.linear }), -1, false);

        const seq = withSequence(
            withTiming(1, { duration: 300 }), withTiming(0.3, { duration: 300 }), withTiming(0.3, { duration: 600 }),
        );
        d1.value = withRepeat(seq, -1);
        d2.value = withDelay(300, withRepeat(seq, -1));
        d3.value = withDelay(600, withRepeat(seq, -1));

        return () => clearInterval(id);
    }, []);

    const runnerStyle = useAnimatedStyle(() => ({ transform: [{ translateY: bob.value }, { rotate: `${tilt.value}deg` }] }));
    const dashStyle = useAnimatedStyle(() => ({ transform: [{ translateX: dashX.value }] }));
    const slStyle = useAnimatedStyle(() => ({ opacity: 0.2 + (1 - sl.value) * 0.7, transform: [{ translateX: -sl.value * 26 }] }));
    const flagStyle = useAnimatedStyle(() => ({ transform: [{ translateY: -flag.value * 4 }, { skewX: `${-3 + flag.value * 6}deg` }] }));
    const progStyle = useAnimatedStyle(() => ({ width: `${10 + prog.value * 90}%` }));
    const dustStyle = useAnimatedStyle(() => ({ opacity: 0.6 * (1 - dust.value), transform: [{ translateX: -dust.value * 26 }, { scale: 0.6 + dust.value }] }));
    const d1s = useAnimatedStyle(() => ({ opacity: d1.value }));
    const d2s = useAnimatedStyle(() => ({ opacity: d2.value }));
    const d3s = useAnimatedStyle(() => ({ opacity: d3.value }));

    return (
        <View style={styles.root}>
            <GradientBackground />

            <View style={styles.wordmark}>
                <Text style={styles.wmText}><Text style={{ color: '#FF3048' }}>CheckIn</Text>Club</Text>
            </View>

            <View style={styles.stage}>
                {CONFETTI.map((cf, i) => <Confetti key={i} {...cf} />)}

                <Animated.View style={[styles.flag, flagStyle]}>
                    <FinishFlag size={64} />
                </Animated.View>

                <View style={styles.runnerWrap}>
                    <Animated.View style={[styles.speedLines, slStyle]}>
                        <View style={[styles.sl, { width: 40, backgroundColor: '#FF3048AA' }]} />
                        <View style={[styles.sl, { width: 26, backgroundColor: '#FF884F88', marginLeft: 8 }]} />
                        <View style={[styles.sl, { width: 16, backgroundColor: '#7E54C988', marginLeft: 16 }]} />
                    </Animated.View>

                    <Animated.View style={runnerStyle}>
                        <Runner legFrame={legFrame} size={120} />
                    </Animated.View>
                    <Animated.View style={[styles.dust, dustStyle]} />
                </View>

                <View style={styles.road}>
                    <View style={styles.dashClip}>
                        <Animated.View style={[styles.dashRow, dashStyle]}>
                            {Array.from({ length: 22 }).map((_, i) => (
                                <View key={i} style={styles.dash} />
                            ))}
                        </Animated.View>
                    </View>
                </View>
            </View>

            <View style={styles.loadingRow}>
                <Text style={styles.loadingText}>결승선까지 달리는 중</Text>
                {[d1s, d2s, d3s].map((s, i) => (
                    <Animated.View key={i} style={[styles.dot, s]} />
                ))}
            </View>

            <GlassView style={styles.progTrack}>
                <Animated.View style={[styles.progFill, progStyle]} />
            </GlassView>
            <Text style={styles.subText}>당신의 멋진 여정을 준비하고 있어요!</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    root: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    wordmark: { position: 'absolute', top: '18%' },
    wmText: { fontSize: 24, fontFamily: 'Mona', color: '#2B2520' },

    stage: { width: SW, height: 200, justifyContent: 'flex-end', alignItems: 'center' },
    flag: { position: 'absolute', right: SW * 0.16, bottom: 44 },
    runnerWrap: { position: 'absolute', left: SW * 0.32, bottom: 38, alignItems: 'center', justifyContent: 'flex-end' },
    speedLines: { position: 'absolute', right: '100%', bottom: 26, gap: 6, alignItems: 'flex-end' },
    sl: { height: 4, borderRadius: 6 },
    dust: { position: 'absolute', bottom: 2, left: -6, width: 22, height: 8, borderRadius: 6, backgroundColor: '#E3D8C2' },

    road: { position: 'absolute', bottom: 30, left: 0, right: 0, height: 6, justifyContent: 'center', overflow: 'hidden' },
    dashClip: { overflow: 'hidden', height: 5 },
    dashRow: { flexDirection: 'row', alignItems: 'center' },
    dash: { width: 26, height: 4, borderRadius: 6, marginHorizontal: 9, backgroundColor: '#D2C5AA' },

    confetti: { position: 'absolute', top: 4, width: 7, height: 7, borderRadius: 6 },

    loadingRow: { flexDirection: 'row', alignItems: 'center', marginTop: 30, gap: 6 },
    loadingText: { fontFamily: 'Mona', fontSize: 12, color: '#635A50', marginRight: 2 },
    dot: { width: 7, height: 7, borderRadius: 6.5, backgroundColor: '#FF3048' },

    progTrack: { width: SW * 0.56, height: 8, borderRadius: 999, backgroundColor: 'rgba(255, 255, 255, 0.24)', marginTop: 22, overflow: 'hidden' },
    progFill: { height: '100%', borderRadius: 999, backgroundColor: '#FF3048' },
    subText: { fontSize: 12, fontFamily: 'Mona', color: '#7E7568', marginTop: 14 },
});
