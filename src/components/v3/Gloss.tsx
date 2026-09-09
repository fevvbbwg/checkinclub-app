import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

let seq = 0;

/**
 * 유리 광택. 블러 없이 스페큘러만으로 두께를 만든다.
 *
 * 위에서 대각선으로 흐르는 하이라이트 + 상단 엣지 + 하단 바운스.
 * 상단만 밝으면 종이처럼 보이고, 하단 바운스가 있어야 유리 두께가 생긴다.
 */
export default function Gloss({ radius = 0, strength = 1 }: { radius?: number; strength?: number }) {
    // 같은 화면에 여러 장이 깔리므로 그라디언트 id 가 겹치면 안 된다
    const id = React.useMemo(() => `ccGloss${seq++}`, []);
    const a = (v: number) => String(Math.min(1, v * strength));

    return (
        <View
            pointerEvents="none"
            style={[StyleSheet.absoluteFill, { borderRadius: radius, overflow: 'hidden' }]}
        >
            <Svg width="100%" height="100%">
                <Defs>
                    <LinearGradient id={id} x1="0.05" y1="0" x2="0.62" y2="1">
                        <Stop offset="0" stopColor="#FFFFFF" stopOpacity={a(0.58)} />
                        <Stop offset="0.30" stopColor="#FFFFFF" stopOpacity={a(0.16)} />
                        <Stop offset="0.62" stopColor="#FFFFFF" stopOpacity="0" />
                        <Stop offset="1" stopColor="#FFFFFF" stopOpacity={a(0.22)} />
                    </LinearGradient>
                </Defs>
                <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${id})`} />
            </Svg>
            <View style={styles.topEdge} />
            <View style={styles.bottomEdge} />
        </View>
    );
}

const styles = StyleSheet.create({
    topEdge: {
        position: 'absolute', top: 0, left: 0, right: 0,
        height: 1.5, backgroundColor: 'rgba(255, 255, 255, 0.98)',
    },
    bottomEdge: {
        position: 'absolute', bottom: 0, left: 0, right: 0,
        height: 1, backgroundColor: 'rgba(255, 255, 255, 0.34)',
    },
});
