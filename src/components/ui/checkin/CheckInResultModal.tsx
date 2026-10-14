import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Dimensions, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
    Easing,
    FadeIn,
    FadeInDown,
    ZoomIn,
    useAnimatedStyle,
    useSharedValue,
    withDelay,
    withRepeat,
    withSequence,
    withSpring,
    withTiming,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';

import Aura from '@components/v4/Aura';
import Button from '@components/v4/Button';
import Progress from '@components/v4/Progress';
import StreamText from '@components/v4/StreamText';
import { haptic } from '@components/v4/Press';
import Supervisor from '@components/supervisor/Supervisor';
import { useSupervisor } from '@/context/SupervisorContext';
import { Ease, R4, S4, Spring, T, V4 } from '@/constants/v4';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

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
    /** 0 이면 오늘 몫을 다 끝낸 것 — 축하를 한 단계 키운다 */
    remainingTodayTasks?: number;
    goalCompletionRate?: number;
    actionTitle?: string;
}

/** 입력창 버튼이 오므라든 동그라미와 같은 크기 · 같은 자리 */
const SEED = 56;
const { width: SW, height: SH } = Dimensions.get('window');
const SPARKS = [V4.red, V4.coral, V4.rose, V4.red, V4.coral, V4.rose, V4.red, V4.coral, V4.rose, V4.red];
const CONFETTI = [V4.red, V4.coral, V4.rose, '#FFC94D', V4.ink, '#FFFFFF'];
const STREAK_MILESTONES = [3, 7, 14, 21, 30, 50, 100, 200, 365];

/**
 * 축하의 크기. 모든 체크인이 빨간 화면에 큰 글씨로 찍히되, 오래 머무는 시간과 장식으로 차이를 둔다 —
 * 평소엔 짧게, 오늘 몫 완주 · 연속 기록 고비엔 색종이까지, 차량 진화 · 목표 완주엔 가장 길고 많이.
 */
type Tier = 'normal' | 'big' | 'legend';

interface Moment {
    tier: Tier;
    title: string;
    sub: string;
    icon: IconName;
}

function momentOf(p: Props): Moment {
    const streak = p.currentStreak ?? 0;
    if (p.isVehicleUpgraded) {
        return { tier: 'legend', title: '차량 진화!', sub: `LV ${p.newVehicleLevel} · ${p.newVehicleName ?? ''}`, icon: 'car-sport' };
    }
    if ((p.goalCompletionRate ?? 0) >= 100) {
        return { tier: 'legend', title: '목표 완주!', sub: '결승선을 통과했어요', icon: 'trophy' };
    }
    if (STREAK_MILESTONES.includes(streak)) {
        return { tier: 'big', title: `${streak}일 연속!`, sub: '흐름이 완전히 붙었어요', icon: 'flame' };
    }
    if (p.remainingTodayTasks === 0) {
        return { tier: 'big', title: '오늘 몫 완주!', sub: '오늘 할 일을 전부 끝냈어요', icon: 'flag' };
    }
    const left = p.remainingTodayTasks;
    return {
        tier: 'normal',
        title: '체크인 완료!',
        sub: left != null && left > 0 ? `오늘 ${left}개 남았어요` : '오늘도 한 칸 전진했어요',
        icon: 'checkmark',
    };
}

/** 빨간 원이 화면을 덮고 있는 시간 — 큰 순간일수록 빨간 화면에서 한 번 더 외친다 */
const HOLD: Record<Tier, number> = { normal: 850, big: 1150, legend: 1500 };

// ───────────────────────────── 1. 버튼 자리에서 터지는 빨간 원

/**
 * Strava 의 완료 전환처럼, 방금 누른 버튼 자리에서 빨간 원이 화면 끝까지 퍼진다.
 * 큰 순간엔 빨간 화면 위에 큰 글씨가 한 번 찍히고, 원이 위로 걷히며 결과가 드러난다.
 */
