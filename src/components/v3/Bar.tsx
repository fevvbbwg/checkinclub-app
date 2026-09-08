import React, { useEffect } from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withSequence,
    withTiming,
} from 'react-native-reanimated';
import PixelIcon from '@components/pixel/PixelIcon';
import { R, V3 } from '@/constants/v3';

const CAR = 30;
const FLAG = 18;
// spec 'car' 는 16x7 뷰박스라 정사각 캔버스 가운데 밴드에만 그려진다.
// 그림의 아랫변을 트랙 윗변에 맞추려면 아래 여백만큼 내려야 한다.
const CAR_FOOT = Math.round(CAR * 0.28);

/**
 * 진행률 바. `racer` 를 켜면 채워진 끝에서 픽셀 자동차가 달리고
 * 오른쪽 끝에 체커 깃발이 선다 — 이 앱의 시그니처다.
 * 도트 세그먼트 버전(SegmentProgress)은 목표 상세 화면에 그대로 남아 있다.
 */
export default function Bar({
    percent,
    height = 10,
    color,
    track = V3.bgDeep,
    racer = false,
    style,
}: {
    percent: number;
    height?: number;
    color?: string;
    track?: string;
    racer?: boolean;
    style?: ViewStyle;
}) {
    // 자동차가 달리는 바만 레드. 그냥 상태를 보여주는 바는 네이비.
    const fillColor = color ?? (racer ? V3.red : V3.navy700);
    const clamped = Math.max(0, Math.min(100, percent || 0));
    const run = useSharedValue(0);
    const bob = useSharedValue(0);

    useEffect(() => {
        run.value = withTiming(clamped, { duration: 900, easing: Easing.out(Easing.cubic) });
    }, [clamped, run]);

    // 달리는 동안 차가 살짝 들썩인다
    useEffect(() => {
        if (!racer) return;
        bob.value = withRepeat(
            withSequence(
                withTiming(-1.5, { duration: 360, easing: Easing.inOut(Easing.quad) }),
                withTiming(0, { duration: 360, easing: Easing.inOut(Easing.quad) }),
            ),
            -1,
            false,
        );
    }, [racer, bob]);

    const fill = useAnimatedStyle(() => ({ width: `${run.value}%` }));
    // 0% 에서 왼쪽으로, 100% 에서 오른쪽으로 삐져나가지 않게 진행도만큼 되민다
    const car = useAnimatedStyle(() => ({
        left: `${run.value}%`,
        transform: [
            { translateX: -CAR * (run.value / 100) },
            { translateY: bob.value },
        ],
    }));

    const bar = (
        <View style={[styles.track, { height, backgroundColor: track, borderRadius: height / 2 }]}>
            <Animated.View style={[{ height, backgroundColor: fillColor, borderRadius: height / 2 }, fill]} />
        </View>
    );

    if (!racer) return <View style={style}>{bar}</View>;

    // 자동차가 바 위로 올라타므로 위쪽 여백을 따로 둔다
    return (
        <View style={[{ height: height + Math.round(CAR * 0.72) }, style]}>
            <View style={styles.barSlot}>{bar}</View>
            <Animated.View style={[styles.car, { bottom: height - CAR_FOOT }, car]}>
                <PixelIcon name="car" size={CAR} tint={V3.red} />
            </Animated.View>
            <View style={[styles.flag, { bottom: height - 2 }]}>
                <PixelIcon name="flag" size={FLAG} tint={V3.navy800} />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    track: { width: '100%', overflow: 'hidden', borderRadius: R.full },
    barSlot: { position: 'absolute', left: 0, right: 0, bottom: 0 },
    car: { position: 'absolute' },
    flag: { position: 'absolute', right: -1 },
});
