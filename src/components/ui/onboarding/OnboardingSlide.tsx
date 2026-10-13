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
import { DEFAULT_SUPERVISOR, SupervisorConfig } from '@components/supervisor/config';
import { useSupervisor } from '@/context/SupervisorContext';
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

const MORPH = ['round', 'cat', 'star', 'bear', 'cloud', 'bunny', 'heart', 'onigiri'] as const;
const MORPH_COLORS = ['#FFB59E', '#FFD66B', '#86E3C3', '#8FCBFF', '#BDA8FF', '#FF9ECB'];

/** 1장 — 한 마리가 모양과 색을 바꿔 가며 '꾸밀 수 있다'를 보여준다 */
function ShapesScene({ active }: { active: boolean }) {
    const [i, setI] = useState(0);
    useEffect(() => {
        if (!active) return;
        const t = setInterval(() => setI((v) => v + 1), 1100);
        return () => clearInterval(t);
    }, [active]);
    const config: SupervisorConfig = {
        ...DEFAULT_SUPERVISOR,
        shape: MORPH[i % MORPH.length] as any,
        color: MORPH_COLORS[i % MORPH_COLORS.length],
        texture: 'clay',
    };
    return <Supervisor config={config} size={200} mood={i % 3 === 2 ? 'happy' : 'idle'} glow={0.6} />;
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
    const { supervisor } = useSupervisor();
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

const CREW: Partial<SupervisorConfig>[] = [
    { shape: 'bear', color: '#8FCBFF' },
    { shape: 'round', color: '#FFB59E' },
    { shape: 'bunny', color: '#BDA8FF' },
];

/** 3장 — 서로 다른 셋이 같이 뛴다. 가운데가 내 감독관 */
function CrewScene({ active }: { active: boolean }) {
    const { supervisor } = useSupervisor();
    return (
        <View style={styles.crew}>
            {CREW.map((c, i) => (
                <View key={i} style={i === 1 ? styles.crewMid : styles.crewSide}>
                    <Supervisor
                        config={i === 1 ? supervisor : { ...DEFAULT_SUPERVISOR, texture: 'clay', ...c } as SupervisorConfig}
                        size={i === 1 ? 140 : 104}
                        mood={active ? 'cheer' : 'idle'}
                        glow={0.5}
                        interactive={false}
                    />
                </View>
            ))}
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

    crew: { flexDirection: 'row', alignItems: 'flex-end' },
    crewSide: { marginHorizontal: -14, marginBottom: 6 },
    crewMid: { zIndex: 2 },
});
