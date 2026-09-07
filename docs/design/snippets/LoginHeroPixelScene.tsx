/**
 * LoginHeroPixelScene
 *
 * 로그인 화면에 쓰던 픽셀 도시 씬. 캐릭터 3인 + 자동차 + 트로피 깃발이
 * 각자 다른 주기로 둥실거리고, 반짝임이 깜빡입니다.
 */

import React, { useEffect } from 'react';
import { View } from 'react-native';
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

const PAL: Record<string, string> = {
    w: '#FFFFFF', o: '#4A4239', e: '#3A342D', m: '#E0466E', B: '#FF9DBA',
    p: '#FF85AC', h: '#FFFFFF', r: '#FF4D7D', d: '#D8355F', b: '#CDEBF5',
    y: '#FFF0C0', k: '#2B2520', P: '#4A4239', G: '#FFC23C', D: '#E0A020',
    q: '#5B8DEF', Q: '#3D6FD1', R: '#FF3B5C', v: '#FFFFFF',
};

type R = { x: number; y: number; w: number; h: number; f: string };

const HEAD = ['.oooooooo.', 'owwwwwwwwo', 'BwkkwwkkwB', 'owwwwwwwwo', 'owBwmmwBwo', 'owwwwwwwwo', '.oooooooo.'];
const HAT = ['....QQ....', '...QQQQ...', '..QQQQQQ..', '.QQQQQQQQ.', 'QQQQQQQQQQ'];
const LBODY = ['..qqqqqqqq.h', '.qqqqqqqqqp.', '.qqqqqqqqqq.', '.qqqqqqqqqq.', '..qq....qq..', '..q......q..'];
const CBODY = ['h..........h', '.p........p.', '..pppppppp..', '..pbbbbbbp..', '..pppppppp..'];
const RBODY = ['h..pppppp..h', '.p.pppppp.p.', '..pppppppp..', '..pp....pp..', '..p......p..'];
const CAR = ['....bbbbbbbbbbbb....', '...rbbbbbbbbbbbbr...', '..rrrrrrrrrrrrrrrr..', '.rrrrrrrrrrrrrrrrrr.', 'ryrrrrrrhhhhrrrrrryr', 'rrrrrrrrhhhhrrrrrrrr', 'drrrrrrrrrrrrrrrrrrd', '.dddddddddddddddddd.', '..kkk........kkk....', '..kk..........kk....'];
const TROPHY = ['.G....G.', '.GGGGGG.', '.GGGGGG.', '..GGGG..', '...GG...', '..DDDD..'];
const CHECK = ['......v', '....vv.', '...vv..', 'v.vv...', 'vvv....', '.v.....'];

function stamp(out: R[], map: string[], ox: number, oy: number) {
    for (let y = 0; y < map.length; y++) {
        const row = map[y];
        for (let x = 0; x < row.length; x++) {
            const ch = row[x];
            if (ch === '.' || ch === ' ') continue;
            out.push({ x: ox + x, y: oy + y, w: 1, h: 1, f: PAL[ch] ?? '#000' });
        }
    }
}

const CITY: [number, number, number, string][] = [
    [2, 13, 22, '#E3D8C2'], [16, 9, 30, '#E3D8C2'], [26, 14, 18, '#D2C5AA'], [42, 9, 28, '#E3D8C2'],
    [52, 12, 14, '#E3D8C2'], [65, 9, 30, '#E3D8C2'], [75, 13, 20, '#D2C5AA'], [89, 9, 26, '#E3D8C2'],
];
const WIN = '#C0B7A4';
const BASE = 42;

function buildCity(): R[] {
    const out: R[] = [];
    for (const [x, w, top, col] of CITY) {
        out.push({ x, y: top, w, h: BASE - top, f: col });
        for (let wy = top + 2; wy < BASE - 1; wy += 3) {
            for (let wx = x + 1; wx < x + w - 1; wx += 2) {
                if ((wx + wy) % 7 === 0) continue;
                out.push({ x: wx, y: wy, w: 1, h: 1.4, f: WIN });
            }
        }
    }
    out.push({ x: 0, y: BASE, w: 100, h: 3, f: '#E3D8C2' });
    return out;
}

function buildLeft(): R[] { const o: R[] = []; stamp(o, HAT, 1, 0); stamp(o, HEAD, 1, 4); stamp(o, LBODY, 0, 11); return o; }
function buildCenter(): R[] { const o: R[] = []; stamp(o, HEAD, 5, 0); stamp(o, CBODY, 4, 7); stamp(o, CAR, 0, 15); return o; }
function buildRight(): R[] {
    const o: R[] = [];
    stamp(o, TROPHY, 5, 0);
    o.push({ x: 13, y: 4, w: 1.4, h: 22, f: PAL.P });
    const pen = [10, 10, 9, 7, 5, 3];
    pen.forEach((L, i) => o.push({ x: 13 - L, y: 6 + i, w: L, h: 1, f: PAL.R }));
    o.push({ x: 7, y: 8, w: 2, h: 2, f: '#FFFFFF' });
    stamp(o, HEAD, 1, 12);
    stamp(o, RBODY, 0, 19);
    return o;
}
function buildBubble(): R[] {
    const o: R[] = [];
    o.push({ x: 0, y: 0, w: 9, h: 7, f: PAL.G });
    o.push({ x: 1, y: 7, w: 2, h: 2, f: PAL.G });
    stamp(o, CHECK, 1, 1);
    return o;
}

