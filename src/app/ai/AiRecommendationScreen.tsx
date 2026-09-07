import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    TextInput,
    StyleSheet,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withRepeat,
    withSequence,
    withTiming,
    withSpring,
    Easing,
} from 'react-native-reanimated';
import { useAIRecommendation } from '@hooks/aiSupervisor/useAiSupervisor';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Spacing, Radius } from '@/constants/theme';
import { AIRecommendationResponse } from '@/types/goal';
import CheckinCarCharacter from '@/components/character/CheckinCarCharacter';
import type { CheckinCarEmotion } from '@/components/character/characterTypes';

const REDESIGN_PRESETS = [
    '너무 어려워요',
    '시간이 부족해요',
    '의욕이 떨어졌어요',
    '다른 방법을 시도해보고 싶어요',
    '목표 방향이 바뀌었어요',
    '기타',
];

function FloatingCharacter({ emotion }: { emotion: CheckinCarEmotion }) {
    const floatY = useSharedValue(0);
    const scale  = useSharedValue(0.88);

    useEffect(() => {
        scale.value = withSpring(1, { damping: 8, stiffness: 160 }, () => {
            floatY.value = withRepeat(
                withSequence(
                    withTiming(-6, { duration: 1100, easing: Easing.inOut(Easing.sin) }),
                    withTiming(0,  { duration: 1100, easing: Easing.inOut(Easing.sin) })
                ),
                -1,
                true
            );
        });
    }, []);

    const animStyle = useAnimatedStyle(() => ({
        transform: [{ translateY: floatY.value }, { scale: scale.value }],
    }));

    return (
        <Animated.View style={animStyle}>
            <CheckinCarCharacter emotion={emotion} width={100} height={100} />
        </Animated.View>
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

    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    const needsReasonInput = isRedesignMode && !reason;
    const [phase, setPhase] = useState<'input' | 'analyzing'>(
        needsReasonInput ? 'input' : 'analyzing'
    );
    const [reasonInput, setReasonInput] = useState('');
    const [selectedPreset, setSelectedPreset] = useState<string | null>(null);

    const {
        recommendations,
        loading,
        loadError,
        processingId,
        handleApprove,
        handleReject,
        moveToMain,
        loadRecommendations,
    } = useAIRecommendation();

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
            <SafeAreaView style={S.screen}>
                <KeyboardAvoidingView
                    style={{ flex: 1 }}
                    behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                >
                    <ScrollView
                        contentContainerStyle={styles.content}
                        showsVerticalScrollIndicator={false}
                        keyboardShouldPersistTaps="handled"
                    >
                        <TouchableOpacity style={styles.backBtn} onPress={moveToMain}>
                            <Ionicons name="chevron-back" size={18} color={C.primary} />
                            <Text style={[S.bodyS, S.textRed]}>취소</Text>
                        </TouchableOpacity>

                        <View style={styles.titleSection}>
                            <FloatingCharacter emotion="instruct" />
                            <Text style={[S.h2, { marginTop: Spacing.lg, marginBottom: Spacing.sm, textAlign: 'center' }]}>
                                재설계 이유를 알려주세요
                            </Text>
                            <Text style={[S.bodyS, { color: C.text400, textAlign: 'center', lineHeight: 18 }]}>
                                이유를 알면 AI가 더 딱 맞는{'\n'}코스를 다시 짜줄 수 있어요.
                            </Text>
                        </View>

                        {!!goalTitle && (
                            <View style={[styles.goalTitleCard, { backgroundColor: C.bg300, borderColor: C.border100 }]}>
                                <Text style={[styles.goalLabel, { color: C.text400 }]}>대상 목표</Text>
                                <Text style={[styles.goalBigTitle, { color: C.text100 }]}>{goalTitle}</Text>
                            </View>
                        )}

                        <View style={[styles.presetCard, { backgroundColor: C.bg300, borderColor: C.border100 }]}>
                            <Text style={[styles.presetLabel, { color: C.text300 }]}>빠른 선택</Text>
                            <View style={styles.presetRow}>
                                {REDESIGN_PRESETS.map((preset) => {
                                    const isSelected = selectedPreset === preset;
                                    return (
                                        <TouchableOpacity
                                            key={preset}
                                            onPress={() => setSelectedPreset(isSelected ? null : preset)}
                                            style={[
                                                styles.presetChip,
                                                {
                                                    backgroundColor: isSelected ? C.primaryGlow : C.bg400,
                                                    borderColor: isSelected ? C.primaryBorder : C.border100,
                                                },
                                            ]}
                                            activeOpacity={0.75}
                                        >
                                            {isSelected && (
                                                <Ionicons name="checkmark-circle" size={12} color={C.primary} />
                                            )}
                                            <Text style={[styles.presetChipText, { color: isSelected ? C.primary : C.text300 }]}>
                                                {preset}
                                            </Text>
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>

                            {(selectedPreset === '기타' || selectedPreset === null) && (
                                <>
                                    <Text style={[styles.presetLabel, { color: C.text300, marginTop: Spacing.lg }]}>
                                        {selectedPreset === '기타' ? '직접 입력' : '또는 직접 입력'}
                                    </Text>
                                    <TextInput
                                        style={[
                                            styles.reasonInput,
                                            {
                                                backgroundColor: C.bg400,
                                                borderColor: reasonInput.trim() ? C.primaryBorder : C.border100,
                                                color: C.text100,
                                            },
                                        ]}
                                        placeholder="재설계 이유를 자유롭게 적어주세요..."
                                        placeholderTextColor={C.text400}
                                        multiline
                                        numberOfLines={3}
                                        value={reasonInput}
                                        onChangeText={(text) => {
                                            setReasonInput(text);
                                            if (text.trim()) setSelectedPreset('기타');
                                            else if (selectedPreset === '기타') setSelectedPreset(null);
                                        }}
                                        textAlignVertical="top"
                                    />
                                </>
                            )}
                        </View>

                        <TouchableOpacity
                            style={[
                                S.btnPrimary,
                                !canSubmit && { backgroundColor: C.text500 },
                            ]}
                            onPress={handleSubmitReason}
                            disabled={!canSubmit}
                            activeOpacity={0.85}
                        >
                            <View style={styles.rowCenterGap}>
                                <Ionicons name="sparkles-outline" size={16} color="#fff" />
                                <Text style={S.btnPrimaryText}>AI 재설계 시작</Text>
                            </View>
                        </TouchableOpacity>
                    </ScrollView>
                </KeyboardAvoidingView>
            </SafeAreaView>
        );
    }

    if (loading) {
        return (
            <SafeAreaView style={S.screen}>
                <View style={S.loadingBox}>
                    <FloatingCharacter emotion="instruct" />
                    <ActivityIndicator size="small" color={C.primary} style={{ marginTop: Spacing.lg }} />
                    <Text style={S.loadingText}>
                        {isRedesignMode ? 'AI가 재설계 코스를 분석 중...' : 'AI 감독관 분석 중...'}
                    </Text>
                </View>
            </SafeAreaView>
        );
    }

    if (loadError) {
        return (
            <SafeAreaView style={S.screen}>
                <View style={[S.loadingBox, { padding: Spacing.xxxl }]}>
                    <Ionicons name="alert-circle-outline" size={48} color={C.warning} />
                    <Text style={[S.h4, { marginTop: Spacing.lg, textAlign: 'center' }]}>
                        AI 추천을 불러오지 못했어요
                    </Text>
                    <Text
                        style={[
                            S.bodyS,
                            { color: C.text400, textAlign: 'center', marginTop: Spacing.sm, lineHeight: 18 },
                        ]}
                    >
                        {loadError}
                    </Text>
                    <TouchableOpacity
                        style={[S.btnPrimary, { marginTop: Spacing.xl, paddingHorizontal: Spacing.xxl }]}
                        onPress={moveToMain}
                    >
                        <Text style={S.btnPrimaryText}>메인으로 돌아가기</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={S.screen}>
            <ScrollView
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >
                <TouchableOpacity style={styles.backBtn} onPress={moveToMain}>
                    <Ionicons name="chevron-back" size={18} color={C.primary} />
                    <Text style={[S.bodyS, S.textRed]}>메인으로</Text>
                </TouchableOpacity>

                {!!goalTitle && (
                    <View
                        style={[
                            styles.goalTitleCard,
                            { backgroundColor: C.bg300, borderColor: C.border100 },
                        ]}
                    >
                        <Text style={[styles.goalLabel, { color: C.text400 }]}>대상 목표</Text>
                        <Text style={[styles.goalBigTitle, { color: C.text100 }]}>
                            {goalTitle}
                        </Text>
                    </View>
                )}

                {isRedesignMode && (
                    <View
                        style={[
                            styles.contextCard,
                            { backgroundColor: C.bg300, borderColor: C.border100 },
                        ]}
                    >
                        <View style={styles.contextHeader}>
                            <Ionicons name="warning-outline" size={16} color={C.warning} />
                            <Text style={[styles.contextTitle, { color: C.text100 }]}>
                                재설계 요청
                            </Text>
                        </View>

                        {!!parsedTaskId && (
                            <Text style={[styles.contextText, { color: C.text300 }]}>
                                대상 task ID: {parsedTaskId}
                            </Text>
                        )}

                        {!!reason && (
                            <Text style={[styles.contextText, { color: C.text300 }]}>
                                실패 이유: {reason}
                            </Text>
                        )}
                    </View>
                )}

                <View style={styles.titleSection}>
                    <FloatingCharacter emotion={isRedesignMode ? 'annoyed' : 'instruct'} />

                    <Text style={[S.h2, { marginTop: Spacing.lg, marginBottom: Spacing.sm }]}>
                        {isRedesignMode ? 'AI 재설계 추천' : 'AI 감독관의 제안'}
                    </Text>

                    <Text
                        style={[
                            S.bodyS,
                            {
                                color: C.text400,
                                textAlign: 'center',
                                lineHeight: 18,
                            },
                        ]}
                    >
                        {isRedesignMode
                            ? '놓친 이유를 반영해서\n더 현실적인 코스로 다시 제안할게요.'
                            : '연속 실패 패턴을 분석했어요.\n더 쉬운 방법으로 같은 목표를 달성해봐요!'}
                    </Text>
                </View>

                {recommendations.length === 0 ? (
                    <View style={[S.emptyBox, { padding: Spacing.xxxl }]}>
                        <CheckinCarCharacter emotion="sad" width={90} height={90} />
                        <Text style={[S.emptyText, { marginTop: Spacing.lg }]}>
                            현재 대기 중인 AI 제안이 없어요
                        </Text>
                        <Text style={S.emptySubText}>
                            {isRedesignMode
                                ? '지금은 재설계할 추천안이 없어요.'
                                : '계속 레이스를 달려봐요!'}
                        </Text>

                        <TouchableOpacity
                            style={[
                                S.btnPrimary,
                                {
                                    paddingHorizontal: Spacing.xxl,
                                    height: 44,
                                    marginTop: Spacing.xl,
                                },
                            ]}
                            onPress={moveToMain}
                        >
                            <Text style={S.btnPrimaryText}>메인으로 돌아가기</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    recommendations.map((rec) => (
                        <RecommendationCard
                            key={rec.recommendationId}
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
                    ))
                )}
            </ScrollView>
        </SafeAreaView>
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
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    return (
        <View
            style={[
                styles.card,
                { backgroundColor: C.bg300, borderColor: C.border100 },
                theme.shadows.red,
            ]}
        >
            <View style={[S.badgeWarning, { marginBottom: Spacing.lg }]}>
                <View style={styles.rowCenterGap}>
                    <Ionicons name="warning-outline" size={13} color={C.warning} />
                    <Text style={S.badgeWarningText}>{rec.triggerReason}</Text>
                </View>
            </View>

            <View
                style={[
                    styles.analysisBox,
                    { backgroundColor: C.bg500, borderLeftColor: C.primary },
                ]}
            >
                <View style={[styles.rowCenterGap, { marginBottom: Spacing.sm }]}>
                    <CheckinCarCharacter emotion="instruct" width={20} height={20} />
                    <Text style={S.label}>AI 감독관 분석</Text>
                </View>
                <Text style={S.bodyS}>{rec.analysisContent}</Text>
            </View>

            <View style={[S.divider, { marginVertical: Spacing.lg }]} />

            <View style={[styles.rowCenterGap, { marginBottom: Spacing.md }]}>
                <Ionicons name="flash-outline" size={14} color={C.text300} />
                <Text style={[S.label, { color: C.text300 }]}>재설계된 액션</Text>
            </View>

            <View
                style={[
                    styles.actionBox,
                    { backgroundColor: C.bg500, borderColor: C.border100 },
                ]}
            >
                <Text style={[S.h4, { marginBottom: Spacing.sm }]}>
                    {rec.recommendedTitle}
                </Text>
                <Text style={[S.bodyS, { marginBottom: Spacing.md }]}>
                    {rec.recommendedDescription}
                </Text>

                <View style={styles.badgeRow}>
                    <View style={[S.badge, styles.badgeInline]}>
                        <Ionicons name="calendar-outline" size={12} color={C.text300} />
                        <Text style={S.badgeText}>
                            {rec.recommendedRecurrenceRule === 'DAILY' ? '매일' : '매주'}
                        </Text>
                    </View>

                    <View style={[S.badge, styles.badgeInline]}>
                        <Ionicons name="trophy-outline" size={12} color={C.text300} />
                        <Text style={S.badgeText}>성공률 {rec.expectedSuccessRate}%</Text>
                    </View>
                </View>
            </View>

            <View
                style={[
                    styles.reasonBox,
                    { backgroundColor: C.successBg, borderColor: C.successBorder },
                ]}
            >
                <View style={[styles.rowCenterGap, { marginBottom: Spacing.xs }]}>
                    <Ionicons name="bulb-outline" size={13} color={C.success} />
                    <Text style={[S.label, { color: C.success }]}>추천 이유</Text>
                </View>
                <Text style={S.bodyS}>{rec.aiReasoning}</Text>
            </View>

            <View
                style={[
                    styles.noticeBox,
                    { backgroundColor: C.bg400, borderColor: C.border100 },
                ]}
            >
                <Ionicons name="information-circle-outline" size={14} color={C.info} />
                <Text
                    style={[
                        S.caption,
                        {
                            color: C.text300,
                            marginLeft: Spacing.xs,
                            flex: 1,
                            lineHeight: 18,
                        },
                    ]}
                >
                    승인하면 기존 실패 액션은 새 액션으로 교체돼요.
                </Text>
            </View>

            {isProcessing ? (
                <View style={styles.processingBox}>
                    <ActivityIndicator color={C.primary} size="small" />
                    <Text style={[S.bodyS, { marginLeft: Spacing.sm }]}>처리 중...</Text>
                </View>
            ) : (
                <View style={styles.buttonRow}>
                    <TouchableOpacity style={[S.btnOutline, { flex: 1 }]} onPress={onReject}>
                        <View style={styles.rowCenterGap}>
                            <Ionicons name="close-circle-outline" size={16} color={C.text400} />
                            <Text style={S.btnOutlineText}>거절</Text>
                        </View>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[S.btnPrimary, { flex: 2 }, theme.shadows.red]}
                        onPress={onApprove}
                    >
                        <View style={styles.rowCenterGap}>
                            <Ionicons name="checkmark-circle-outline" size={16} color="#fff" />
                            <Text style={S.btnPrimaryText}>승인하기</Text>
                        </View>
                    </TouchableOpacity>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    content: {
        padding: Spacing.xl,
        paddingBottom: 60,
    },
    backBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: Spacing.xxl,
    },
    titleSection: {
        alignItems: 'center',
        marginBottom: Spacing.xxxl,
    },
    contextCard: {
        borderWidth: 1.5,
        borderRadius: Radius.lg,
        padding: Spacing.lg,
        marginBottom: Spacing.xl,
    },
    contextHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: Spacing.sm,
        gap: 6,
    },
    contextTitle: {
        fontSize: 12,
        fontWeight: '400',
    },
    contextText: {
        fontSize: 12,
        lineHeight: 18,
        marginTop: 2,
    },
    card: {
        borderRadius: Radius.lg,
        borderWidth: 1.5,
        padding: Spacing.xl,
        marginBottom: Spacing.xl,
    },
    analysisBox: {
        borderRadius: Radius.md,
        padding: Spacing.md,
        marginBottom: Spacing.lg,
        borderLeftWidth: 3,
    },
    actionBox: {
        borderRadius: Radius.md,
        padding: Spacing.md,
        marginBottom: Spacing.lg,
        borderWidth: 1.5,
    },
    reasonBox: {
        borderRadius: Radius.md,
        padding: Spacing.md,
        marginBottom: Spacing.xl,
        borderWidth: 1.5,
    },
    buttonRow: {
        flexDirection: 'row',
        gap: Spacing.sm,
    },
    processingBox: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: Spacing.lg,
    },
    rowCenterGap: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    badgeRow: {
        flexDirection: 'row',
        gap: Spacing.sm,
    },
    badgeInline: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    noticeBox: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        borderWidth: 1.5,
        borderRadius: Radius.md,
        padding: Spacing.md,
        marginTop: Spacing.sm,
        marginBottom: Spacing.lg,
    },
    goalTitleCard: {
        borderWidth: 1.5,
        borderRadius: Radius.xl,
        padding: Spacing.xl,
        marginBottom: Spacing.xl,
    },
    goalLabel: {
        fontSize: 12,
        fontWeight: '400',
        marginBottom: Spacing.sm,
    },
    goalBigTitle: {
        fontSize: 24,
        fontWeight: '400',
        lineHeight: 32,
    },

    presetCard: {
        borderWidth: 1.5,
        borderRadius: Radius.xl,
        padding: Spacing.xl,
        marginBottom: Spacing.xl,
    },
    presetLabel: {
        fontSize: 12,
        fontWeight: '400',
        letterSpacing: 0.4,
        marginBottom: Spacing.md,
    },
    presetRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: Spacing.sm,
    },
    presetChip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        borderWidth: 1.5,
        borderRadius: Radius.full,
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
    },
    presetChipText: {
        fontSize: 12,
        fontWeight: '400',
    },
    reasonInput: {
        borderWidth: 1.5,
        borderRadius: Radius.lg,
        padding: Spacing.md,
        fontSize: 12,
        lineHeight: 18,
        minHeight: 90,
        marginTop: Spacing.sm,
    },
});