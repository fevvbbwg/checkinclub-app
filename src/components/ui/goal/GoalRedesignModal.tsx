import React, { useCallback, useEffect, useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
    Easing,
    FadeInDown,
    FadeOutUp,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withSequence,
    withTiming,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import GoalResultStep from '@components/ui/goal/steps/GoalResultStep2';
import Aura from '@components/v4/Aura';
import Press from '@components/v4/Press';
import { CandidateGroup } from '@/types/goal';
import actionService from '@services/ActionService';
import { L4, R4, S4, T, V4 } from '@/constants/v4';

interface Props {
    visible: boolean;
    goalId: number;
    goalTitle?: string;
    onClose: () => void;
    onSuccess?: () => void;
}

const GEN_LINES = [
    '지난 기록을 돌아보는 중',
    '무리했던 지점을 찾는 중',
    '지금 페이스에 맞추는 중',
    '새 코스를 그리는 중',
];

/** 재설계 중 — 도는 스피너 대신 빛이 숨을 쉬고, 상태 문구가 아래에서 올라와 바뀐다 */
function GeneratingScreen() {
    const breath = useSharedValue(0);
    const [line, setLine] = useState(0);

    useEffect(() => {
        breath.value = withRepeat(
            withSequence(
                withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.sin) }),
                withTiming(0, { duration: 1400, easing: Easing.inOut(Easing.sin) }),
            ),
            -1,
            false,
        );
        const t = setInterval(() => setLine((p) => (p + 1) % GEN_LINES.length), 1900);
        return () => clearInterval(t);
    }, [breath]);

    const glow = useAnimatedStyle(() => ({
        opacity: 0.55 + 0.45 * breath.value,
        transform: [{ scale: 0.9 + 0.18 * breath.value }],
    }));
    const core = useAnimatedStyle(() => ({ transform: [{ scale: 1 + 0.06 * breath.value }] }));

    return (
        <View style={styles.gen}>
            <View style={styles.genStage}>
                <Animated.View style={[styles.genGlow, glow]}>
                    <Aura height={320} strength={1.6} fade={null} />
                </Animated.View>
                <Animated.View style={[styles.genCore, S4.red, core]}>
                    <Ionicons name="sparkles" size={34} color={V4.onRed} />
                </Animated.View>
            </View>
            <Text style={styles.genTitle}>AI 코스 재설계</Text>
            <View style={styles.genLineSlot}>
                <Animated.Text
                    key={line}
                    entering={FadeInDown.springify().damping(18)}
                    exiting={FadeOutUp.duration(160)}
                    style={styles.genLine}
                >
                    {GEN_LINES[line]}…
                </Animated.Text>
            </View>
        </View>
    );
}

export default function GoalRedesignModal({ visible, goalId, goalTitle, onClose, onSuccess }: Props) {
    const insets = useSafeAreaInsets();
    const [candidates, setCandidates] = useState<CandidateGroup[]>([]);
    const [loading, setLoading] = useState(false);

    const load = useCallback(async () => {
        if (!goalId) return;
        setLoading(true);
        try {
            let c = await actionService.getCandidates(goalId);
            if (!c || c.length === 0) c = await actionService.generateCandidates(goalId);
            setCandidates(Array.isArray(c) ? c : []);
        } catch {
            try {
                setCandidates(await actionService.generateCandidates(goalId));
            } catch {
                setCandidates([]);
            }
        } finally {
            setLoading(false);
        }
    }, [goalId]);

    useEffect(() => {
        if (visible) load();
    }, [visible, load]);

    const regenerate = async () => {
        setLoading(true);
        try {
            setCandidates(await actionService.generateCandidates(goalId));
        } catch {
        } finally {
            setLoading(false);
        }
    };

    const select = async (candidateGroupId: number) => {
        await actionService.selectCandidates(goalId, candidateGroupId);
        onSuccess?.();
        onClose();
    };

    const complete = () => {
        onSuccess?.();
        onClose();
    };

    return (
        <Modal visible={visible} animationType="slide" onRequestClose={onClose} transparent>
            <View style={styles.root}>
                <Aura height={insets.top + 300} />

                <View style={[styles.bar, { paddingTop: insets.top + 6 }]}>
                    <Press onPress={onClose} scale={0.88} style={styles.iconBtn} hitSlop={8}>
                        <Ionicons name="close" size={22} color={V4.ink} />
                    </Press>
                    <Text style={styles.barTitle}>AI 코스 재설계</Text>
                    <View style={styles.iconSlot} />
                </View>

                {loading && candidates.length === 0 ? (
                    <GeneratingScreen />
                ) : (
                    <ScrollView
                        contentContainerStyle={[styles.scroll, { paddingBottom: Math.max(insets.bottom, 16) + 24 }]}
                        showsVerticalScrollIndicator={false}
                    >
                        <GoalResultStep
                            goal={{ goalId }}
                            candidates={candidates}
                            loadingCandidates={loading}
                            handleSelectCandidates={select}
                            handleRegenerate={regenerate}
                            handleBack={onClose}
                            userContext={goalTitle ? `목표: ${goalTitle}` : ''}
                            onComplete={complete}
                        />
                    </ScrollView>
                )}
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: V4.bg },

    bar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingBottom: 6 },
    iconBtn: {
        width: 40, height: 40, borderRadius: R4.full,
        alignItems: 'center', justifyContent: 'center',
        backgroundColor: 'rgba(255,255,255,0.7)',
        borderWidth: StyleSheet.hairlineWidth, borderColor: V4.line,
    },
    iconSlot: { width: 40 },
    barTitle: { flex: 1, textAlign: 'center', ...T.bodyB, color: V4.ink },

    scroll: { paddingHorizontal: L4.pad, paddingTop: 8 },

    gen: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, paddingBottom: 60 },
    genStage: { width: 220, height: 220, alignItems: 'center', justifyContent: 'center' },
    genGlow: { position: 'absolute', width: 320, height: 320, left: -50, top: -50 },
    genCore: {
        width: 92, height: 92, borderRadius: 46, backgroundColor: V4.red,
        alignItems: 'center', justifyContent: 'center',
    },
    genTitle: { ...T.h, color: V4.ink, marginTop: 18, textAlign: 'center' },
    genLineSlot: { height: 24, marginTop: 8, alignItems: 'center', justifyContent: 'center' },
    genLine: { ...T.body, color: V4.ink3, textAlign: 'center' },
});
