import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { GoalValidationResponse } from '@/types/goal';
import SupervisorSays from '@components/supervisor/SupervisorSays';
import Card from '@components/v4/Card';
import Button from '@components/v4/Button';
import Progress from '@components/v4/Progress';
import MorphText from '@components/v4/MorphText';
import Aura from '@components/v4/Aura';
import { R4, T, V4 } from '@/constants/v4';

interface Props {
    validation: GoalValidationResponse;
    title: string;
    setTitle: (v: string) => void;
    applyRefinedGoal: () => void;
    handleBack: () => void;
    handleNext: () => void;
}

const rise = (i: number) => FadeInDown.delay(60 + Math.min(i, 8) * 60).springify().damping(18).stiffness(170);

export default function GoalValidateStep({ validation, title, setTitle, applyRefinedGoal, handleBack, handleNext }: Props) {
    const valid = validation.valid ?? validation.isValid ?? false;
    const checks = validation.principleChecks ?? [];
    const refined = validation.refinedGoal;
    const score = validation.score ?? 0;
    const [focus, setFocus] = useState(false);
    const applied = !!refined?.title && title.trim() === refined.title.trim();

    return (
        <View style={styles.wrap}>
            <Animated.View entering={rise(0)}>
                <SupervisorSays
                    mood={valid ? 'happy' : 'idle'}
                    title="AI 감독관 목표 점검"
                    subtitle={valid ? '좋아요! 객관적으로 측정 가능한 목표예요.' : '조금 더 구체적으로 다듬으면 완주 확률이 올라가요.'}
                />
            </Animated.View>

            {refined ? (
                <Animated.View entering={rise(3)}>
                    <Card tone="red" padding={18} style={styles.refined}>
                        <Aura height={180} strength={0.7} fade={null} />
                        <View style={styles.refinedHead}>
                            <Text style={styles.refinedTitle}>AI가 제안한 구체적인 목표</Text>
                        </View>

                        {!!refined.title && !applied && <Text style={styles.refinedText}>{refined.title}</Text>}

                        <View style={styles.chipRow}>
                            {refined.metric ? <View style={styles.chip}><Text style={styles.chipText}>지표 · {refined.metric}</Text></View> : null}
                            {refined.targetValue != null ? (
                                <View style={styles.chip}><Text style={styles.chipText}>목표 · {refined.targetValue}{refined.unit ?? ''}</Text></View>
                            ) : null}
                            {refined.durationDays != null ? <View style={styles.chip}><Text style={styles.chipText}>기간 · {refined.durationDays}일</Text></View> : null}
                        </View>

                        {refined.rationale ? <Text style={styles.rationale}>{refined.rationale}</Text> : null}

                        {!!refined.title && !applied && (
                            <Button label="이 문장으로 바꾸기" onPress={applyRefinedGoal} style={styles.applyBtn} />
                        )}

                        <Text style={styles.editLabel}>{applied ? '바꾼 목표 — 더 고쳐도 돼요' : '내 목표 — 직접 고쳐도 돼요'}</Text>
                        <TextInput
                            style={[styles.input, focus && styles.inputFocus]}
                            value={title}
                            onChangeText={setTitle}
                            placeholder="목표를 입력하세요"
                            placeholderTextColor={V4.ink4}
                            multiline
                            onFocus={() => setFocus(true)}
                            onBlur={() => setFocus(false)}
                        />
                    </Card>
                </Animated.View>
            ) : null}

            <Animated.View entering={rise(1)}>
                <Card padding={0}>
                    <View style={styles.scoreBox}>
                        <View style={styles.scoreRow}>
                            <Text style={styles.scoreLabel}>SMART 점수</Text>
                            <View style={styles.scoreValueRow}>
                                <MorphText value={score} style={[styles.scoreValue, !valid && { color: V4.red }]} />
                                <Text style={styles.scoreUnit}>점</Text>
                            </View>
                        </View>
                        <Progress percent={Math.max(0, Math.min(100, score))} height={8} delay={160} />
                    </View>

                    {checks.map((c, i) => (
                        <Animated.View key={c.key} entering={rise(i + 2)} style={styles.checkRow}>
                            <Ionicons
                                name={c.passed ? 'checkmark-circle' : 'close-circle'}
                                size={20}
                                color={c.passed ? V4.red : V4.ink4}
                            />
                            <View style={styles.flex}>
                                <Text style={styles.checkLabel}>{c.label}</Text>
                                <Text style={styles.checkReason}>{c.reason}</Text>
                            </View>
                        </Animated.View>
                    ))}
                </Card>
            </Animated.View>

            {validation.clarifyingQuestion ? (
                <Animated.View entering={rise(4)} style={styles.note}>
                    <Ionicons name="bulb-outline" size={16} color={V4.ink2} />
                    <Text style={styles.noteText}>{validation.clarifyingQuestion}</Text>
                </Animated.View>
            ) : null}

            <Animated.View entering={rise(5)} style={styles.btnRow}>
                <Button label="이전" variant="secondary" onPress={handleBack} style={styles.backBtn} />
                <Button label="이 목표로 계속" icon="chevron-forward" onPress={handleNext} style={styles.nextBtn} />
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    wrap: { gap: 14 },
    flex: { flex: 1 },

    scoreBox: { padding: 18, gap: 12 },
    scoreRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
    scoreLabel: { ...T.small, color: V4.ink3 },
    scoreValueRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 2 },
    scoreValue: { ...T.num, color: V4.ink },
    scoreUnit: { ...T.small, color: V4.ink3, marginBottom: 3 },

    checkRow: {
        flexDirection: 'row', alignItems: 'flex-start', gap: 10,
        paddingHorizontal: 18, paddingVertical: 13,
        borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: V4.line,
    },
    checkLabel: { ...T.bodyB, fontSize: 14, color: V4.ink },
    checkReason: { ...T.small, color: V4.ink3, marginTop: 2 },

    refined: { overflow: 'hidden', gap: 12 },
    refinedHead: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    refinedTitle: { ...T.caption, color: V4.red },
    refinedText: { ...T.h, color: V4.ink },
    editLabel: { ...T.caption, color: V4.ink3, marginTop: 4 },
    input: {
        ...T.body, color: V4.ink,
        backgroundColor: V4.bg, borderRadius: R4.md,
        borderWidth: 1.5, borderColor: 'transparent',
        paddingHorizontal: 16, paddingVertical: 13, minHeight: 64, textAlignVertical: 'top',
    },
    inputFocus: { borderColor: V4.red },

    chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
    chip: { backgroundColor: V4.bg, borderRadius: R4.full, paddingHorizontal: 10, paddingVertical: 5 },
    chipText: { ...T.caption, color: V4.ink2 },

    rationale: { ...T.small, color: V4.ink2 },
    applyBtn: { marginTop: 2 },

    note: {
        flexDirection: 'row', alignItems: 'center', gap: 8,
        backgroundColor: V4.bg, borderRadius: R4.md, padding: 14,
    },
    noteText: { flex: 1, ...T.small, color: V4.ink2 },

    btnRow: { flexDirection: 'row', gap: 10, marginTop: 4 },
    backBtn: { flex: 1 },
    nextBtn: { flex: 2 },
});
