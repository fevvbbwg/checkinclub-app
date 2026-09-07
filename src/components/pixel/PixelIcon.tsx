import React, { useMemo } from 'react';
import Svg, { Rect } from 'react-native-svg';
import { ICONS, PAL } from './pixelMaps';
import { SPEC_ICONS } from './specIcons';
import { useTheme } from '@/context/ThemeContext';

interface PixelIconProps {
    name: string;
    size?: number;
    tint?: string;
}

const SPEC_INK = '#635A50';
const SPEC_INK_DARK = '#B6AC9C';

export default function PixelIcon({ name, size = 24, tint }: PixelIconProps) {
    const { isDark } = useTheme();
    const ink = tint ?? (isDark ? SPEC_INK_DARK : SPEC_INK);
    const spec = SPEC_ICONS[name];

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
                    fill: tint ?? PAL[ch] ?? ink,
                    key: `${x}-${y}`,
                });
            }
        }
        return { cell, rects, total: dim * cell };
    }, [name, size, tint, ink]);

    if (spec) {
        const [vw, vh] = spec.vb;
        const dim = Math.max(vw, vh);
        const cell = size / dim;
        const ox = ((dim - vw) / 2) * cell;
        const oy = ((dim - vh) / 2) * cell;
        return (
            <Svg width={size} height={size}>
                {spec.rects.map(([x, y, w, h], i) => (
                    <Rect
                        key={i}
                        x={Math.round(ox + x * cell)}
                        y={Math.round(oy + y * cell)}
                        width={Math.round((x + w) * cell) - Math.round(x * cell)}
                        height={Math.round((y + h) * cell) - Math.round(y * cell)}
                        fill={ink}
                    />
                ))}
            </Svg>
        );
    }

    if (!data) return null;

    return (
        <Svg width={data.total} height={data.total}>
            {data.rects.map((r) => (
                <Rect key={r.key} x={r.x} y={r.y} width={data.cell} height={data.cell} fill={r.fill} />
            ))}
        </Svg>
    );
}