function Burst({ bottom, moment, hold, done }: { bottom: number; moment: Moment; hold: number; done: boolean }) {
    const grow = useSharedValue(0);
    const lift = useSharedValue(0);
    const radius = Math.hypot(SW / 2, SH - bottom - SEED / 2);
    const reach = (radius * 2) / SEED;
    // 원의 아래 끝까지 화면 위로 빠져나가야 한다 — 원 중심 높이 + 반지름
    const liftBy = SH - bottom - SEED / 2 + radius + 40;
    const loud = moment.tier !== 'normal';

    useEffect(() => {
        haptic('medium');
        grow.value = withTiming(1, { duration: 500, easing: Ease.out });
        // 빨간 화면이 다 찬 순간 쿵 — 큰 순간엔 한 번 더
        const a = setTimeout(() => haptic('success'), 500);
        const b = loud ? setTimeout(() => haptic('medium'), 740) : undefined;
        return () => { clearTimeout(a); if (b) clearTimeout(b); };
    }, [grow, loud]);

    // 다 보여줬거나 사용자가 눌러서 건너뛰면 걷힌다
    useEffect(() => {
        const t = setTimeout(() => {
            lift.value = withTiming(1, { duration: 500, easing: Ease.out });
        }, done ? 0 : hold);
        return () => clearTimeout(t);
    }, [done, hold, lift, loud]);

    const circle = useAnimatedStyle(() => ({
        transform: [
            { translateY: -liftBy * lift.value },
            { scale: 1 + (reach - 1) * grow.value },
        ],
    }));
    const mark = useAnimatedStyle(() => ({
        opacity: 1 - Math.min(1, grow.value * 1.6),
    }));
    const shout = useAnimatedStyle(() => ({
        opacity: 1 - lift.value,
        transform: [{ translateY: -SH * 0.6 * lift.value }],
    }));

    return (
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
            <Animated.View style={[styles.seed, { bottom }, circle]} />
            <Animated.View style={[styles.seedMark, { bottom }, mark]}>
                <Ionicons name="checkmark" size={28} color={V4.onRed} />
            </Animated.View>

            <Animated.View style={[styles.shout, shout]}>
                <Animated.View entering={ZoomIn.delay(300).springify().damping(9).stiffness(220)} style={styles.shoutIcon}>
                    <Ionicons name={moment.icon} size={64} color={V4.red} />
                </Animated.View>
                <Animated.Text entering={FadeInDown.delay(400).springify().damping(12)} style={styles.shoutTitle}>
                    {moment.title}
                </Animated.Text>
                <Animated.Text entering={FadeIn.delay(520)} style={styles.shoutSub}>
                    {moment.sub}
                </Animated.Text>
            </Animated.View>
        </View>
    );
}

// ───────────────────────────── 2. 결과 화면의 장식

/** 체크가 터질 때 바깥으로 퍼지는 고리. 두 번 겹쳐서 파동처럼 */
function Ripple({ delay, size }: { delay: number; size: number }) {
    const t = useSharedValue(0);
    useEffect(() => {
        t.value = withDelay(delay, withTiming(1, { duration: 1000, easing: Ease.out }));
    }, [t, delay]);
    const style = useAnimatedStyle(() => ({
        opacity: 0.5 * (1 - t.value),
        transform: [{ scale: 1 + 1.4 * t.value }],
    }));
    return <Animated.View pointerEvents="none" style={[styles.ripple, { width: size, height: size, borderRadius: size / 2 }, style]} />;
}

/** 감독관 둘레로 튀어 나갔다가 사라지는 작은 점 */
function Spark({ i, color, dist }: { i: number; color: string; dist: number }) {
    const t = useSharedValue(0);
    const angle = (Math.PI * 2 * i) / SPARKS.length - Math.PI / 2;
    const d = dist + (i % 2) * 22;

    useEffect(() => {
        t.value = withDelay(120, withSpring(1, { damping: 16, stiffness: 120 }));
    }, [t]);

    const style = useAnimatedStyle(() => ({
        opacity: t.value < 0.75 ? 1 : Math.max(0, (1 - t.value) * 4),
        transform: [
            { translateX: Math.cos(angle) * d * t.value },
            { translateY: Math.sin(angle) * d * t.value },
            { scale: 1 - 0.5 * t.value },
        ],
    }));

    return <Animated.View pointerEvents="none" style={[styles.spark, { backgroundColor: color }, style]} />;
}

/** 위에서 쏟아지는 색종이 — 큰 순간에만 */
function Confetti({ count }: { count: number }) {
    const pieces = useMemo(
        () => Array.from({ length: count }, (_, i) => ({
            x: Math.random() * SW,
            drift: (Math.random() - 0.5) * 120,
            delay: Math.random() * 500,
            duration: 1800 + Math.random() * 1400,
            spin: (Math.random() > 0.5 ? 1 : -1) * (360 + Math.random() * 540),
            w: 6 + Math.random() * 6,
            h: 10 + Math.random() * 8,
            color: CONFETTI[i % CONFETTI.length],
        })),
        [count]
    );
    return (
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
            {pieces.map((p, i) => <Piece key={i} {...p} />)}
        </View>
    );
}

