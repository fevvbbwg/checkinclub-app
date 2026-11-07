import React, { useRef, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { SURVEY_OPTIONS } from '@/hooks/goal/useCreateGoal';
import Press from '@components/v4/Press';
import Button from '@components/v4/Button';
import { R4, T, V4 } from '@/constants/v4';

function Option({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
    return (
        <Press scale={0.98} haptic="select" onPress={onPress} style={[styles.option, selected && styles.optionOn]}>
            <Text style={styles.optionText}>{label}</Text>
            {selected
                ? <Ionicons name="checkmark-circle" size={22} color={V4.red} />
                : <View style={styles.radio} />}
        </Press>
    );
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

/** 설문은 한 화면에 한 질문. 고르면 바로 다음 질문으로 넘어가고, 마지막에 자유롭게 덧붙인다 */
export default function GoalSurveyStep(props: GoalSurveyStepProps) {
    const {
        title,
        lifestyle, setLifestyle, availableTime, setAvailableTime,
        hardTime, setHardTime, experienceLevel, setExperienceLevel,
        pastAttempt, setPastAttempt, motivation, setMotivation,
        userContext, setUserContext, loading, loadingAdditional, handleNext,
    } = props;

    const questions = [
        { q: '지금 어떤 상황인가요?', opts: SURVEY_OPTIONS.lifestyle, val: lifestyle, set: setLifestyle },
        { q: '하루에 쓸 수 있는 시간은\n얼마인가요?', opts: SURVEY_OPTIONS.availableTime, val: availableTime, set: setAvailableTime },
        { q: '가장 힘든 시간대는 언제인가요?', opts: SURVEY_OPTIONS.hardTime, val: hardTime, set: setHardTime },
        { q: '이 분야 경험은 어느 정도인가요?', opts: SURVEY_OPTIONS.experienceLevel, val: experienceLevel, set: setExperienceLevel },
        { q: '비슷한 목표를\n시도한 적 있나요?', opts: SURVEY_OPTIONS.pastAttempt, val: pastAttempt, set: setPastAttempt },
        { q: '가장 큰 동기는 무엇인가요?', opts: SURVEY_OPTIONS.motivation, val: motivation, set: setMotivation },
    ];

    const firstOpen = questions.findIndex((q) => !q.val);
    const [index, setIndex] = useState(firstOpen === -1 ? questions.length : firstOpen);
    const [focus, setFocus] = useState(false);
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

    const busy = loading || loadingAdditional;
    const onExtra = index >= questions.length;
    const current = questions[index];

    const pick = (value: string) => {
        current.set(value);
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(() => setIndex((i) => i + 1), 180);
    };

    return (
        <View style={styles.wrap}>
            <Text style={styles.goal} numberOfLines={2}>{title}</Text>

            <View style={styles.progressRow}>
                {index > 0 ? (
                    <Press scale={0.94} onPress={() => setIndex((i) => i - 1)} hitSlop={10} style={styles.prev}>
                        <Ionicons name="chevron-back" size={15} color={V4.ink2} />
                        <Text style={styles.prevText}>이전 질문</Text>
                    </Press>
                ) : <View />}
                <Text style={styles.count}>
                    {Math.min(index + 1, questions.length + 1)} / {questions.length + 1}
                </Text>
            </View>

            {!onExtra ? (
                <Animated.View key={index} entering={FadeIn.duration(180)} style={styles.page}>
                    <Text style={styles.q}>{current.q}</Text>
                    <View style={styles.options}>
                        {current.opts.map((opt: { value: string; label: string }) => (
                            <Option
                                key={opt.value}
                                label={opt.label}
                                selected={current.val === opt.value}
                                onPress={() => pick(opt.value)}
                            />
                        ))}
                    </View>
                </Animated.View>
            ) : (
                <Animated.View key="extra" entering={FadeIn.duration(180)} style={styles.page}>
                    <Text style={styles.q}>감독관이 더 알아 두면{'\n'}좋은 게 있나요?</Text>
                    <Text style={styles.sub}>없으면 비워 두고 넘어가도 돼요.</Text>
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
                    <Button
                        label={loadingAdditional ? 'AI가 추가 질문을 만드는 중...' : '다음'}
                        onPress={handleNext}
                        disabled={busy}
                    />
                </Animated.View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    wrap: { gap: 12 },
    goal: { ...T.small, color: V4.ink3 },
    progressRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 28 },
    prev: { flexDirection: 'row', alignItems: 'center', gap: 2 },
    prevText: { ...T.small, color: V4.ink2 },
    count: { ...T.caption, color: V4.ink3, fontVariant: ['tabular-nums'] },

    page: { gap: 16 },
    q: { ...T.title, color: V4.ink },
    sub: { ...T.body, color: V4.ink2, marginTop: -8 },
    options: { gap: 10, marginTop: 6 },
    option: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12,
        minHeight: 60, paddingHorizontal: 18,
        backgroundColor: V4.bg, borderRadius: R4.md, borderCurve: 'continuous',
        borderWidth: 1.5, borderColor: 'transparent',
    },
    optionOn: { backgroundColor: V4.redSoft, borderColor: V4.red },
    optionText: { ...T.bodyB, fontSize: 16, color: V4.ink, flex: 1 },
    radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: V4.ink4 },

    input: {
        ...T.body, color: V4.ink,
        backgroundColor: V4.bg, borderRadius: R4.md, borderCurve: 'continuous',
        borderWidth: 1.5, borderColor: 'transparent',
        paddingHorizontal: 16, paddingVertical: 13, minHeight: 110, textAlignVertical: 'top',
    },
    inputFocus: { backgroundColor: V4.bg, borderColor: V4.red },
});
