import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { SURVEY_OPTIONS } from '@/hooks/goal/useCreateGoal';
import SupervisorSays from '@components/supervisor/SupervisorSays';
import Card from '@components/v4/Card';
import Press from '@components/v4/Press';
import Button from '@components/v4/Button';
import { R4, T, V4 } from '@/constants/v4';

const rise = (i: number) => FadeInDown.delay(60 + Math.min(i, 8) * 55).springify().damping(18).stiffness(170);

/** 고르면 연한 빨강으로 물들고 체크가 튀어나온다 */
function Pill({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
    return (
        <Press scale={0.94} haptic="select" onPress={onPress} style={[styles.pill, selected && styles.pillOn]}>
            {selected && (
                <Animated.View entering={ZoomIn.springify().damping(12)}>
                    <Ionicons name="checkmark" size={14} color={V4.red} />
                </Animated.View>
            )}
            <Text style={[styles.pillText, selected && styles.pillTextOn]}>{label}</Text>
        </Press>
    );
}

function formatDisplayDate(date: Date | null) {
    if (!date) return '날짜를 선택하세요';
    return date.toLocaleDateString('ko-KR');
}

interface GoalSurveyStepProps {
    title: string;
    startDate: Date | null;
    targetDate: Date | null;
    lifestyle: string; setLifestyle: (val: string) => void;
    availableTime: string; setAvailableTime: (val: string) => void;
    hardTime: string; setHardTime: (val: string) => void;
    experienceLevel: string; setExperienceLevel: (val: string) => void;
    pastAttempt: string; setPastAttempt: (val: string) => void;
    motivation: string; setMotivation: (val: string) => void;
    userContext: string; setUserContext: (val: string) => void;
    loading: boolean;
    loadingAdditional: boolean;
    handleBack: () => void;
    handleNext: () => void;
}

export default function GoalSurveyStep(props: GoalSurveyStepProps) {
    const {
        title, startDate, targetDate,
        lifestyle, setLifestyle, availableTime, setAvailableTime,
        hardTime, setHardTime, experienceLevel, setExperienceLevel,
        pastAttempt, setPastAttempt, motivation, setMotivation,
        userContext, setUserContext, loading, loadingAdditional, handleBack, handleNext,
    } = props;
    const [focus, setFocus] = useState(false);

    const questions = [
        { q: 'Q1. 어떤 상황인가요?', opts: SURVEY_OPTIONS.lifestyle, val: lifestyle, set: setLifestyle },
        { q: 'Q2. 하루에 쓸 수 있는 시간은?', opts: SURVEY_OPTIONS.availableTime, val: availableTime, set: setAvailableTime },
        { q: 'Q3. 가장 힘든 시간대는?', opts: SURVEY_OPTIONS.hardTime, val: hardTime, set: setHardTime },
        { q: 'Q4. 관련 경험은?', opts: SURVEY_OPTIONS.experienceLevel, val: experienceLevel, set: setExperienceLevel },
        { q: 'Q5. 비슷한 목표를 시도한 적 있나요?', opts: SURVEY_OPTIONS.pastAttempt, val: pastAttempt, set: setPastAttempt },
        { q: 'Q6. 주요 동기는 무엇인가요?', opts: SURVEY_OPTIONS.motivation, val: motivation, set: setMotivation },
    ];

    const busy = loading || loadingAdditional;

    return (
        <View style={styles.wrap}>
            <Press scale={0.94} onPress={handleBack} style={styles.backRow}>
                <Ionicons name="chevron-back" size={16} color={V4.red} />
                <Text style={styles.backText}>목표 수정</Text>
            </Press>

            <Animated.View entering={rise(0)}>
                <SupervisorSays
                    title="나의 상황을 알려주세요!"
                    subtitle="더 잘 맞는 코스를 설계하려면 몇 가지를 알아야 해요."
                />
            </Animated.View>

            <Animated.View entering={rise(1)}>
                <Card padding={18}>
                    <View style={styles.goalHead}>
                        <Ionicons name="flag" size={14} color={V4.red} />
                        <Text style={styles.goalLabel}>설계할 목표</Text>
                    </View>
                    <Text style={styles.goalTitle}>{title}</Text>
                    <Text style={styles.goalDate}>시작 {formatDisplayDate(startDate)} · 마감 {formatDisplayDate(targetDate)}</Text>
                </Card>
            </Animated.View>

            {questions.map((item, i) => {
                const answered = !!item.val;
                return (
                    <Animated.View key={i} entering={rise(i + 2)} style={styles.section}>
                        <View style={styles.qHead}>
                            {/* 번호 칩은 답하면 빨갛게 — 어디까지 했는지 한눈에 */}
                            <View style={[styles.qChip, answered && styles.qChipOn]}>
                                <Text style={[styles.qChipText, answered && styles.qChipTextOn]}>{`Q${i + 1}`}</Text>
                            </View>
                            <Text style={styles.qText}>{item.q.replace(/^Q\d\.\s*/, '')}</Text>
                        </View>
                        <View style={styles.pills}>
                            {item.opts.map((opt: any) => (
                                <Pill key={opt.value} label={opt.label} selected={item.val === opt.value} onPress={() => item.set(opt.value)} />
                            ))}
                        </View>
                    </Animated.View>
                );
            })}

            <Animated.View entering={rise(8)} style={styles.section}>
                <View style={styles.qHead}>
                    <Text style={styles.label}>추가로 알려줄 것</Text>
                    <View style={styles.need}>
                        <Text style={styles.needText}>선택</Text>
                    </View>
                </View>
                <TextInput
                    style={[styles.input, focus && styles.inputFocus]}
                    placeholder="예: 무릎이 안 좋아요, 야근이 많아요..."
                    placeholderTextColor={V4.ink4}
                    value={userContext}
                    onChangeText={setUserContext}
                    multiline
                    editable={!loading}
                    onFocus={() => setFocus(true)}
                    onBlur={() => setFocus(false)}
                />
            </Animated.View>

            <Button
                label={loadingAdditional ? 'AI가 추가 질문 생성 중...' : '다음 →'}
                icon={loadingAdditional ? 'sparkles' : undefined}
                onPress={handleNext}
                disabled={busy}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    wrap: { gap: 18 },

    backRow: { flexDirection: 'row', alignItems: 'center', gap: 2, alignSelf: 'flex-start' },
    backText: { ...T.caption, color: V4.red },

    goalHead: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    goalLabel: { ...T.caption, color: V4.red },
    goalTitle: { ...T.h, color: V4.ink, marginTop: 8 },
    goalDate: { ...T.small, color: V4.ink3, marginTop: 6 },

    section: { gap: 10 },
    qHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    qChip: { borderRadius: R4.full, backgroundColor: V4.surface, paddingHorizontal: 8, paddingVertical: 3 },
    qChipOn: { backgroundColor: V4.red },
    qChipText: { ...T.caption, fontSize: 11, color: V4.ink3 },
    qChipTextOn: { color: V4.onRed },
    qText: { flex: 1, ...T.bodyB, color: V4.ink },
    pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    pill: {
        flexDirection: 'row', alignItems: 'center', gap: 4,
        backgroundColor: V4.surface, borderRadius: R4.full,
        borderWidth: 1.5, borderColor: 'transparent',
        paddingHorizontal: 14, paddingVertical: 9,
    },
    pillOn: { backgroundColor: V4.redSoft, borderColor: V4.redTint },
    pillText: { ...T.small, color: V4.ink2 },
    pillTextOn: { color: V4.red, fontFamily: 'Pretendard-SemiBold' },

    label: { ...T.bodyB, color: V4.ink },
    need: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: R4.full, backgroundColor: V4.surface },
    needText: { ...T.caption, fontSize: 11, color: V4.ink3 },
    input: {
        ...T.body, color: V4.ink,
        backgroundColor: V4.surface, borderRadius: R4.md,
        borderWidth: 1.5, borderColor: 'transparent',
        paddingHorizontal: 16, paddingVertical: 13, minHeight: 72, textAlignVertical: 'top',
    },
    inputFocus: { backgroundColor: V4.bg, borderColor: V4.red },
});
