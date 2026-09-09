import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';

let seq = 0;

/**
 * 유리 광택. 블러 없이 스페큘러만으로 두께와 반사를 만든다.
 *
 * 세 겹이다. 전부 눈에 띄면 유리가 아니라 기름막이 된다 — 있는 줄 모르게 얹는다.
 *  1) 왼쪽 위 모서리의 스페큘러 점 — 광원이 유리에 맺힌 자리
 *  2) 거기서 대각선으로 흐르는 스윕 — 가운데는 비워서 뒤가 그대로 보이게
 *  3) 네 변의 엣지 — 하단은 살짝 푸르게. 흰 엣지만 두르면 종이지, 유리가 아니다
 *
 * 가로지르는 반사 줄은 한 번 넣었다가 뺐다. 카드가 예닐곱 장 깔리면
 * 줄이 전부 같은 각도로 겹쳐서 화면이 긁힌 것처럼 보인다.
 */
export default function Gloss({ radius = 0, strength = 1 }: { radius?: number; strength?: number }) {
    // 같은 화면에 여러 장이 깔리므로 그라디언트 id 가 겹치면 안 된다
    const uid = React.useMemo(() => seq++, []);
    const main = `ccGloss${uid}`;
    const spot = `ccSpot${uid}`;
    const a = (v: number) => String(Math.min(1, v * strength));

    return (
        <View
            pointerEvents="none"
            style={[StyleSheet.absoluteFill, { borderRadius: radius, overflow: 'hidden' }]}
        >
            <Svg width="100%" height="100%">
                <Defs>
                    <LinearGradient id={main} x1="0" y1="0" x2="0.62" y2="1">
                        <Stop offset="0" stopColor="#FFFFFF" stopOpacity={a(0.40)} />
                        <Stop offset="0.10" stopColor="#FFFFFF" stopOpacity={a(0.14)} />
                        <Stop offset="0.26" stopColor="#FFFFFF" stopOpacity={a(0.03)} />
                        <Stop offset="0.54" stopColor="#FFFFFF" stopOpacity="0" />
                        <Stop offset="0.88" stopColor="#D8E9FF" stopOpacity={a(0.05)} />
                        <Stop offset="1" stopColor="#FFFFFF" stopOpacity={a(0.16)} />
                    </LinearGradient>
                    <RadialGradient id={spot} cx="0.04" cy="0" r="0.72">
                        <Stop offset="0" stopColor="#FFFFFF" stopOpacity={a(0.22)} />
                        <Stop offset="0.38" stopColor="#FFFFFF" stopOpacity={a(0.04)} />
                        <Stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
                    </RadialGradient>
                </Defs>
                <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${main})`} />
                <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${spot})`} />
            </Svg>
            <View style={styles.topEdge} />
            <View style={styles.leftEdge} />
            <View style={styles.rightEdge} />
            <View style={styles.bottomEdge} />
        </View>
    );
}

const styles = StyleSheet.create({
    topEdge: {
        position: 'absolute', top: 0, left: 0, right: 0,
        height: 1.5, backgroundColor: 'rgba(255, 255, 255, 0.88)',
    },
    leftEdge: {
        position: 'absolute', top: 0, bottom: 0, left: 0,
        width: 1, backgroundColor: 'rgba(255, 255, 255, 0.48)',
    },
    // 오른쪽은 광원 반대편이라 가장 어둡다. 그래도 있어야 링이 닫힌다
    rightEdge: {
        position: 'absolute', top: 0, bottom: 0, right: 0,
        width: 1, backgroundColor: 'rgba(255, 255, 255, 0.22)',
    },
    // 바닥 바운스만 푸르다 — 여기서 유리의 두께가 읽힌다
    bottomEdge: {
        position: 'absolute', bottom: 0, left: 0, right: 0,
        height: 1.5, backgroundColor: 'rgba(216, 233, 255, 0.42)',
    },
});
