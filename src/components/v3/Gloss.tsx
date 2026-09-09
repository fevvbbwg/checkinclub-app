import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

let seq = 0;

/**
 * 유리 광택. 블러 없이 스페큘러만으로 두께와 반사를 만든다.
 *
 * 세 겹이다.
 *  1) 왼쪽 위에서 대각선으로 흐르는 넓은 하이라이트 — 빛이 들어오는 방향
 *  2) 그 위를 가로지르는 얇은 반사 줄 — 유리 표면이라는 신호
 *  3) 상·하·좌 엣지 — 상단만 밝으면 종이처럼 보이고, 하단 바운스가 두께를 만든다
 */
export default function Gloss({ radius = 0, strength = 1 }: { radius?: number; strength?: number }) {
    // 같은 화면에 여러 장이 깔리므로 그라디언트 id 가 겹치면 안 된다
    const uid = React.useMemo(() => seq++, []);
    const main = `ccGloss${uid}`;
    const streak = `ccStreak${uid}`;
    const a = (v: number) => String(Math.min(1, v * strength));

    return (
        <View
            pointerEvents="none"
            style={[StyleSheet.absoluteFill, { borderRadius: radius, overflow: 'hidden' }]}
        >
            <Svg width="100%" height="100%">
                <Defs>
                    <LinearGradient id={main} x1="0" y1="0" x2="0.68" y2="1">
                        <Stop offset="0" stopColor="#FFFFFF" stopOpacity={a(0.80)} />
                        <Stop offset="0.18" stopColor="#FFFFFF" stopOpacity={a(0.42)} />
                        <Stop offset="0.40" stopColor="#FFFFFF" stopOpacity={a(0.10)} />
                        <Stop offset="0.66" stopColor="#FFFFFF" stopOpacity="0" />
                        <Stop offset="1" stopColor="#FFFFFF" stopOpacity={a(0.34)} />
                    </LinearGradient>
                    <LinearGradient id={streak} x1="0" y1="0" x2="1" y2="0.9">
                        <Stop offset="0.10" stopColor="#FFFFFF" stopOpacity="0" />
                        <Stop offset="0.22" stopColor="#FFFFFF" stopOpacity={a(0.46)} />
                        <Stop offset="0.28" stopColor="#FFFFFF" stopOpacity={a(0.10)} />
                        <Stop offset="0.36" stopColor="#FFFFFF" stopOpacity="0" />
                    </LinearGradient>
                </Defs>
                <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${main})`} />
                <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${streak})`} />
            </Svg>
            <View style={styles.topEdge} />
            <View style={styles.leftEdge} />
            <View style={styles.bottomEdge} />
        </View>
    );
}

const styles = StyleSheet.create({
    topEdge: {
        position: 'absolute', top: 0, left: 0, right: 0,
        height: 1.5, backgroundColor: 'rgba(255, 255, 255, 1)',
    },
    leftEdge: {
        position: 'absolute', top: 0, bottom: 0, left: 0,
        width: 1, backgroundColor: 'rgba(255, 255, 255, 0.66)',
    },
    bottomEdge: {
        position: 'absolute', bottom: 0, left: 0, right: 0,
        height: 1.5, backgroundColor: 'rgba(255, 255, 255, 0.46)',
    },
});
