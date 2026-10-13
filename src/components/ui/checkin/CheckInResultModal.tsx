import React, { useEffect } from 'react';
import { Dimensions, Modal, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
    FadeIn,
    FadeInDown,
    ZoomIn,
    useAnimatedStyle,
    useSharedValue,
    withDelay,
    withSequence,
    withSpring,
    withTiming,
} from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';

import Aura from '@components/v4/Aura';
import Button from '@components/v4/Button';
import MorphText from '@components/v4/MorphText';
import StreamText from '@components/v4/StreamText';
import { haptic } from '@components/v4/Press';
import Supervisor from '@components/supervisor/Supervisor';
import { useSupervisor } from '@/context/SupervisorContext';
import { Ease, R4, S4, Spring, T, V4 } from '@/constants/v4';

interface Props {
    visible: boolean;
    onClose: () => void;
    aiFeedback?: string;
    currentStreak?: number;
    distanceEarned?: number;
    expGained?: number;
    isVehicleUpgraded?: boolean;
    newVehicleLevel?: number;
    newVehicleName?: string;
}

const CHECK = 84;
/** 입력창 버튼이 오므라든 동그라미와 같은 크기 · 같은 자리 */
const SEED = 56;
/** 빨간 원이 화면을 덮었다가 걷히는 동안 카드는 기다린다 */
const HOLD = 380;
const { width: SW, height: SH } = Dimensions.get('window');
const SPARKS = [V4.red, V4.coral, V4.rose, V4.red, V4.coral, V4.rose, V4.red, V4.coral];

const rise = (i: number) => FadeInDown.delay(HOLD + 260 + i * 70).springify().damping(18).stiffness(170);

/** 체크가 터질 때 바깥으로 퍼지는 고리. 두 번 겹쳐서 파동처럼 */
function Ripple({ delay }: { delay: number }) {
    const t = useSharedValue(0);
    useEffect(() => {
        t.value = withDelay(HOLD + delay, withTiming(1, { duration: 900, easing: Ease.out }));
    }, [t, delay]);
    const style = useAnimatedStyle(() => ({
        opacity: 0.5 * (1 - t.value),
        transform: [{ scale: 1 + 1.3 * t.value }],
    }));
    return <Animated.View pointerEvents="none" style={[styles.ripple, style]} />;
}

/** 체크 둘레로 튀어 나갔다가 사라지는 작은 점 */
function Spark({ i, color }: { i: number; color: string }) {
    const t = useSharedValue(0);
    const angle = (Math.PI * 2 * i) / SPARKS.length - Math.PI / 2;
    const dist = 74 + (i % 2) * 18;

    useEffect(() => {
        t.value = withDelay(HOLD + 120, withSpring(1, { damping: 16, stiffness: 120 }));
    }, [t]);

    const style = useAnimatedStyle(() => ({
        opacity: t.value < 0.75 ? 1 : Math.max(0, (1 - t.value) * 4),
        transform: [
            { translateX: Math.cos(angle) * dist * t.value },
            { translateY: Math.sin(angle) * dist * t.value },
            { scale: 1 - 0.5 * t.value },
        ],
    }));

    return <Animated.View pointerEvents="none" style={[styles.spark, { backgroundColor: color }, style]} />;
}

function Badge() {
    const { supervisor } = useSupervisor();
    const s = useSharedValue(0);
    useEffect(() => {
        s.value = withDelay(HOLD, withSequence(withSpring(1.12, Spring.bouncy), withSpring(1, Spring.gentle)));
        const t = setTimeout(() => haptic('success'), HOLD);
        return () => clearTimeout(t);
    }, [s]);
    const style = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));

    return (
        <View style={styles.badgeWrap}>
            <Ripple delay={60} />
            <Ripple delay={260} />
            {SPARKS.map((c, i) => <Spark key={i} i={i} color={c} />)}
            {/* 감독관이 체크를 받아 들고 깡충 — 더듬이 끝 체크가 빛난다 */}
            <Animated.View style={style}>
                <Supervisor config={supervisor} size={112} mood="cheer" glow={1} interactive={false} />
            </Animated.View>
        </View>
    );
}