function Piece({ x, drift, delay, duration, spin, w, h, color }: {
    x: number; drift: number; delay: number; duration: number; spin: number; w: number; h: number; color: string;
}) {
    const t = useSharedValue(0);
    useEffect(() => {
        t.value = withDelay(delay, withTiming(1, { duration, easing: Easing.in(Easing.quad) }));
    }, [t, delay, duration]);
    const style = useAnimatedStyle(() => ({
        opacity: t.value > 0.85 ? (1 - t.value) / 0.15 : 1,
        transform: [
            { translateX: x + drift * t.value },
            { translateY: -40 + (SH + 80) * t.value },
            { rotate: `${spin * t.value}deg` },
            { rotateX: `${spin * 0.6 * t.value}deg` },
        ],
    }));
    return (
        <Animated.View
            style={[{ position: 'absolute', top: 0, left: 0, width: w, height: h, borderRadius: 2, backgroundColor: color }, style]}
        />
    );
}

/** 0 에서 목표 숫자까지 빠르게 올라간다 — Strava 의 기록 요약처럼 */
function CountUp({ to, prefix = '', delay = 0, style }: { to: number; prefix?: string; delay?: number; style?: any }) {
    const [n, setN] = useState(0);
    const raf = useRef<number | null>(null);
    useEffect(() => {
        const start = Date.now() + delay;
        const dur = Math.min(1200, 500 + to * 25);
        const tick = () => {
            const k = Math.min(1, Math.max(0, (Date.now() - start) / dur));
            const eased = 1 - Math.pow(1 - k, 3);
            setN(Math.round(to * eased));
            if (k < 1) raf.current = requestAnimationFrame(tick);
        };
        raf.current = requestAnimationFrame(tick);
        return () => { if (raf.current) cancelAnimationFrame(raf.current); };
    }, [to, delay]);
    return <Text style={style}>{prefix}{n}</Text>;
}

function Stat({ value, prefix, label, icon, hot, delay }: {
    value: number; prefix?: string; label: string; icon: IconName; hot?: boolean; delay: number;
}) {
    return (
        <View style={[styles.stat, hot && styles.statHot]}>
            <Ionicons name={icon} size={18} color={hot ? V4.red : V4.ink3} />
            <CountUp to={value} prefix={prefix} delay={delay} style={[styles.statValue, hot && { color: V4.red }]} />
            <Text style={styles.statLabel}>{label}</Text>
        </View>
    );
}

/** 감독관이 체크를 받아 들고 깡충 — 큰 순간엔 더 높이, 계속 들썩인다 */
function Hero({ tier }: { tier: Tier }) {
    const { supervisor } = useSupervisor();
    const s = useSharedValue(0);
    const y = useSharedValue(0);
    const loud = tier !== 'normal';
    const size = tier === 'legend' ? 150 : loud ? 136 : 116;

    useEffect(() => {
        s.value = withSequence(withSpring(1.15, Spring.bouncy), withSpring(1, Spring.gentle));
        if (loud) {
            y.value = withDelay(500, withRepeat(withSequence(
                withTiming(-14, { duration: 260, easing: Ease.out }),
                withTiming(0, { duration: 300, easing: Easing.bounce }),
            ), 3));
        }
        haptic('success');
    }, [s, y, loud]);

    const style = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }, { scale: s.value }] }));

    return (
        <View style={[styles.heroWrap, { height: size + 20 }]}>
            <Ripple delay={60} size={size * 0.8} />
            <Ripple delay={280} size={size * 0.8} />
            {loud && <Ripple delay={500} size={size * 0.8} />}
            {SPARKS.map((c, i) => <Spark key={i} i={i} color={c} dist={size * 0.62} />)}
            <Animated.View style={style}>
                <Supervisor config={supervisor} size={size} mood="cheer" glow={1} interactive={false} />
            </Animated.View>
        </View>
    );
}

// ───────────────────────────── 화면

/**
 * 체크인 직후 결과. 버튼 자리에서 빨간 원이 퍼져 화면을 덮고,
 * 걷히면 감독관이 깡충 · 숫자가 0 에서 올라오고 · AI 한마디가 흘러나온다.
 * 어디든 누르면 인트로를 건너뛴다.
 */
