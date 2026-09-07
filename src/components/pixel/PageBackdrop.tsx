import React, { useMemo } from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import Svg, { Rect } from 'react-native-svg';

const PAL: Record<string, string> = {
    k: '#2B2520', o: '#4A4239', P: '#4A4239',
    w: '#FFFFFF',
    p: '#FF85AC', B: '#FF9DBA', r: '#FF4D7D', d: '#D8355F', m: '#E0466E', t: '#FF5C8A', R: '#FF3B5C',
    G: '#FFC23C', D: '#E0A020', s: '#FFD34D', y: '#FFF0C0',
    q: '#5B8DEF', Q: '#3D6FD1',
    C: '#E3D8C2', M: '#E3D8C2',
    b: '#CDEBF5', g: '#6FD79A',
};

type Px = { x: number; y: number; w: number; h: number; f: string };

function stamp(out: Px[], map: string[], ox: number, oy: number, s = 1) {
    for (let y = 0; y < map.length; y++) {
        const row = map[y];
        for (let x = 0; x < row.length; x++) {
            const ch = row[x];
            if (ch === '.' || ch === ' ') continue;
            out.push({ x: ox + x * s, y: oy + y * s, w: s, h: s, f: PAL[ch] ?? '#000' });
        }
    }
}

const HEAD = [
    '.oooooooo.',
    'owwwwwwwwo',
    'BwkkwwkkwB',
    'owwwwwwwwo',
    'owBwmmwBwo',
    'owwwwwwwwo',
    '.oooooooo.',
];
const ROBOT = [
    '....pp....',
    '....kk....',
    '.kkkkkkkk.',
    'kwwwwwwwwk',
    'kwkkwwkkwk',
    'kwwwwwwwwk',
    'kwwppppwwk',
    'kwwwwwwwwk',
    '.kkkkkkkk.',
    '..k....k..',
];
const TROPHY = ['.G....G.', '.GGGGGG.', '.GGGGGG.', '..GGGG..', '...GG...', '..DDDD..'];
const STAR = ['.s.', 'sss', '.s.'];
const TRI = ['fff', '.f.'];
const MEDAL = [
    '.r....r.',
    '.r....r.',
    '..GGGG..',
    '.GGGGGG.',
    '.GGsGGG.',
    '.GGGGGG.',
    '.GGGGGG.',
    '..GGGG..',
];
const BELL = [
    '...kk...',
    '..GGGG..',
    '.GGGGGG.',
    '.GGGGGG.',
    'GGGGGGGG',
    'GGGGGGGG',
    'GGGGGGGG',
    'DDDDDDDD',
    '...kk...',
];
const ENV = [
    'pppppppppp',
    'pkwwwwwwkp',
    'pwkwwwwkwp',
    'pwwkwwkwwp',
    'pwwwkkwwwp',
    'pppppppppp',
];
const SUN = ['.sss.', 'sssss', 'sssss', 'sssss', '.sss.'];
const CLOUD = ['..MMMM..', '.MMMMMM.', 'MMMMMMMM'];
const RUN_BODY = ['..pppp..', '.pppppp.', '.pp..pp.', '.p....p.'];

type Scene = { rects: Px[]; gw: number; gh: number };

function tri(out: Px[], ox: number, oy: number, col: string) {
    for (let y = 0; y < TRI.length; y++)
        for (let x = 0; x < TRI[y].length; x++)
            if (TRI[y][x] === 'f') out.push({ x: ox + x, y: oy + y, w: 1, h: 1, f: col });
}

function buildCrew(): Scene {
    const out: Px[] = [];
    const gar = [PAL.p, PAL.q, PAL.G, PAL.b, PAL.g];
    out.push({ x: 6, y: 8, w: 88, h: 1, f: PAL.C });
    for (let i = 0; i < 10; i++) tri(out, 8 + i * 9, 8, gar[i % gar.length]);

    out.push({ x: 40, y: 24, w: 20, h: 22, f: PAL.q });
    out.push({ x: 18, y: 32, w: 20, h: 14, f: PAL.C });
    out.push({ x: 62, y: 36, w: 20, h: 10, f: PAL.M });
    out.push({ x: 0, y: 46, w: 100, h: 3, f: PAL.M });

    stamp(out, HEAD, 45, 17);
    stamp(out, HEAD, 23, 25);
    stamp(out, HEAD, 67, 29);
    stamp(out, STAR, 49, 11);
    stamp(out, STAR, 28, 20);
    stamp(out, STAR, 72, 23);
    return { rects: out, gw: 100, gh: 54 };
}

function buildAi(): Scene {
    const out: Px[] = [];
    stamp(out, ROBOT, 8, 8, 3);
    out.push({ x: 54, y: 44, w: 44, h: 2, f: PAL.M });
    const bars: [number, number, string][] = [
        [58, 10, PAL.q], [68, 18, PAL.B], [78, 26, PAL.q], [88, 34, PAL.p],
    ];
    for (const [bx, bh, col] of bars) out.push({ x: bx, y: 44 - bh, w: 7, h: bh, f: col });
    const trend: [number, number][] = [[59, 33], [67, 27], [75, 21], [83, 15], [91, 9]];
    for (const [tx, ty] of trend) out.push({ x: tx, y: ty, w: 2, h: 2, f: PAL.R });
    out.push({ x: 91, y: 9, w: 4, h: 1, f: PAL.R });
    out.push({ x: 94, y: 9, w: 1, h: 4, f: PAL.R });
    stamp(out, STAR, 42, 6);
    stamp(out, STAR, 50, 30);
    return { rects: out, gw: 100, gh: 52 };
}

