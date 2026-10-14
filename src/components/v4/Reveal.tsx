import React from 'react';
import { LayoutChangeEvent, StyleProp, useWindowDimensions, ViewStyle } from 'react-native';
import Animated, {
    SharedValue,
    useAnimatedReaction,
    useAnimatedStyle,
    useSharedValue,
    withDelay,
    withSpring,
} from 'react-native-reanimated';
import { useScreenScroll } from './Screen';
import { Spring } from '@/constants/v4';

/** 본문 위쪽(제목 영역)의 대략 높이 — 본문 기준 y 를 화면 기준으로 옮길 때 쓴다 */
const HERO = 140;

const RevealCtx = React.createContext<SharedValue<number> | null>(null);

/** Reveal 안쪽에서 나타남 진행도(0→1)를 읽는다. 막대가 이 값을 따라 자란다 */
export function useReveal() {
    return React.useContext(RevealCtx);
}

/**
 * 스크롤해서 화면에 들어올 때 한 번 떠오른다. Screen 의 본문 바로 아래 자식이어야 위치가 맞는다.
 * Screen 밖에서 쓰면 마운트하자마자 나타난다.
 */
export default function Reveal({
    children,
    delay = 0,
    style,
}: {
    children: React.ReactNode;
    delay?: number;
    style?: StyleProp<ViewStyle>;
}) {
    const scroll = useScreenScroll();
    const { height } = useWindowDimensions();
    const at = useSharedValue(-1);
    const p = useSharedValue(0);

    useAnimatedReaction(
        () => {
            if (at.value < 0) return false;
            if (!scroll) return true;
            return scroll.y.value + height * 0.88 > at.value + scroll.top + HERO;
        },
        (show, prev) => {
            if (show && !prev && p.value === 0) {
                p.value = withDelay(delay, withSpring(1, Spring.gentle));
            }
        }
    );

    const anim = useAnimatedStyle(() => ({
        opacity: Math.min(1, p.value * 1.4),
        transform: [
            { translateY: (1 - p.value) * 36 },
            { scale: 0.96 + p.value * 0.04 },
        ],
    }));

    const onLayout = (e: LayoutChangeEvent) => {
        at.value = e.nativeEvent.layout.y;
    };

    return (
        <RevealCtx.Provider value={p}>
            <Animated.View onLayout={onLayout} style={[style, anim]}>
                {children}
            </Animated.View>
        </RevealCtx.Provider>
    );
}
