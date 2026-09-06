import React, { useMemo } from 'react';
import Svg, { Rect } from 'react-native-svg';

const PAL: Record<string, string> = {
    '#': '#8A7E96',
    c: '#33283F',
    w: '#FFFFFF',
    e: '#3A3346',
    m: '#E0466E',
    B: '#FF9DBA',
    p: '#FF85AC',
    h: '#FFFFFF',
    r: '#FF4D7D',
    d: '#D8355F',
    b: '#CDEBF5',
    y: '#FFF0C0',
    k: '#2B2433',
    P: '#4A3A5E',
    t: '#FF5C8A',
    G: '#FFC23C',
    D: '#E0A020',
    s: '#FFD34D',
    q: '#9B7AE8',
    Q: '#7E54C9',
    o: '#4A3A5E',
    R: '#FF3B5C',
    C: '#D9CCEC',
    M: '#E7DCF4',
};

type Px = { x: number; y: number; w: number; h: number; f: string };

const HEAD = [
    '..cwcw....',
    '..wcwc....',
    '.########.',
    '#wwwwwwww#',
    '#weewweew#',
    '#wwwwwwww#',
    '#wBwmmwBw#',
    '#wwwwwwww#',
    '.########.',
];
const BODY = [
    'h........h',
    '.p......p.',
    '..pppppp..',
    '..p.pp.p..',
    '...pppp...',
];
const CAR = [
    '....bbbbbbbbbbbb....',
    '...rbbbbbbbbbbbbr...',
    '..rrrrrrrrrrrrrrrr..',
    '.rrrrrrrrrrrrrrrrrr.',
    'ryrrrrrrhhhhrrrrrryr',
    'rrrrrrrrhhhhrrrrrrrr',
    'drrrrrrrrrrrrrrrrrrd',
    '.dddddddddddddddddd.',
    '..kkk........kkk....',
    '..kk..........kk....',
];
const TROPHY = ['.G....G.', '.GGGGGG.', '.GGGGGG.', '..GGGG..', '...GG...', '..DDDD..'];
const STAR = ['.s.', 'sss', '.s.'];
const FONT: Record<string, string[]> = {
    F: ['ttt', 't..', 'tt.', 't..', 't..'],
    I: ['ttt', '.t.', '.t.', '.t.', 'ttt'],
    N: ['t.t', 'ttt', 'ttt', 't.t', 't.t'],
    S: ['ttt', 't..', 'ttt', '..t', 'ttt'],
    H: ['t.t', 't.t', 'ttt', 't.t', 't.t'],
    '!': ['t', 't', 't', '.', 't'],
};

function stamp(out: Px[], map: string[], ox: number, oy: number) {
    for (let y = 0; y < map.length; y++) {
        const row = map[y];
        for (let x = 0; x < row.length; x++) {
            const ch = row[x];
            if (ch === '.' || ch === ' ') continue;
            out.push({ x: ox + x, y: oy + y, w: 1, h: 1, f: PAL[ch] ?? '#000' });
        }
    }
}

const SCENE_CONFETTI: [number, number, string][] = [
    [20, 8, '#6FD79A'], [73, 7, '#B488EE'], [16, 30, '#FFA95C'], [80, 27, '#6FD79A'],
    [27, 41, '#7FB0F0'], [71, 43, '#B488EE'], [25, 13, '#FFA95C'], [75, 15, '#6FD79A'],
    [33, 5, '#7FB0F0'], [61, 4, '#FFA95C'], [14, 47, '#B488EE'], [82, 47, '#6FD79A'],
    [40, 9, '#FF8AA3'], [56, 9, '#FFD34D'],
];

function buildFullScene(): { rects: Px[]; gw: number; gh: number } {
    const out: Px[] = [];
    out.push({ x: 8, y: 16, w: 3, h: 40, f: PAL.P });
    out.push({ x: 84, y: 16, w: 3, h: 40, f: PAL.P });
    out.push({ x: 7, y: 13, w: 5, h: 3, f: PAL.P });
    out.push({ x: 83, y: 13, w: 5, h: 3, f: PAL.P });
    out.push({ x: 6, y: 55, w: 7, h: 4, f: PAL.P });
    out.push({ x: 82, y: 55, w: 7, h: 4, f: PAL.P });
    for (let col = 0; col < 12; col++) {
        for (let row = 0; row < 2; row++) {
            const dark = (col + row) % 2 === 0;
            out.push({ x: 12 + col * 6, y: 18 + row * 4, w: 6, h: 4, f: dark ? PAL.c : PAL.w });
        }
    }
    const penLen = [9, 9, 8, 7, 6, 5, 4];
    penLen.forEach((len, i) => out.push({ x: 85, y: 19 + i, w: len, h: 1, f: PAL.t }));
    out.push({ x: 88, y: 21, w: 2, h: 2, f: '#FFFFFF' });
    stamp(out, TROPHY, 44, 2);
    stamp(out, STAR, 30, 11);
    stamp(out, STAR, 63, 11);
    let tx = 34;
    for (const chr of 'FINISH!') {
        const g = FONT[chr];
        stamp(out, g, tx, 9);
        tx += g[0].length + 1;
    }
    stamp(out, HEAD, 43, 27);
    stamp(out, BODY, 43, 36);
    stamp(out, CAR, 38, 41);
    for (const [x, y, f] of SCENE_CONFETTI) out.push({ x, y, w: 2, h: 1, f });
    return { rects: out, gw: 96, gh: 60 };
}

