import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import Animated, {
    Easing,
    FadeInDown,
    FadeOutUp,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withSequence,
    withTiming,
    ZoomIn,
} from 'react-native-reanimated';
import { useAIRecommendation } from '@hooks/aiSupervisor/useAiSupervisor';
import { AIRecommendationResponse } from '@/types/goal';
import Screen from '@components/v4/Screen';
import Card from '@components/v4/Card';
import Button from '@components/v4/Button';
import Press from '@components/v4/Press';
import Aura from '@components/v4/Aura';
import MorphText from '@components/v4/MorphText';
import StreamText from '@components/v4/StreamText';
import Supervisor from '@components/supervisor/Supervisor';
import { useSupervisor } from '@/context/SupervisorContext';
import { R4, S4, T, V4 } from '@/constants/v4';

const REDESIGN_PRESETS = [
    '너무 어려워요',
    '시간이 부족해요',
    '의욕이 떨어졌어요',
    '다른 방법을 시도해보고 싶어요',
    '목표 방향이 바뀌었어요',
    '기타',
];

const rise = (i: number) => FadeInDown.delay(60 + Math.min(i, 6) * 70).springify().damping(18).stiffness(170);

/** 감독관 머리 카드 — 연한 빨강 위에 빛이 깔리고, 내 감독관이 안내한다 */
function Hero({ title, sub, mood }: { title: string; sub: string; mood: 'happy' | 'idle' | 'sleepy' }) {
    const { supervisor } = useSupervisor();
    return (
        <Card tone="red" padding={18} style={styles.hero}>
            <Aura height={200} strength={0.9} fade={null} />
            <Supervisor config={supervisor} size={88} mood={mood} glow={0.6} />
            <View style={styles.flex}>
                <Text style={styles.heroTitle}>{title}</Text>
                <Text style={styles.heroSub}>{sub}</Text>
            </View>
        </Card>
    );
}

/** 분석 대기 — 빨간 핵이 숨 쉬듯 부풀고, 아래 한 줄이 바뀐다 */
function Generating({ title }: { title: string }) {
    const breath = useSharedValue(0);
    const [line, setLine] = useState(0);
    const lines = ['실패 패턴을 살펴보는 중', '내 리듬에 맞는 시간을 찾는 중', '더 쉬운 첫걸음을 고르는 중'];

    useEffect(() => {
        breath.value = withRepeat(
            withSequence(
                withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.sin) }),
                withTiming(0, { duration: 1400, easing: Easing.inOut(Easing.sin) }),
            ),
            -1,
            false,
        );
        const t = setInterval(() => setLine((p) => (p + 1) % lines.length), 1900);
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
            <Text style={styles.genTitle}>{title}</Text>
            <View style={styles.genLineSlot}>
                <Animated.Text key={line} entering={FadeInDown.springify().damping(18)} exiting={FadeOutUp.duration(160)} style={styles.genLine}>
                    {lines[line]}…
                </Animated.Text>
            </View>
        </View>
    );
}