function buildProfile(): Scene {
    const out: Px[] = [];
    stamp(out, TROPHY, 34, 6, 4);
    out.push({ x: 30, y: 34, w: 40, h: 8, f: PAL.q });
    out.push({ x: 24, y: 42, w: 52, h: 4, f: PAL.M });
    stamp(out, MEDAL, 9, 24);
    stamp(out, MEDAL, 83, 24);
    stamp(out, STAR, 19, 8);
    stamp(out, STAR, 78, 10);
    stamp(out, STAR, 49, 2);
    return { rects: out, gw: 100, gh: 52 };
}

function buildNoti(): Scene {
    const out: Px[] = [];
    stamp(out, BELL, 38, 6, 3);
    out.push({ x: 60, y: 4, w: 8, h: 8, f: PAL.R });
    out.push({ x: 63, y: 7, w: 2, h: 2, f: PAL.w });
    stamp(out, ENV, 6, 30);
    stamp(out, ENV, 84, 32);
    for (const [x, y] of [[20, 16], [78, 14], [50, 40]] as [number, number][]) stamp(out, STAR, x, y);
    return { rects: out, gw: 100, gh: 50 };
}

function buildGoal(): Scene {
    const out: Px[] = [];
    const base = 48;
    for (let y = 22; y <= base - 1; y++) {
        const hw = Math.round((y - 22) * 1.0);
        out.push({ x: 26 - hw, y, w: 2 * hw + 1, h: 1, f: PAL.M });
    }
    for (let y = 12; y <= base - 1; y++) {
        const hw = Math.round((y - 12) * 1.15);
        out.push({ x: 50 - hw, y, w: 2 * hw + 1, h: 1, f: y < 18 ? PAL.w : PAL.C });
    }
    out.push({ x: 0, y: base, w: 100, h: 3, f: PAL.M });
    out.push({ x: 50, y: 6, w: 1.4, h: 7, f: PAL.P });
    out.push({ x: 51, y: 6, w: 6, h: 4, f: PAL.R });
    const path: [number, number][] = [[46, 46], [54, 42], [46, 38], [54, 34], [48, 30]];
    for (const [x, y] of path) out.push({ x, y, w: 5, h: 1.6, f: PAL.d });
    stamp(out, SUN, 84, 7);
    out.push({ x: 86, y: 4, w: 1, h: 2, f: PAL.s });
    out.push({ x: 86, y: 13, w: 1, h: 2, f: PAL.s });
    stamp(out, CLOUD, 8, 10);
    return { rects: out, gw: 100, gh: 56 };
}

function buildCreate(): Scene {
    const out: Px[] = [];
    const base = 42;
    for (let cy = 0; cy < 7; cy++)
        for (let cx = 0; cx < 2; cx++)
            out.push({ x: 8 + cx * 4, y: 14 + cy * 4, w: 4, h: 4, f: (cx + cy) % 2 === 0 ? PAL.k : PAL.w });
    out.push({ x: 0, y: base, w: 100, h: 3, f: PAL.M });

    stamp(out, HEAD, 20, 18);
    stamp(out, RUN_BODY, 21, 25);

    for (let i = 0; i < 8; i++) out.push({ x: 36 + i * 6, y: 30 - (i % 2) * 2, w: 3, h: 2, f: PAL.q });

    out.push({ x: 88, y: 12, w: 1.4, h: 24, f: PAL.P });
    for (let col = 0; col < 3; col++)
        for (let row = 0; row < 3; row++)
            out.push({ x: 89 + col * 2.4, y: 13 + row * 2.4, w: 2.4, h: 2.4, f: (col + row) % 2 === 0 ? PAL.k : PAL.w });
    stamp(out, STAR, 80, 8);
    return { rects: out, gw: 100, gh: 50 };
}

const BUILDERS: Record<string, () => Scene> = {
    crew: buildCrew,
    ai: buildAi,
    profile: buildProfile,
    noti: buildNoti,
    goal: buildGoal,
    create: buildCreate,
};

interface Props {
    scene: 'crew' | 'ai' | 'profile' | 'noti' | 'goal' | 'create';
    width?: number;
    opacity?: number;
    bottomInset?: number;
}

export default function PageBackdrop({ scene, width, opacity = 0.045, bottomInset = 104 }: Props) {
    const w = width ?? Dimensions.get('window').width * 0.92;
    const data = useMemo(() => (BUILDERS[scene] ?? buildCrew)(), [scene]);
    const height = (data.gh / data.gw) * w;
    return (
        <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.wrap]}>
            <Svg width={w} height={height} viewBox={`0 0 ${data.gw} ${data.gh}`} opacity={opacity}>
                {data.rects.map((r, i) => (
                    <Rect key={i} x={r.x} y={r.y} width={r.w + 0.04} height={r.h + 0.04} fill={r.f} />
                ))}
            </Svg>
            <View style={{ height: bottomInset }} />
        </View>
    );
}

const styles = StyleSheet.create({
    wrap: { justifyContent: 'flex-end', alignItems: 'center' },
});
