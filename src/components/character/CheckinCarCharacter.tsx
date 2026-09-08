import React, { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Rect } from "react-native-svg";

import type { CheckinCarCharacterProps, CheckinCarEmotion } from "./characterTypes";

const COLORS: Record<string, string> = {
    "#": "#736A5F",
    w: "#FFFFFF",
    k: "#3A342D",
    p: "#7FB0F0",
    B: "#FF9DBA",
    d: "#D33D67",
    l: "#5B8DEF",
};

const TEMPLATE = [
    "....pp....",
    "....##....",
    ".########.",
    "#wwwwwwww#",
    "#wkkwwkkw#",
    "#wwwwwwww#",
    "#wBwppwBw#",
    "#wwwwwwww#",
    ".########.",
    "..#....#..",
];

type Pix = [number, number, string];

const FEATURES: Record<CheckinCarEmotion, Pix[]> = {
    happy: [],
    instruct: [],
    overjoyed: [
        [4, 5, "d"], [5, 5, "d"], [4, 6, "d"], [5, 6, "d"],
    ],
    angry: [
        [2, 3, "k"], [7, 3, "k"], [4, 6, "d"], [5, 6, "d"],
    ],
    sad: [
        [1, 5, "l"], [4, 6, "d"], [5, 6, "d"],
    ],
    annoyed: [
        [8, 3, "l"],
    ],
};

export default function CheckinCarCharacter({
    emotion = "happy",
    width = 160,
    height = 160,
    level,
}: CheckinCarCharacterProps) {
    const size = Math.min(width, height);
    const showBadge = !!level && level > 0 && width > 100;

    const data = useMemo(() => {
        const grid = TEMPLATE.map((row) => row.split(""));
        const feats = FEATURES[emotion] ?? FEATURES.happy;
        feats.forEach(([x, y, c]) => {
            if (grid[y] && grid[y][x] !== undefined) grid[y][x] = c;
        });

        const dim = grid.length;
        const cell = size / dim;
        const out: { x: number; y: number; fill: string; key: string }[] = [];
        for (let y = 0; y < grid.length; y++) {
            for (let x = 0; x < grid[y].length; x++) {
                const ch = grid[y][x];
                if (ch === "." || ch === " ") continue;
                out.push({
                    x: x * cell,
                    y: y * cell,
                    fill: COLORS[ch] ?? "#000000",
                    key: `${x}-${y}`,
                });
            }
        }
        return { cell, out };
    }, [emotion, size]);

    return (
        <View style={{ width, height: showBadge ? height + 22 : height, alignItems: "center", justifyContent: "center" }}>
            <Svg width={size} height={size}>
                {data.out.map((r) => (
                    <Rect key={r.key} x={r.x} y={r.y} width={data.cell + 0.5} height={data.cell + 0.5} fill={r.fill} />
                ))}
            </Svg>
            {showBadge && (
                <View style={styles.badge}>
                    <Text style={styles.badgeText}>Lv.{level}</Text>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    badge: {
        marginTop: -6,
        backgroundColor: "#E8192C",
        borderWidth: 2,
        borderColor: "#FFFFFF",
        borderRadius: 999,
        paddingHorizontal: 10,
        paddingVertical: 2,
    },
    badgeText: { color: "#FFFFFF", fontSize: 12, fontFamily: "SUIT-Bold" },
});