const HEAD_PLAIN = [
    '.oooooooo.',
    'owwwwwwwwo',
    'BwkkwwkkwB',
    'owwwwwwwwo',
    'owBwmmwBwo',
    'owwwwwwwwo',
    '.oooooooo.',
];
const HAT = [
    '....QQ....',
    '...QQQQ...',
    '..QQQQQQ..',
    '.QQQQQQQQ.',
    'QQQQQQQQQQ',
];
const LBODY = [
    '..qqqqqqqq.h',
    '.qqqqqqqqqp.',
    '.qqqqqqqqqq.',
    '.qqqqqqqqqq.',
    '..qq....qq..',
    '..q......q..',
];
const CBODY = [
    'h..........h',
    '.p........p.',
    '..pppppppp..',
    '..pbbbbbbp..',
    '..pppppppp..',
];
const RBODY = [
    'h..pppppp..h',
    '.p.pppppp.p.',
    '..pppppppp..',
    '..pp....pp..',
    '..p......p..',
];
const CHECK = ['......v', '....vv.', '...vv..', 'v.vv...', 'vvv....', '.v.....'];
const CITY: [number, number, number, string][] = [
    [2, 12, 24, 'C'], [15, 9, 30, 'M'], [25, 13, 20, 'C'], [40, 8, 28, 'M'],
    [49, 11, 16, 'C'], [61, 8, 30, 'M'], [70, 12, 22, 'C'], [83, 9, 28, 'M'], [93, 6, 24, 'C'],
];
const HERO_SPARK: [number, number, string][] = [
    [20, 11, '#B488EE'], [34, 8, '#FFD34D'], [40, 5, '#FF8AA3'], [58, 9, '#7FB0F0'],
    [66, 13, '#B488EE'], [31, 31, '#FFD34D'], [60, 30, '#FF8AA3'], [9, 17, '#7FB0F0'], [97, 31, '#B488EE'],
];

function buildHeroScene(): { rects: Px[]; gw: number; gh: number } {
    const out: Px[] = [];
    const GW = 100;
    const GH = 48;
    const BASE = 42;

    for (const [x, w, top, col] of CITY) {
        out.push({ x, y: top, w, h: BASE - top, f: col === 'C' ? PAL.C : PAL.M });
    }
    out.push({ x: 0, y: BASE, w: GW, h: 3, f: PAL.M });

    stamp(out, HAT, 7, 18);
    stamp(out, HEAD_PLAIN, 7, 22);
    stamp(out, LBODY, 6, 29);

    out.push({ x: 22, y: 17, w: 9, h: 7, f: PAL.G });
    out.push({ x: 24, y: 24, w: 2, h: 2, f: PAL.G });
    stamp(out, CHECK, 23, 18);

    out.push({ x: 47, y: 13, w: 1, h: 1, f: PAL.r });
    out.push({ x: 51, y: 13, w: 1, h: 1, f: PAL.r });
    stamp(out, HEAD_PLAIN, 44, 14);
    stamp(out, CBODY, 43, 21);
    stamp(out, CAR, 39, 30);

    out.push({ x: 80, y: 21, w: 1, h: 1, f: PAL.r });
    out.push({ x: 84, y: 21, w: 1, h: 1, f: PAL.r });
    stamp(out, HEAD_PLAIN, 76, 22);
    stamp(out, RBODY, 75, 29);

    out.push({ x: 88, y: 11, w: 1.4, h: 24, f: PAL.P });
    const pen = [10, 10, 9, 7, 5, 3];
    pen.forEach((L, i) => out.push({ x: 88 - L, y: 13 + i, w: L, h: 1, f: PAL.R }));
    out.push({ x: 82, y: 15, w: 2, h: 2, f: '#FFFFFF' });
    stamp(out, TROPHY, 90, 11);

    for (const [x, y, f] of HERO_SPARK) {
        out.push({ x, y, w: 1, h: 1, f });
        out.push({ x: x - 1, y: y + 1, w: 1, h: 1, f });
        out.push({ x: x + 1, y: y + 1, w: 1, h: 1, f });
        out.push({ x, y: y + 2, w: 1, h: 1, f });
    }

    return { rects: out, gw: GW, gh: GH };
}

interface Props {
    width?: number;
    opacity?: number;
    variant?: 'scene' | 'hero';
}

export default function FinishLineArt({ width = 360, opacity = 0.1, variant = 'scene' }: Props) {
    const scene = useMemo(() => (variant === 'hero' ? buildHeroScene() : buildFullScene()), [variant]);
    const height = (scene.gh / scene.gw) * width;
    return (
        <Svg width={width} height={height} viewBox={`0 0 ${scene.gw} ${scene.gh}`} opacity={opacity}>
            {scene.rects.map((r, i) => (
                <Rect key={i} x={r.x} y={r.y} width={r.w + 0.04} height={r.h + 0.04} fill={r.f} />
            ))}
        </Svg>
    );
}