/**
 * Strava 의 완료 전환처럼, 방금 누른 버튼 자리에서 빨간 원이 화면 끝까지 퍼진다.
 * 원이 다 덮은 순간 걷히면서 그 아래에 결과 카드가 떠 있다.
 */
function Burst({ bottom }: { bottom: number }) {
    const grow = useSharedValue(0);
    const fade = useSharedValue(1);
    // 원의 중심에서 가장 먼 모서리까지 — 이만큼 커져야 화면이 빈틈없이 덮인다
    const reach = Math.hypot(SW / 2, SH - bottom - SEED / 2) * 2 / SEED;

    useEffect(() => {
        haptic('medium');
        grow.value = withTiming(1, { duration: 460, easing: Ease.out });
        fade.value = withDelay(HOLD, withTiming(0, { duration: 320 }));
    }, [grow, fade]);

    const circle = useAnimatedStyle(() => ({
        opacity: fade.value,
        transform: [{ scale: 1 + (reach - 1) * grow.value }],
    }));
    const mark = useAnimatedStyle(() => ({ opacity: fade.value }));

    return (
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
            <Animated.View style={[styles.seed, { bottom }, circle]} />
            <Animated.View style={[styles.seedMark, { bottom }, mark]}>
                <Animated.View entering={ZoomIn.springify().damping(12).stiffness(260)}>
                    <Ionicons name="checkmark" size={28} color={V4.onRed} />
                </Animated.View>
            </Animated.View>
        </View>
    );
}

function Stat({ value, label, hot }: { value: string; label: string; hot?: boolean }) {
    return (
        <View style={styles.stat}>
            <MorphText value={value} style={[styles.statValue, hot && { color: V4.red }]} stagger={50} />
            <Text style={styles.statLabel}>{label}</Text>
        </View>
    );
}

/** 체크인 직후 결과. 체크가 터지고, 숫자가 굴러 들어오고, AI 한마디가 흘러나온다. */
export default function CheckInResultModal({
    visible,
    onClose,
    aiFeedback,
    currentStreak,
    distanceEarned,
    expGained,
    isVehicleUpgraded,
    newVehicleLevel,
    newVehicleName,
}: Props) {
    const insets = useSafeAreaInsets();
    // 입력창 하단 버튼의 세로 중심과 맞춘다 (푸터 위 여백 12 + 안전 영역)
    const seedBottom = Math.max(insets.bottom, 16);

    return (
        <Modal visible={visible} transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
            {visible && (
                <View style={styles.root}>
                    <Animated.View entering={FadeIn.delay(HOLD - 80).duration(220)} style={StyleSheet.absoluteFill}>
                        <BlurView intensity={28} tint="light" style={StyleSheet.absoluteFill} />
                        <View style={[StyleSheet.absoluteFill, styles.dim]} />
                        <View style={styles.glow}>
                            <Aura height={560} fade={null} strength={1.3} glow />
                        </View>
                    </Animated.View>

                    <Animated.View
                        entering={FadeInDown.delay(HOLD).springify().damping(18).stiffness(180)}
                        style={[styles.card, S4.float]}
                    >
                        <Badge />

                        <Animated.View entering={rise(0)} style={styles.head}>
                            <Text style={styles.title}>체크인 완료</Text>
                            <Text style={styles.sub}>오늘도 한 칸 전진했어요</Text>
                        </Animated.View>

                        <Animated.View entering={rise(1)} style={styles.statRow}>
                            <Stat value={`${currentStreak ?? 0}`} label="연속 일" hot />
                            {(expGained ?? 0) > 0 && <Stat value={`+${expGained}`} label="EXP" />}
                            {(distanceEarned ?? 0) > 0 && <Stat value={`+${distanceEarned}`} label="km" />}
                        </Animated.View>

                        {isVehicleUpgraded && (
                            <Animated.View entering={rise(2)} style={styles.upgrade}>
                                <View style={styles.upgradeIcon}>
                                    <Ionicons name="car-sport" size={18} color={V4.red} />
                                </View>
                                <View style={styles.flex}>
                                    <Text style={styles.upgradeLabel}>차량 진화 · LV {newVehicleLevel}</Text>
                                    <Text style={styles.upgradeName} numberOfLines={1}>{newVehicleName}(으)로 업그레이드됐어요</Text>
                                </View>
                            </Animated.View>
                        )}

                        {!!aiFeedback && (
                            <Animated.View entering={rise(3)} style={styles.ai}>
                                <View style={styles.aiHead}>
                                    <Ionicons name="sparkles" size={14} color={V4.red} />
                                    <Text style={styles.aiLabel}>AI 감독관</Text>
                                </View>
                                <StreamText text={aiFeedback} style={styles.aiText} delay={520} maxDuration={1200} />
                            </Animated.View>
                        )}

                        <Animated.View entering={rise(4)} style={styles.btnWrap}>
                            <Button label="계속하기" onPress={onClose} />
                        </Animated.View>
                    </Animated.View>

                    <Burst bottom={seedBottom} />
                </View>
            )}
        </Modal>
    );
}

