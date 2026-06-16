import React, { useMemo } from 'react';
import Svg, { Rect } from 'react-native-svg';

const GW = 96;
const GH = 60;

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
const TROPHY = [
    '.G....G.',
    '.GGGGGG.',
    '.GGGGGG.',
    '..GGGG..',
    '...GG...',
    '..DDDD..',
];
const STAR = ['.s.', 'sss', '.s.'];
const FONT: Record<string, string[]> = {
    F: ['ttt', 't..', 'tt.', 't..', 't..'],
    I: ['ttt', '.t.', '.t.', '.t.', 'ttt'],
    N: ['t.t', 'ttt', 'ttt', 't.t', 't.t'],
    S: ['ttt', 't..', 'ttt', '..t', 'ttt'],
    H: ['t.t', 't.t', 'ttt', 't.t', 't.t'],
    '!': ['t', 't', 't', '.', 't'],
};

const CONFETTI: [number, number, string][] = [
    [20, 8, '#6FD79A'], [73, 7, '#B488EE'], [16, 30, '#FFA95C'], [80, 27, '#6FD79A'],
    [27, 41, '#7FB0F0'], [71, 43, '#B488EE'], [25, 13, '#FFA95C'], [75, 15, '#6FD79A'],
    [33, 5, '#7FB0F0'], [61, 4, '#FFA95C'], [14, 47, '#B488EE'], [82, 47, '#6FD79A'],
    [40, 9, '#FF8AA3'], [56, 9, '#FFD34D'],
];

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

function buildScene(): Px[] {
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

    for (const [x, y, f] of CONFETTI) out.push({ x, y, w: 2, h: 1, f });

    return out;
}

interface Props {
    width?: number;
    opacity?: number;
}

export default function FinishLineArt({ width = 360, opacity = 0.1 }: Props) {
    const rects = useMemo(buildScene, []);
    const height = (GH / GW) * width;
    return (
        <Svg width={width} height={height} viewBox={`0 0 ${GW} ${GH}`} opacity={opacity}>
            {rects.map((r, i) => (
                <Rect key={i} x={r.x} y={r.y} width={r.w + 0.04} height={r.h + 0.04} fill={r.f} />
            ))}
        </Svg>
    );
}