export default function CheckInResultModal(props: Props) {
    const { visible, onClose } = props;
    return (
        <Modal visible={visible} transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
            {visible && <Result {...props} />}
        </Modal>
    );
}

function Result(props: Props) {
    const { onClose, aiFeedback, currentStreak, distanceEarned, expGained, isVehicleUpgraded,
        newVehicleLevel, newVehicleName, goalCompletionRate, actionTitle } = props;
    const insets = useSafeAreaInsets();
    // 입력창 하단 버튼의 세로 중심과 맞춘다 (푸터 위 여백 12 + 안전 영역)
    const seedBottom = Math.max(insets.bottom, 16);
    const moment = useMemo(() => momentOf(props), [props]);
    const hold = HOLD[moment.tier];
    const loud = moment.tier !== 'normal';

    const [phase, setPhase] = useState<'intro' | 'result'>('intro');
    const [skipped, setSkipped] = useState(false);

    useEffect(() => {
        const t = setTimeout(() => setPhase('result'), hold - 60);
        return () => clearTimeout(t);
    }, [hold]);

    const skip = () => {
        if (phase === 'intro') {
            setSkipped(true);
            setPhase('result');
        }
    };

    const rise = (i: number) => FadeInDown.delay(180 + i * 90).springify().damping(16).stiffness(170);

    return (
        <Pressable style={styles.root} onPress={skip}>
            {phase === 'result' && (
                <>
                    <Animated.View entering={FadeIn.duration(240)} style={[StyleSheet.absoluteFill, styles.bg]}>
                        <View style={styles.glow}>
                            <Aura height={620} fade={null} strength={loud ? 1.5 : 1.2} glow />
                        </View>
                    </Animated.View>

                    <View style={[styles.body, { paddingTop: insets.top + 40, paddingBottom: Math.max(insets.bottom, 20) }]}>
                        <View style={styles.center}>
                            <Hero tier={moment.tier} />

                            <Animated.View entering={rise(0)} style={styles.head}>
                                <View style={styles.titleRow}>
                                    {moment.tier !== 'normal' && <Ionicons name={moment.icon} size={30} color={V4.red} />}
                                    <Text style={[styles.title, loud && styles.titleLoud]}>{moment.title}</Text>
                                </View>
                                <Text style={styles.sub}>{moment.sub}</Text>
                                {!!actionTitle && (
                                    <View style={styles.actionChip}>
                                        <Ionicons name="checkmark-circle" size={14} color={V4.red} />
                                        <Text style={styles.actionText} numberOfLines={1}>{actionTitle}</Text>
                                    </View>
                                )}
                            </Animated.View>

                            <Animated.View entering={rise(1)} style={styles.statRow}>
                                <Stat value={currentStreak ?? 0} label="연속 일" icon="flame" hot delay={300} />
                                {(distanceEarned ?? 0) > 0 && (
                                    <Stat value={distanceEarned ?? 0} prefix="+" label="km" icon="speedometer" delay={420} />
                                )}
                                {(expGained ?? 0) > 0 && (
                                    <Stat value={expGained ?? 0} prefix="+" label="EXP" icon="star" delay={540} />
                                )}
                            </Animated.View>

                            {goalCompletionRate != null && (
                                <Animated.View entering={rise(2)} style={styles.goal}>
                                    <View style={styles.goalHead}>
                                        <Ionicons name="trending-up" size={15} color={V4.ink2} />
                                        <Text style={styles.goalLabel}>목표 진행률</Text>
                                        <Text style={styles.goalValue}>{Math.round(goalCompletionRate)}%</Text>
                                    </View>
                                    <Progress percent={Math.min(100, goalCompletionRate)} height={10} delay={500} />
                                </Animated.View>
                            )}

                            {isVehicleUpgraded && (
                                <Animated.View entering={rise(3)} style={styles.upgrade}>
                                    <View style={styles.upgradeIcon}>
                                        <Ionicons name="car-sport" size={20} color={V4.red} />
                                    </View>
                                    <View style={styles.flex}>
                                        <Text style={styles.upgradeLabel}>차량 진화 · LV {newVehicleLevel}</Text>
                                        <Text style={styles.upgradeName} numberOfLines={1}>{newVehicleName}(으)로 업그레이드됐어요</Text>
                                    </View>
                                </Animated.View>
                            )}

                            {!!aiFeedback && (
                                <Animated.View entering={rise(4)} style={[styles.ai, S4.card]}>
                                    <View style={styles.aiHead}>
                                        <Ionicons name="sparkles" size={14} color={V4.red} />
                                        <Text style={styles.aiLabel}>AI 감독관</Text>
                                    </View>
                                    <StreamText text={aiFeedback} style={styles.aiText} delay={700} maxDuration={1200} />
                                </Animated.View>
                            )}
                        </View>

                        <Animated.View entering={rise(5)}>
                            <Button label={loud ? '좋아요!' : '계속하기'} icon={loud ? 'happy-outline' : undefined} onPress={onClose} />
                        </Animated.View>
                    </View>

                    {loud && <Confetti count={moment.tier === 'legend' ? 70 : 44} />}
                </>
            )}

            <Burst bottom={seedBottom} moment={moment} hold={hold} done={skipped} />
        </Pressable>
    );
}