export default function AIRecommendationScreen() {
    const { goalId, goalTitle, mode, taskId, reason } = useLocalSearchParams<{
        goalId?: string;
        goalTitle?: string;
        mode?: string;
        taskId?: string;
        reason?: string;
    }>();

    const parsedGoalId = goalId ? Number(goalId) : null;
    const parsedTaskId = taskId ? Number(taskId) : null;
    const isRedesignMode = mode === 'redesign';

    const needsReasonInput = isRedesignMode && !reason;
    const [phase, setPhase] = useState<'input' | 'analyzing'>(
        needsReasonInput ? 'input' : 'analyzing'
    );
    const [reasonInput, setReasonInput] = useState('');
    const [selectedPreset, setSelectedPreset] = useState<string | null>(null);
    const [focus, setFocus] = useState(false);

    const {
        recommendations,
        loading,
        loadError,
        processingId,
        handleApprove,
        handleReject,
        moveToMain,
        loadRecommendations,
        loadPendingRecommendations,
    } = useAIRecommendation();

    useEffect(() => {
        if (!parsedGoalId) loadPendingRecommendations();
    }, [parsedGoalId, loadPendingRecommendations]);

    useEffect(() => {
        if (phase !== 'analyzing' || !parsedGoalId) return;

        loadRecommendations({
            goalId: parsedGoalId,
            mode: mode ?? 'redesign',
            taskId: parsedTaskId ?? undefined,
            reason: (reason ?? reasonInput) || undefined,
        });
    }, [phase, parsedGoalId]);

    const handleSubmitReason = () => {
        const finalReason = selectedPreset === '기타' ? reasonInput : (selectedPreset ?? reasonInput);
        if (!finalReason.trim()) return;
        setReasonInput(finalReason);
        setPhase('analyzing');
    };

    if (phase === 'input') {
        const canSubmit = selectedPreset !== null && (selectedPreset !== '기타' || reasonInput.trim().length > 0);
        return (
            <Screen showBack onBack={moveToMain} aura title="재설계 이유를 알려주세요">
                <Animated.View entering={rise(0)}>
                    <Hero
                        mood="idle"
                        title="이유를 알려주세요"
                        sub={'이유를 알면 AI가 더 딱 맞는\n코스를 다시 짜줄 수 있어요.'}
                    />
                </Animated.View>

                {!!goalTitle && (
                    <Animated.View entering={rise(1)}>
                        <Card>
                            <Text style={styles.goalLabel}>대상 목표</Text>
                            <Text style={styles.goalTitle}>{goalTitle}</Text>
                        </Card>
                    </Animated.View>
                )}

                <Animated.View entering={rise(2)}>
                    <Card>
                        <Text style={styles.sectionLabel}>빠른 선택</Text>
                        <View style={styles.presetRow}>
                            {REDESIGN_PRESETS.map((preset) => {
                                const isSelected = selectedPreset === preset;
                                return (
                                    <Press
                                        key={preset}
                                        scale={0.94}
                                        haptic="select"
                                        onPress={() => setSelectedPreset(isSelected ? null : preset)}
                                        style={[styles.chip, isSelected && styles.chipOn]}
                                    >
                                        {isSelected && (
                                            <Animated.View entering={ZoomIn.springify().damping(12)}>
                                                <Ionicons name="checkmark-circle" size={14} color={V4.red} />
                                            </Animated.View>
                                        )}
                                        <Text style={[styles.chipText, isSelected && styles.chipTextOn]}>{preset}</Text>
                                    </Press>
                                );
                            })}
                        </View>

                        {(selectedPreset === '기타' || selectedPreset === null) && (
                            <>
                                <Text style={[styles.sectionLabel, styles.inputLabel]}>
                                    {selectedPreset === '기타' ? '직접 입력' : '또는 직접 입력'}
                                </Text>
                                <TextInput
                                    style={[styles.input, focus && styles.inputFocus]}
                                    placeholder="재설계 이유를 자유롭게 적어주세요..."
                                    placeholderTextColor={V4.ink4}
                                    multiline
                                    numberOfLines={3}
                                    value={reasonInput}
                                    onChangeText={(text) => {
                                        setReasonInput(text);
                                        if (text.trim()) setSelectedPreset('기타');
                                        else if (selectedPreset === '기타') setSelectedPreset(null);
                                    }}
                                    onFocus={() => setFocus(true)}
                                    onBlur={() => setFocus(false)}
                                    textAlignVertical="top"
                                />
                            </>
                        )}
                    </Card>
                </Animated.View>

                <Animated.View entering={rise(3)}>
                    <Button
                        label="AI 재설계 시작"
                        icon="sparkles-outline"
                        onPress={handleSubmitReason}
                        disabled={!canSubmit}
                    />
                </Animated.View>
            </Screen>
        );
    }

    if (loading) {
        return (
            <View style={styles.full}>
                <Generating title={isRedesignMode ? 'AI가 재설계 코스를 분석 중...' : 'AI 감독관 분석 중...'} />
            </View>
        );
    }

    if (loadError) {
        return (
            <Screen showBack onBack={moveToMain} aura title="AI 추천을 불러오지 못했어요">
                <Card style={styles.errorCard}>
                    <Ionicons name="alert-circle-outline" size={36} color={V4.red} />
                    <Text style={styles.errorText}>{loadError}</Text>
                </Card>
                <Button label="메인으로 돌아가기" onPress={moveToMain} />
            </Screen>
        );
    }

    return (
        <Screen
            showBack
            onBack={moveToMain}
            aura
            title={isRedesignMode ? 'AI 재설계 추천' : 'AI 감독관의 제안'}
        >
            <Animated.View entering={rise(0)}>
                <Hero
                    mood={recommendations.length === 0 ? 'sleepy' : 'happy'}
                    title={isRedesignMode ? 'AI 재설계 추천' : 'AI 감독관의 제안'}
                    sub={isRedesignMode
                        ? '놓친 이유를 반영해서\n더 현실적인 코스로 다시 제안할게요.'
                        : '연속 실패 패턴을 분석했어요.\n더 쉬운 방법으로 같은 목표를 달성해봐요!'}
                />
            </Animated.View>

            {!!goalTitle && (
                <Animated.View entering={rise(1)}>
                    <Card>
                        <Text style={styles.goalLabel}>대상 목표</Text>
                        <Text style={styles.goalTitle}>{goalTitle}</Text>
                    </Card>
                </Animated.View>
            )}

            {isRedesignMode && (
                <Animated.View entering={rise(2)}>
                    <Card tone="soft">
                        <View style={styles.row}>
                            <Ionicons name="warning-outline" size={16} color={V4.red} />
                            <Text style={styles.contextTitle}>재설계 요청</Text>
                        </View>
                        {!!parsedTaskId && <Text style={styles.contextText}>대상 task ID: {parsedTaskId}</Text>}
                        {!!reason && <Text style={styles.contextText}>실패 이유: {reason}</Text>}
                    </Card>
                </Animated.View>
            )}

            {recommendations.length === 0 ? (
                <Animated.View entering={rise(3)}>
                    <Card style={styles.empty}>
                        <Ionicons name="file-tray-outline" size={30} color={V4.ink4} />
                        <Text style={styles.emptyText}>현재 대기 중인 AI 제안이 없어요</Text>
                        <Text style={styles.emptySub}>
                            {isRedesignMode ? '지금은 재설계할 추천안이 없어요.' : '계속 레이스를 달려봐요!'}
                        </Text>
                    </Card>
                    <Button label="메인으로 돌아가기" variant="secondary" onPress={moveToMain} style={styles.emptyBtn} />
                </Animated.View>
            ) : (
                recommendations.map((rec, i) => (
                    <Animated.View key={rec.recommendationId} entering={rise(3 + i)}>
                        <RecommendationCard
                            rec={rec}
                            isProcessing={processingId === rec.recommendationId}
                            onApprove={() =>
                                handleApprove(
                                    rec.recommendationId,
                                    rec.originalGoalId,
                                    rec.recommendedTitle,
                                    mode
                                )
                            }
                            onReject={() => handleReject(rec.recommendationId)}
                        />
                    </Animated.View>
                ))
            )}
        </Screen>
    );
}

