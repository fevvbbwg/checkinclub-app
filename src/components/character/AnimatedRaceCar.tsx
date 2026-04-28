import React, { useEffect } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Ellipse, G, Line, Path, Rect } from 'react-native-svg';
import Animated, {
    Easing,
    useAnimatedProps,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withSequence,
    withTiming,
} from 'react-native-reanimated';

const AnimatedView = Animated.createAnimatedComponent(View);
const AnimatedG    = Animated.createAnimatedComponent(G);

interface Props {
    color?: string;
    width?: number;
}

export default function AnimatedRaceCar({ color = '#FF4D6D', width = 90 }: Props) {
    const bounceY   = useSharedValue(0);
    const wheelRot  = useSharedValue(0);
    const exhaustX  = useSharedValue(0);
    const exhaustOp = useSharedValue(0.7);
    const tilt      = useSharedValue(0);

    useEffect(() => {
        bounceY.value = withRepeat(
            withSequence(
                withTiming(-2.5, { duration: 280, easing: Easing.out(Easing.sin) }),
                withTiming(0,    { duration: 280, easing: Easing.in(Easing.sin)  }),
                withTiming(-1.2, { duration: 200, easing: Easing.out(Easing.sin) }),
                withTiming(0,    { duration: 200, easing: Easing.in(Easing.sin)  }),
            ),
            -1, false,
        );

        tilt.value = withRepeat(
            withSequence(
                withTiming(1.2,  { duration: 260 }),
                withTiming(-0.8, { duration: 260 }),
                withTiming(0,    { duration: 180 }),
            ),
            -1, false,
        );

        wheelRot.value = withRepeat(
            withTiming(360, { duration: 520, easing: Easing.linear }),
            -1, false,
        );

        exhaustX.value = withRepeat(
            withSequence(
                withTiming(-14, { duration: 500, easing: Easing.out(Easing.quad) }),
                withTiming(0,   { duration: 0   }),
            ),
            -1, false,
        );
        exhaustOp.value = withRepeat(
            withSequence(
                withTiming(0, { duration: 500 }),
                withTiming(0.7, { duration: 0  }),
            ),
            -1, false,
        );
    }, []);

    const bodyStyle = useAnimatedStyle(() => ({
        transform: [
            { translateY: bounceY.value },
            { rotate: `${tilt.value}deg` },
        ],
    }));

    const exhaustStyle = useAnimatedStyle(() => ({
        transform: [{ translateX: exhaustX.value }],
        opacity: exhaustOp.value,
    }));

    const wheelProps = useAnimatedProps(() => ({
        rotation: wheelRot.value,
    }));

    const h = Math.round(width * 0.55);

    return (
        <View style={{ width, height: h + 6 }}>
            <Animated.View
                style={[
                    { position: 'absolute', left: -6, top: h * 0.68, flexDirection: 'row', gap: 2 },
                    exhaustStyle,
                ]}
                pointerEvents="none"
            >
                <View style={{ width: 8, height: 6, borderRadius: 4, backgroundColor: 'rgba(180,180,180,0.45)' }} />
                <View style={{ width: 6, height: 5, borderRadius: 3, backgroundColor: 'rgba(180,180,180,0.25)' }} />
                <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: 'rgba(180,180,180,0.12)' }} />
            </Animated.View>

            <AnimatedView style={[{ width, height: h }, bodyStyle]}>
                <Svg width={width} height={h} viewBox="0 0 90 50">
                    <Ellipse cx="46" cy="48" rx="35" ry="3.5" fill="rgba(0,0,0,0.28)" />

                    <Line x1="2"  y1="23" x2="14" y2="23" stroke="rgba(255,210,0,0.45)" strokeWidth="2"   strokeLinecap="round" />
                    <Line x1="4"  y1="29" x2="12" y2="29" stroke="rgba(255,210,0,0.30)" strokeWidth="1.5" strokeLinecap="round" />
                    <Line x1="2"  y1="34" x2="9"  y2="34" stroke="rgba(255,210,0,0.18)" strokeWidth="1"   strokeLinecap="round" />

                    <Rect x="8" y="26" width="6" height="12" rx="2" fill={color} opacity={0.75} />
                    <Rect x="7" y="30" width="3" height="5"  rx="1" fill="rgba(255,255,255,0.2)" />

                    <Path
                        d="M16,40 L16,28 L20,28 L24,14 L58,14 L66,28 L74,28 L74,40 Z"
                        fill={color}
                    />
                    <Path
                        d="M18,28 L22,16 L57,16 L64,28 Z"
                        fill="rgba(255,255,255,0.12)"
                    />
                    <Rect x="16" y="38" width="58" height="4" rx="1" fill={color} opacity={0.65} />

                    <Path d="M29,14 L33,5 L57,5 L61,14 Z" fill={color} />

                    <Path
                        d="M31,13 L34,6 L56,6 L59,13 Z"
                        fill="rgba(140,205,255,0.88)"
                    />
                    <Path d="M33,12 L35,7 L44,7 L42,12 Z" fill="rgba(255,255,255,0.45)" />

                    <Rect x="72" y="28" width="10" height="10" rx="3" fill={color} opacity={0.85} />
                    <Path d="M80,30 L88,32 L88,36 L80,38 Z" fill={color} opacity={0.7} />

                    <Ellipse cx="78" cy="30" rx="3.5" ry="2.5" fill="#FFF8A0" opacity={0.95} />
                    <Ellipse cx="80" cy="30" rx="5.5" ry="4.0" fill="#FFE566" opacity={0.22} />

                    <Rect x="13" y="27" width="4" height="6" rx="1.5" fill="#FF2222" opacity={0.9} />
                    <Rect x="13" y="27" width="6" height="8" rx="2"   fill="#FF2222" opacity={0.15} />

                    <Rect x="36" y="26" width="18" height="10" rx="2" fill="rgba(255,255,255,0.12)" />
                    <Rect x="39" y="27" width="12" height="8"  rx="1" fill="rgba(255,255,255,0.08)" />

                    <Path d="M20,40 a14,14 0 0,1 28,0" fill="#111" />
                    <Path d="M48,40 a14,14 0 0,1 28,0" fill="#111" />

                    <AnimatedG originX={62} originY={40} animatedProps={wheelProps}>
                        <Circle cx={62} cy={40} r={12} fill="#151515" />
                        <Circle cx={62} cy={40} r={9}  fill="#202020" />
                        <Line x1={62} y1={31} x2={62} y2={36} stroke="#555" strokeWidth={2} strokeLinecap="round" />
                        <Line x1={62} y1={44} x2={62} y2={49} stroke="#555" strokeWidth={2} strokeLinecap="round" />
                        <Line x1={53} y1={40} x2={58} y2={40} stroke="#555" strokeWidth={2} strokeLinecap="round" />
                        <Line x1={66} y1={40} x2={71} y2={40} stroke="#555" strokeWidth={2} strokeLinecap="round" />
                        <Line x1={55} y1={33} x2={58} y2={36} stroke="#444" strokeWidth={1.5} strokeLinecap="round" />
                        <Line x1={66} y1={44} x2={69} y2={47} stroke="#444" strokeWidth={1.5} strokeLinecap="round" />
                        <Line x1={69} y1={33} x2={66} y2={36} stroke="#444" strokeWidth={1.5} strokeLinecap="round" />
                        <Line x1={55} y1={47} x2={58} y2={44} stroke="#444" strokeWidth={1.5} strokeLinecap="round" />
                        <Circle cx={62} cy={40} r={4.5} fill="#2A2A2A" />
                        <Circle cx={62} cy={40} r={2.5} fill="#E8A820" />
                    </AnimatedG>

                    <AnimatedG originX={28} originY={40} animatedProps={wheelProps}>
                        <Circle cx={28} cy={40} r={12} fill="#151515" />
                        <Circle cx={28} cy={40} r={9}  fill="#202020" />
                        <Line x1={28} y1={31} x2={28} y2={36} stroke="#555" strokeWidth={2} strokeLinecap="round" />
                        <Line x1={28} y1={44} x2={28} y2={49} stroke="#555" strokeWidth={2} strokeLinecap="round" />
                        <Line x1={19} y1={40} x2={24} y2={40} stroke="#555" strokeWidth={2} strokeLinecap="round" />
                        <Line x1={32} y1={40} x2={37} y2={40} stroke="#555" strokeWidth={2} strokeLinecap="round" />
                        <Line x1={21} y1={33} x2={24} y2={36} stroke="#444" strokeWidth={1.5} strokeLinecap="round" />
                        <Line x1={32} y1={44} x2={35} y2={47} stroke="#444" strokeWidth={1.5} strokeLinecap="round" />
                        <Line x1={35} y1={33} x2={32} y2={36} stroke="#444" strokeWidth={1.5} strokeLinecap="round" />
                        <Line x1={21} y1={47} x2={24} y2={44} stroke="#444" strokeWidth={1.5} strokeLinecap="round" />
                        <Circle cx={28} cy={40} r={4.5} fill="#2A2A2A" />
                        <Circle cx={28} cy={40} r={2.5} fill="#E8A820" />
                    </AnimatedG>
                </Svg>
            </AnimatedView>
        </View>
    );
}
