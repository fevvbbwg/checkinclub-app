import React from 'react';
import { Pressable, StyleProp, ViewStyle } from 'react-native';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withTiming,
} from 'react-native-reanimated';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface PressableScaleProps {
    onPress?: () => void;
    style?: StyleProp<ViewStyle>;
    children?: React.ReactNode;
    activeScale?: number;
}

export default function PressableScale({ onPress, style, children, activeScale = 0.95 }: PressableScaleProps) {
    const p = useSharedValue(0);
    const aStyle = useAnimatedStyle(() => ({
        transform: [{ scale: 1 - (1 - activeScale) * p.value }],
    }));
    return (
        <AnimatedPressable
            onPress={onPress}
            onPressIn={() => { p.value = withTiming(1, { duration: 90 }); }}
            onPressOut={() => { p.value = withTiming(0, { duration: 130 }); }}
            style={[style, aStyle]}
        >
            {children}
        </AnimatedPressable>
    );
}
