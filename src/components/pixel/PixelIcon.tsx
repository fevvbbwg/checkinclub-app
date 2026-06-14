import React, { useMemo } from 'react';
import Svg, { Rect } from 'react-native-svg';
import { ICONS, PAL } from './pixelMaps';

interface PixelIconProps {
    name: string;
    size?: number;
    tint?: string;
}

export default function PixelIcon({ name, size = 24, tint }: PixelIconProps) {
    const data = useMemo(() => {
        const map = ICONS[name];
        if (!map) return null;

        const rows = map.length;
        const cols = map.reduce((max, row) => Math.max(max, row.length), 0);
        const dim = Math.max(rows, cols);
        const cell = size / dim;
        const offsetX = ((dim - cols) / 2) * cell;
        const offsetY = ((dim - rows) / 2) * cell;

        const rects: { x: number; y: number; fill: string; key: string }[] = [];
        for (let y = 0; y < rows; y++) {
            const row = map[y];
            for (let x = 0; x < row.length; x++) {
                const ch = row[x];
                if (ch === '.' || ch === ' ') continue;
                rects.push({
                    x: offsetX + x * cell,
                    y: offsetY + y * cell,
                    fill: tint ?? PAL[ch] ?? '#000000',
                    key: `${x}-${y}`,
                });
            }
        }
        return { cell, rects, total: dim * cell };
    }, [name, size, tint]);

    if (!data) return null;

    return (
        <Svg width={data.total} height={data.total}>
            {data.rects.map((r) => (
                <Rect key={r.key} x={r.x} y={r.y} width={data.cell} height={data.cell} fill={r.fill} />
            ))}
        </Svg>
    );
}