const styles = StyleSheet.create({
    root: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20 },
    flex: { flex: 1 },
    dim: { backgroundColor: 'rgba(255,255,255,0.4)' },
    glow: { position: 'absolute', left: 0, right: 0, top: '18%', height: 560 },

    card: {
        width: '100%', maxWidth: 360,
        backgroundColor: V4.bg, borderRadius: R4.sheet,
        paddingHorizontal: 22, paddingBottom: 22, paddingTop: 30,
        alignItems: 'center',
    },

    seed: {
        position: 'absolute', alignSelf: 'center',
        width: SEED, height: SEED, borderRadius: SEED / 2, backgroundColor: V4.red,
    },
    seedMark: {
        position: 'absolute', alignSelf: 'center',
        width: SEED, height: SEED, alignItems: 'center', justifyContent: 'center',
    },
    badgeWrap: { width: 112, height: 100, alignItems: 'center', justifyContent: 'center', marginTop: -14 },
    check: {
        width: CHECK, height: CHECK, borderRadius: CHECK / 2,
        backgroundColor: V4.red, alignItems: 'center', justifyContent: 'center',
    },
    ripple: {
        position: 'absolute', width: CHECK, height: CHECK, borderRadius: CHECK / 2,
        borderWidth: 2, borderColor: V4.red,
    },
    spark: { position: 'absolute', width: 8, height: 8, borderRadius: 4 },

    head: { alignItems: 'center', marginTop: 20 },
    title: { ...T.title, color: V4.ink },
    sub: { ...T.body, color: V4.ink3, marginTop: 4 },

    statRow: { flexDirection: 'row', gap: 8, marginTop: 20, alignSelf: 'stretch' },
    stat: {
        flex: 1, alignItems: 'center', gap: 2,
        backgroundColor: V4.surface, borderRadius: R4.md, paddingVertical: 14,
    },
    statValue: { ...T.num, fontSize: 24, lineHeight: 28, color: V4.ink },
    statLabel: { ...T.caption, color: V4.ink3 },

    upgrade: {
        alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', gap: 12,
        backgroundColor: V4.redSoft, borderRadius: R4.md, padding: 14, marginTop: 10,
    },
    upgradeIcon: {
        width: 38, height: 38, borderRadius: 19, backgroundColor: V4.bg,
        alignItems: 'center', justifyContent: 'center',
    },
    upgradeLabel: { ...T.bodyB, color: V4.red },
    upgradeName: { ...T.small, color: V4.ink2, marginTop: 1 },

    ai: { alignSelf: 'stretch', marginTop: 16, gap: 8 },
    aiHead: { flexDirection: 'row', alignItems: 'center', gap: 5 },
    aiLabel: { ...T.caption, color: V4.red },
    aiText: { ...T.small, fontSize: 14, lineHeight: 21, color: V4.ink2 },

    btnWrap: { alignSelf: 'stretch', marginTop: 20 },
});