function Pixels({ rects, gw, gh, cell }: { rects: R[]; gw: number; gh: number; cell: number }) {
    return (
        <Svg width={gw * cell} height={gh * cell} viewBox={`0 0 ${gw} ${gh}`}>
            {rects.map((r, i) => (
                <Rect key={i} x={r.x} y={r.y} width={r.w + 0.05} height={r.h + 0.05} fill={r.f} />
            ))}
        </Svg>
    );
}

const SPARKS: [number, number, string, number][] = [
    [20, 11, '#7FB0F0', 0], [34, 7, '#FFD34D', 200], [58, 8, '#7FB0F0', 400],
    [66, 12, '#FF8AA3', 150], [31, 30, '#FFD34D', 500], [9, 16, '#7FB0F0', 300], [97, 30, '#7FB0F0', 100],
];

function Spark({ x, y, color, delay, cell }: { x: number; y: number; color: string; delay: number; cell: number }) {
    const v = useSharedValue(0);
    useEffect(() => { v.value = withDelay(delay, withRepeat(withTiming(1, { duration: 900, easing: Easing.inOut(Easing.quad) }), -1, true)); }, []);
    const st = useAnimatedStyle(() => ({ opacity: 0.2 + 0.7 * v.value, transform: [{ scale: 0.6 + 0.6 * v.value }] }));
    return (
        <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: x * cell, top: y * cell }, st]}>
            <Svg width={3 * cell} height={3 * cell} viewBox="0 0 3 3">
                <Rect x={1} y={0} width={1.05} height={1.05} fill={color} />
                <Rect x={0} y={1} width={1.05} height={1.05} fill={color} />
                <Rect x={2} y={1} width={1.05} height={1.05} fill={color} />
                <Rect x={1} y={2} width={1.05} height={1.05} fill={color} />
            </Svg>
        </Animated.View>
    );
}

function jump(amount: number, dur: number) {
    return withRepeat(withSequence(
        withTiming(-amount, { duration: dur, easing: Easing.out(Easing.quad) }),
        withTiming(0, { duration: dur, easing: Easing.in(Easing.quad) }),
    ), -1, false);
}

export default function LoginHeroPixelScene({ width = 360 }: { width?: number }) {
    const cell = width / 100;
    const gh = 50;

    const lY = useSharedValue(0);
    const lR = useSharedValue(0);
    const cY = useSharedValue(0);
    const rY = useSharedValue(0);
    const rR = useSharedValue(0);
    const bub = useSharedValue(0);

    useEffect(() => {
        lY.value = jump(7, 260);
        lR.value = withRepeat(withSequence(withTiming(-5, { duration: 360 }), withTiming(5, { duration: 360 })), -1, true);
        cY.value = withRepeat(withSequence(withTiming(-5, { duration: 520, easing: Easing.inOut(Easing.quad) }), withTiming(0, { duration: 520, easing: Easing.inOut(Easing.quad) })), -1, false);
        rY.value = withDelay(140, jump(7, 250));
        rR.value = withRepeat(withSequence(withTiming(4, { duration: 320 }), withTiming(-4, { duration: 320 })), -1, true);
        bub.value = withRepeat(withSequence(withTiming(1, { duration: 600, easing: Easing.out(Easing.quad) }), withTiming(0.7, { duration: 600 })), -1, true);
    }, []);

    const leftStyle = useAnimatedStyle(() => ({ transform: [{ translateY: lY.value }, { rotate: `${lR.value}deg` }] }));
    const centerStyle = useAnimatedStyle(() => ({ transform: [{ translateY: cY.value }] }));
    const rightStyle = useAnimatedStyle(() => ({ transform: [{ translateY: rY.value }, { rotate: `${rR.value}deg` }] }));
    const bubStyle = useAnimatedStyle(() => ({ transform: [{ scale: 0.85 + 0.2 * bub.value }] }));

    const place = (px: number, py: number) => ({ position: 'absolute' as const, left: px * cell, top: py * cell });

    return (
        <View style={{ width, height: gh * cell }}>
            <View style={{ position: 'absolute', left: 0, top: 0 }}>
                <Pixels rects={buildCity()} gw={100} gh={gh} cell={cell} />
            </View>

            {SPARKS.map((s, i) => <Spark key={i} x={s[0]} y={s[1]} color={s[2]} delay={s[3]} cell={cell} />)}

            <Animated.View style={[place(6, 18), leftStyle]}>
                <Pixels rects={buildLeft()} gw={12} gh={18} cell={cell} />
            </Animated.View>
            <Animated.View style={[place(20, 15), bubStyle]}>
                <Pixels rects={buildBubble()} gw={11} gh={9} cell={cell} />
            </Animated.View>

            <Animated.View style={[place(39, 14), centerStyle]}>
                <Pixels rects={buildCenter()} gw={20} gh={26} cell={cell} />
            </Animated.View>

            <Animated.View style={[place(72, 11), rightStyle]}>
                <Pixels rects={buildRight()} gw={18} gh={31} cell={cell} />
            </Animated.View>
        </View>
    );
}
