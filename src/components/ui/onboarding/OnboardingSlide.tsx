import React, { useEffect, useState } from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';
import Animated, {
    Extrapolation,
    FadeIn,
    interpolate,
    SharedValue,
    useAnimatedStyle,
    withDelay,
    withRepeat,
    withSequence,
    withTiming,
    useSharedValue,
} from 'react-native-reanimated';
import Supervisor from '@components/supervisor/Supervisor';
import StreamText from '@components/v4/StreamText';
import { RACERS } from '@components/supervisor/config';
import RaceHero from '@components/race/RaceHero';
import Kart from '@components/race/Kart';
import CheckerFlag from '@components/race/CheckerFlag';
import { R4, T, V4 } from '@/constants/v4';

const { width: SW } = Dimensions.get('window');

export type OnboardingScene = 'shapes' | 'coach' | 'crew';

export interface OnboardingSlideProps {
    scene: OnboardingScene;
    title: string;
    description: string;
    highlightWord: string;
    index: number;
    scrollX: SharedValue<number>;
    isActive: boolean;
}


/** 1장 — 트랙 위를 레이서 셋이 달린다. 이 앱이 '레이스'라는 걸 첫 장에서 바로 */
function ShapesScene(_: { active: boolean }) {
    return <RaceHero width={Math.min(SW - 24, 380)} />;
}

function Dot({ delay }: { delay: number }) {
    const y = useSharedValue(0);
    useEffect(() => {
        y.value = withDelay(delay, withRepeat(withSequence(withTiming(-4, { duration: 240 }), withTiming(0, { duration: 240 }), withTiming(0, { duration: 300 })), -1));
    }, [y, delay]);
    const st = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
    return <Animated.View style={[styles.dot, st]} />;
}

/** 2장 — 감독관이 생각하다가 한마디 흘려 말한다 */
function CoachScene({ active }: { active: boolean }) {
    // 로그인 전이라 '내 감독관'이 아직 없다 — 일반 레이서가 코치 역할을 한다
    const supervisor = RACERS[3];
    const [talking, setTalking] = useState(false);
    useEffect(() => {
        if (!active) { setTalking(false); return; }
        const t = setTimeout(() => setTalking(true), 1100);
        return () => clearTimeout(t);
    }, [active]);
    return (
        <View style={styles.coach}>
            <View style={styles.coachBubble}>
                {talking ? (
                    <StreamText text="오늘은 가볍게 하나만 해볼까요? 작은 체크가 연속을 만들어요." style={styles.coachText} maxDuration={1100} />
                ) : (
                    <View style={styles.dots}><Dot delay={0} /><Dot delay={120} /><Dot delay={240} /></View>
                )}
            </View>
            <Supervisor config={supervisor} size={170} mood={talking ? 'happy' : 'cheer'} glow={0.7} />
        </View>
    );
}

/** 3장 — 셋이 결승선을 향해 달려오는 정면 장면. 체커 깃발 아치 아래로 */
function CrewScene({ active }: { active: boolean }) {
    return (
        <View style={styles.crew}>
            <View style={styles.finish}>
                <CheckerFlag size={56} style={styles.flagL} />
                <CheckerFlag size={56} style={styles.flagR} />
            </View>
            <View style={styles.grid}>
                <Kart driver={RACERS[1]} body="#5AA9FF" number="#5AA9FF" width={118} delay={120} still={!active} />
                <Kart driver={RACERS[2]} body="#FFB547" number="#FF8A3D" width={118} delay={260} still={!active} />
            </View>
            <Kart driver={RACERS[0]} body="#F0283C" width={146} still={!active} style={styles.front} />
        </View>
    );
}

export default function OnboardingSlide({ scene, title, description, highlightWord, index, scrollX, isActive }: OnboardingSlideProps) {
    const page = index * SW;

    // 넘길 때 그림은 글자보다 덜 움직인다 — 앞뒤로 겹친 두 장의 판처럼 깊이가 생긴다
    const art = useAnimatedStyle(() => {
        const d = scrollX.value - page;
        return {
            opacity: interpolate(Math.abs(d), [0, SW * 0.8], [1, 0], Extrapolation.CLAMP),
            transform: [
                { translateX: d * 0.45 },
                { scale: interpolate(Math.abs(d), [0, SW], [1, 0.82], Extrapolation.CLAMP) },
            ],
        };
    });
    const text = useAnimatedStyle(() => {
        const d = scrollX.value - page;
        return {
            opacity: interpolate(Math.abs(d), [0, SW * 0.5], [1, 0], Extrapolation.CLAMP),
            transform: [{ translateX: -d * 0.15 }],
        };
    });

    const idx = title.indexOf(highlightWord);

    return (
        <View style={[styles.container, { width: SW }]}>
            <Animated.View style={[styles.art, art]}>
                {scene === 'shapes' && <ShapesScene active={isActive} />}
                {scene === 'coach' && <CoachScene active={isActive} />}
                {scene === 'crew' && <CrewScene active={isActive} />}
            </Animated.View>

            <Animated.View style={[styles.textBlock, text]}>
                <Text style={styles.title}>
                    {idx === -1 ? title : (
                        <>
                            {title.slice(0, idx)}
                            <Text style={{ color: V4.red }}>{highlightWord}</Text>
                            {title.slice(idx + highlightWord.length)}
                        </>
                    )}
                </Text>
                {isActive && (
                    <Animated.Text entering={FadeIn.delay(120).duration(300)} style={styles.description}>
                        {description}
                    </Animated.Text>
                )}
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
    art: { height: 280, alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
    textBlock: { alignItems: 'center', minHeight: 120 },
    title: { ...T.title, color: V4.ink, textAlign: 'center' },
    description: { ...T.body, color: V4.ink2, textAlign: 'center', marginTop: 12 },

    coach: { alignItems: 'center' },
    coachBubble: {
        minHeight: 48, maxWidth: SW - 80, marginBottom: -4,
        backgroundColor: V4.bg, borderRadius: R4.md, borderBottomLeftRadius: 6,
        paddingHorizontal: 16, paddingVertical: 12, justifyContent: 'center',
        borderWidth: StyleSheet.hairlineWidth, borderColor: V4.line,
    },
    coachText: { ...T.small, color: V4.ink },
    dots: { flexDirection: 'row', gap: 5, paddingHorizontal: 6 },
    dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: V4.red },

    crew: { width: SW - 40, alignItems: 'center' },
    finish: { position: 'absolute', top: -30, left: 0, right: 0, height: 80 },
    flagL: { position: 'absolute', left: 4, top: 0 },
    flagR: { position: 'absolute', right: 4, top: 0 },
    grid: { flexDirection: 'row', gap: 10, marginTop: 24 },
    front: { marginTop: -24 },
});