const styles = StyleSheet.create({
    root: { flex: 1 },
    flex: { flex: 1 },
    bg: { backgroundColor: V4.bg },
    glow: { position: 'absolute', left: 0, right: 0, top: 0, height: 680 },

    body: { flex: 1, paddingHorizontal: 22, justifyContent: 'space-between' },
    center: { alignItems: 'center' },

    seed: {
        position: 'absolute', alignSelf: 'center',
        width: SEED, height: SEED, borderRadius: SEED / 2, backgroundColor: V4.red,
    },
    seedMark: {
        position: 'absolute', alignSelf: 'center',
        width: SEED, height: SEED, alignItems: 'center', justifyContent: 'center',
    },
    shout: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
    shoutIcon: {
        width: 116, height: 116, borderRadius: 58, backgroundColor: V4.onRed,
        alignItems: 'center', justifyContent: 'center',
    },
    shoutTitle: { ...T.hero, fontSize: 46, lineHeight: 54, color: V4.onRed, marginTop: 22, textAlign: 'center' },
    shoutSub: { ...T.h, color: V4.onRed, opacity: 0.9, marginTop: 8, textAlign: 'center' },

    heroWrap: { alignItems: 'center', justifyContent: 'center', alignSelf: 'stretch' },
    ripple: { position: 'absolute', borderWidth: 2, borderColor: V4.red },
    spark: { position: 'absolute', width: 9, height: 9, borderRadius: 5 },

    head: { alignItems: 'center', marginTop: 16 },
    titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    title: { ...T.hero, fontSize: 34, lineHeight: 41, color: V4.ink },
    titleLoud: { fontSize: 40, lineHeight: 48, color: V4.red },
    sub: { ...T.h, color: V4.ink2, marginTop: 6 },
    actionChip: {
        flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 12, maxWidth: '90%',
        backgroundColor: V4.redSoft, borderRadius: R4.full, paddingHorizontal: 12, paddingVertical: 6,
    },
    actionText: { ...T.bodyB, fontSize: 14, color: V4.red },

    statRow: { flexDirection: 'row', gap: 10, marginTop: 24, alignSelf: 'stretch' },
    stat: {
        flex: 1, alignItems: 'center', gap: 4,
        backgroundColor: V4.surface, borderRadius: R4.card, paddingVertical: 18,
    },
    statHot: { backgroundColor: V4.redSoft },
    statValue: { ...T.numLg, fontSize: 38, lineHeight: 44, color: V4.ink },
    statLabel: { ...T.bodyB, fontSize: 13, color: V4.ink3 },

    goal: { alignSelf: 'stretch', marginTop: 14, gap: 8 },
    goalHead: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    goalLabel: { ...T.bodyB, color: V4.ink2, flex: 1 },
    goalValue: { ...T.h, color: V4.ink },

    upgrade: {
        alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', gap: 12,
        backgroundColor: V4.redSoft, borderRadius: R4.md, padding: 14, marginTop: 14,
    },
    upgradeIcon: {
        width: 40, height: 40, borderRadius: 20, backgroundColor: V4.bg,
        alignItems: 'center', justifyContent: 'center',
    },
    upgradeLabel: { ...T.bodyB, color: V4.red },
    upgradeName: { ...T.small, color: V4.ink2, marginTop: 1 },

    ai: {
        alignSelf: 'stretch', marginTop: 16, gap: 8,
        backgroundColor: V4.bg, borderRadius: R4.card, padding: 16,
    },
    aiHead: { flexDirection: 'row', alignItems: 'center', gap: 5 },
    aiLabel: { ...T.caption, color: V4.red },
    aiText: { ...T.body, fontSize: 15, lineHeight: 22, color: V4.ink2 },
});