function RecommendationCard({
    rec,
    isProcessing,
    onApprove,
    onReject,
}: {
    rec: AIRecommendationResponse;
    isProcessing: boolean;
    onApprove: () => void;
    onReject: () => void;
}) {
    return (
        <Card padding={20}>
            <View style={styles.trigger}>
                <Ionicons name="warning-outline" size={13} color={V4.red} />
                <Text style={styles.triggerText}>{rec.triggerReason}</Text>
            </View>

            <View style={styles.analysis}>
                <View style={styles.row}>
                    <Ionicons name="sparkles" size={14} color={V4.red} />
                    <Text style={styles.analysisLabel}>AI 감독관 분석</Text>
                </View>
                <StreamText text={rec.analysisContent ?? ''} style={styles.analysisText} maxDuration={1400} />
            </View>

            <View style={styles.divider} />

            <View style={[styles.row, styles.actionHead]}>
                <Ionicons name="flash-outline" size={14} color={V4.ink3} />
                <Text style={styles.actionLabel}>재설계된 액션</Text>
            </View>

            <View style={styles.actionBox}>
                <Text style={styles.actionTitle}>{rec.recommendedTitle}</Text>
                <Text style={styles.actionDesc}>{rec.recommendedDescription}</Text>
                <View style={styles.badgeRow}>
                    <View style={styles.badge}>
                        <Ionicons name="calendar-outline" size={12} color={V4.ink2} />
                        <Text style={styles.badgeText}>
                            {rec.recommendedRecurrenceRule === 'DAILY' ? '매일' : '매주'}
                        </Text>
                    </View>
                    <View style={[styles.badge, styles.badgeRed]}>
                        <Ionicons name="trophy-outline" size={12} color={V4.red} />
                        <Text style={[styles.badgeText, styles.badgeTextRed]}>성공률 </Text>
                        <MorphText value={`${rec.expectedSuccessRate}%`} style={[styles.badgeText, styles.badgeTextRed]} stagger={30} />
                    </View>
                </View>
            </View>

            <View style={styles.reason}>
                <View style={styles.row}>
                    <Ionicons name="bulb-outline" size={13} color={V4.ink2} />
                    <Text style={styles.reasonLabel}>추천 이유</Text>
                </View>
                <Text style={styles.reasonText}>{rec.aiReasoning}</Text>
            </View>

            <View style={styles.notice}>
                <Ionicons name="information-circle-outline" size={14} color={V4.ink3} />
                <Text style={styles.noticeText}>승인하면 기존 실패 액션은 새 액션으로 교체돼요.</Text>
            </View>

            {isProcessing ? (
                <View style={styles.processing}>
                    <ActivityIndicator color={V4.red} size="small" />
                    <Text style={styles.processingText}>처리 중...</Text>
                </View>
            ) : (
                <View style={styles.buttonRow}>
                    <Button label="거절" icon="close-circle-outline" variant="ghost" onPress={onReject} style={styles.btnReject} />
                    <Button label="승인하기" icon="checkmark-circle-outline" onPress={onApprove} style={styles.btnApprove} />
                </View>
            )}
        </Card>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1 },
    full: { flex: 1, backgroundColor: V4.bg },
    row: { flexDirection: 'row', alignItems: 'center', gap: 6 },

    hero: { flexDirection: 'row', alignItems: 'center', gap: 10, overflow: 'hidden' },
    heroTitle: { ...T.h, color: V4.ink },
    heroSub: { ...T.small, color: V4.ink2, marginTop: 4 },

    goalLabel: { ...T.caption, color: V4.ink3 },
    goalTitle: { ...T.title, fontSize: 22, lineHeight: 28, color: V4.ink, marginTop: 6 },

    sectionLabel: { ...T.caption, color: V4.ink3, marginBottom: 10 },
    inputLabel: { marginTop: 18 },
    presetRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    chip: {
        flexDirection: 'row', alignItems: 'center', gap: 4,
        borderRadius: R4.full, paddingHorizontal: 14, paddingVertical: 9,
        backgroundColor: V4.surface, borderWidth: 1.5, borderColor: 'transparent',
    },
    chipOn: { backgroundColor: V4.redSoft, borderColor: V4.redTint },
    chipText: { ...T.small, color: V4.ink2 },
    chipTextOn: { fontFamily: 'WantedSans-SemiBold', color: V4.red },
    input: {
        ...T.body, color: V4.ink, minHeight: 96,
        backgroundColor: V4.surface, borderRadius: R4.md, padding: 14,
        borderWidth: 1.5, borderColor: 'transparent',
    },
    inputFocus: { backgroundColor: V4.bg, borderColor: V4.red },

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

    errorCard: { alignItems: 'center', gap: 12, paddingVertical: 28 },
    errorText: { ...T.body, color: V4.ink2, textAlign: 'center' },

    contextTitle: { ...T.bodyB, color: V4.ink },
    contextText: { ...T.small, color: V4.ink2, marginTop: 6 },

    empty: { alignItems: 'center', gap: 8, paddingVertical: 30 },
    emptyText: { ...T.bodyB, color: V4.ink },
    emptySub: { ...T.small, color: V4.ink3 },
    emptyBtn: { marginTop: 12 },

    trigger: {
        alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 5,
        backgroundColor: V4.redSoft, borderRadius: R4.full, paddingHorizontal: 12, paddingVertical: 6, marginBottom: 14,
    },
    triggerText: { ...T.caption, color: V4.red },

    analysis: { backgroundColor: V4.redSoft, borderRadius: R4.md, padding: 14, gap: 8 },
    analysisLabel: { ...T.caption, color: V4.red },
    analysisText: { ...T.small, color: V4.ink },

    divider: { height: StyleSheet.hairlineWidth, backgroundColor: V4.line, marginVertical: 16 },

    actionHead: { marginBottom: 10 },
    actionLabel: { ...T.caption, color: V4.ink3 },
    actionBox: { backgroundColor: V4.surface, borderRadius: R4.md, padding: 14, marginBottom: 12 },
    actionTitle: { ...T.h, color: V4.ink },
    actionDesc: { ...T.small, color: V4.ink2, marginTop: 6, marginBottom: 12 },
    badgeRow: { flexDirection: 'row', gap: 8 },
    badge: {
        flexDirection: 'row', alignItems: 'center', gap: 4,
        backgroundColor: V4.bg, borderRadius: R4.full, paddingHorizontal: 10, paddingVertical: 5,
    },
    badgeRed: { backgroundColor: V4.redSoft },
    badgeText: { ...T.caption, color: V4.ink2 },
    badgeTextRed: { color: V4.red },

    reason: { backgroundColor: V4.surface, borderRadius: R4.md, padding: 14, gap: 6, marginBottom: 10 },
    reasonLabel: { ...T.caption, color: V4.ink2 },
    reasonText: { ...T.small, color: V4.ink },

    notice: { flexDirection: 'row', alignItems: 'flex-start', gap: 6, paddingHorizontal: 4, marginBottom: 16 },
    noticeText: { flex: 1, ...T.caption, color: V4.ink3 },

    processing: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 16 },
    processingText: { ...T.small, color: V4.ink2 },
    buttonRow: { flexDirection: 'row', gap: 8 },
    btnReject: { flex: 1 },
    btnApprove: { flex: 2 },
});
