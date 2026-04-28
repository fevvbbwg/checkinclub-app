/**
 * 픽셀아트 스테이지 아이콘 (react-native-svg)
 *
 * Step 1 – Warm-up  : 커피컵 + 김모락모락
 * Step 2 – Sprint   : 번개 볼트
 * Step 3 – Checkpoint: 체커드 플래그
 */

import React from 'react';
import Svg, { Rect, Path } from 'react-native-svg';

const PX = 2;

interface IconProps {
    color?: string;
    size?: number;
}

function Pixel({
    c,
    r,
    color,
    scale = PX,
}: {
    c: number;
    r: number;
    color: string;
    scale?: number;
}) {
    return <Rect x={c * scale} y={r * scale} width={scale} height={scale} fill={color} />;
}

// ────────────────────────────────────────────────────────────────
//  Step 1 · 커피컵 (16×16 픽셀 그리드)
//
//  . . . . . . . . . . . . . . . .
//  . . . . X . . . X . . . . . . .   ← 김 1
//  . . . X . . . . . X . . . . . .   ← 김 2
//  . . . . X . . . X . . . . . . .   ← 김 3
//  . . . . . . . . . . . . . . . .
//  . X X X X X X X X X . . . . . .   ← 컵 윗선
//  . X . . . . . . . X X X . . . .   ← 컵 몸통 + 손잡이
//  . X . . . . . . . X . X . . . .
//  . X . . . . . . . X X X . . . .
//  . X X X X X X X X X . . . . . .   ← 컵 아랫선
//  . . X X X X X X X . . . . . . .   ← 받침대
// ────────────────────────────────────────────────────────────────
export function PixelCoffee({ color = '#60A5FA', size = 32 }: IconProps) {
    const scale = size / 16;

    const steamColor = color;
    const cupColor = color;
    const saucerColor = color + 'AA';

    const steam: [number, number][] = [
        [4, 1], [8, 1],
        [3, 2], [9, 2],
        [4, 3], [8, 3],
    ];

    const cupTop: [number, number][] = [
        [1,5],[2,5],[3,5],[4,5],[5,5],[6,5],[7,5],[8,5],[9,5],
    ];
    const cupBottom: [number, number][] = [
        [1,9],[2,9],[3,9],[4,9],[5,9],[6,9],[7,9],[8,9],[9,9],
    ];
    const cupLeft: [number, number][] = [[1,6],[1,7],[1,8]];
    const cupRight: [number, number][] = [[9,6],[9,7],[9,8]];

    const handle: [number, number][] = [
        [10,6],[11,6],[12,6],
        [10,8],[11,8],[12,8],
        [12,7],
    ];

    const saucer: [number, number][] = [
        [2,10],[3,10],[4,10],[5,10],[6,10],[7,10],[8,10],
    ];

    const allPixels = (pixels: [number, number][], c: string) =>
        pixels.map(([col, row], i) => (
            <Pixel key={i} c={col} r={row} color={c} scale={scale} />
        ));

    return (
        <Svg width={size} height={size} viewBox="0 0 16 16">
            {allPixels(steam, steamColor)}
            {allPixels(cupTop, cupColor)}
            {allPixels(cupBottom, cupColor)}
            {allPixels(cupLeft, cupColor)}
            {allPixels(cupRight, cupColor)}
            {allPixels(handle, cupColor)}
            {allPixels(saucer, saucerColor)}
        </Svg>
    );
}

// ────────────────────────────────────────────────────────────────
//  Step 2 · 번개 볼트 (16×16 픽셀 그리드)
//
//     . . . . . X X X X . . . . . . .
//     . . . . X X X . . . . . . . . .
//     . . . X X X . . . . . . . . . .
//     . . X X X X X X X . . . . . . .
//     . . . . . X X X X X . . . . . .
//     . . . . . . . X X X . . . . . .
//     . . . . . . . . X X . . . . . .
// ────────────────────────────────────────────────────────────────
export function PixelBolt({ color = '#F59E0B', size = 32 }: IconProps) {
    const scale = size / 16;

    const boltPixels: [number, number][] = [
        [5,2],[6,2],[7,2],[8,2],
        [4,3],[5,3],[6,3],
        [3,4],[4,4],[5,4],
        [2,5],[3,5],[4,5],[5,5],[6,5],[7,5],[8,5],
        [5,6],[6,6],[7,6],[8,6],[9,6],
        [7,7],[8,7],[9,7],
        [8,8],[9,8],
    ];

    return (
        <Svg width={size} height={size} viewBox="0 0 16 16">
            {boltPixels.map(([c, r], i) => (
                <Pixel key={i} c={c} r={r} color={color} scale={scale} />
            ))}
            <Pixel c={5} r={5} color="#FDE68A" scale={scale} />
        </Svg>
    );
}

// ────────────────────────────────────────────────────────────────
//  Step 3 · 체커드 플래그 (16×16 픽셀 그리드)
//
//  깃대 + 4×4 체커 패턴
// ────────────────────────────────────────────────────────────────
export function PixelFlag({ color = '#22C55E', size = 32 }: IconProps) {
    const scale = size / 16;

    const pole: [number, number][] = Array.from({ length: 13 }, (_, i) => [2, i + 1] as [number, number]);

    const flagCells: { c: number; r: number; dark: boolean }[] = [];
    for (let r = 1; r <= 8; r++) {
        for (let c = 3; c <= 10; c++) {
            flagCells.push({ c, r, dark: (c + r) % 2 === 0 });
        }
    }

    return (
        <Svg width={size} height={size} viewBox="0 0 16 16">
            {pole.map(([c, r], i) => (
                <Pixel key={`pole-${i}`} c={c} r={r} color={color} scale={scale} />
            ))}
            {flagCells.map(({ c, r, dark }, i) => (
                <Pixel
                    key={`flag-${i}`}
                    c={c}
                    r={r}
                    color={dark ? color : color + '33'}
                    scale={scale}
                />
            ))}
        </Svg>
    );
}

export function PixelStageIcon({
    order,
    color,
    size = 20,
}: {
    order: number;
    color: string;
    size?: number;
}) {
    switch (order) {
        case 1: return <PixelCoffee color={color} size={size} />;
        case 2: return <PixelBolt   color={color} size={size} />;
        case 3: return <PixelFlag   color={color} size={size} />;
        default: return <PixelCoffee color={color} size={size} />;
    }
}
