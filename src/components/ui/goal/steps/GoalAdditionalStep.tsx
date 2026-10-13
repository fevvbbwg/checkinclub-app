import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import Aura from '@components/v4/Aura';
import Button from '@components/v4/Button';
import Card from '@components/v4/Card';
import Press from '@components/v4/Press';
import { R4, T, V4 } from '@/constants/v4';

const rise = (i: number) => FadeInDown.delay(60 + i * 60).springify().damping(18).stiffness(170);

function Pill({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
    return (
        <Press scale={0.94} haptic="select" onPress={onPress} style={[styles.pill, selected && styles.pillOn]}>
            {selected && (
                <Animated.View entering={ZoomIn.springify().damping(12).stiffness(260)}>
                    <Ionicons name="checkmark" size={14} color={V4.red} />
                </Animated.View>
            )}
            <Text style={[styles.pillText, selected && styles.pillTextOn]}>{label}</Text>
        </Press>
    );
}

interface GoalAdditionalStepProps {
    title: string;
    additionalQuestions: any[];
    additionalAnswers: Record<string, string>;
    handleSelectAnswer: (id: string, opt: string) => void;
    loading: boolean;
    loadingAdditional: boolean;
    handleBack: () => void;
    handleCreate: () => void;
}

/** 설문 다음의 추가 질문. 앞 단계와 같은 문법 — 번호 칩, 알약 선택지, 빨간 테두리 입력. */
export default function GoalAdditionalStep({
    title, additionalQuestions, additionalAnswers, handleSelectAnswer,
    loading, loadingAdditional, handleBack, handleCreate,
}: GoalAdditionalStepProps) {
    const [customTexts, setCustomTexts] = useState<Record<string, string>>({});
    const [focused, setFocused] = useState<string | null>(null);

    const handleChipPress = (id: string, opt: string) => {
        setCustomTexts((prev) => ({ ...prev, [id]: '' }));
        handleSelectAnswer(id, opt);
    };
    const handleCustomInput = (id: string, text: string) => {
        setCustomTexts((prev) => ({ ...prev, [id]: text }));
        handleSelectAnswer(id, text);
    };

    const busy = loading || loadingAdditional;

    return (
        <View>
            <Press scale={0.94} onPress={handleBack} style={styles.backRow} hitSlop={8}>
                <Ionicons name="chevron-back" size={16} color={V4.ink2} />
                <Text style={styles.backText}>이전으로</Text>
            </Press>

            <Animated.View entering={rise(0)} style={styles.hero}>
                <View style={styles.heroIcon}>
                    <Ionicons name="sparkles" size={24} color={V4.onRed} />
                </View>
                <Text style={styles.heroTitle}>조금만 더 알려주세요</Text>
                <Text style={styles.heroSub}>더 정확한 코스 설계를 위해 몇 가지만 더 물어볼게요.</Text>
            </Animated.View>

            <Animated.View entering={rise(1)}>
                <Card tone="soft" padding={16} style={styles.goalCard}>
                    <Text style={styles.goalLabel}>설계할 목표</Text>
                    <Text style={styles.goalTitle}>{title}</Text>
                </Card>
            </Animated.View>

            {additionalQuestions.map((q, idx) => {
                const answered = !!additionalAnswers[q.id];
                return (
                    <Animated.View key={q.id} entering={rise(idx + 2)} style={styles.section}>
                        <View style={styles.qHead}>
                            <Text style={[styles.qNo, answered && styles.qNoOn]}>Q{idx + 1}</Text>
                            <Text style={styles.qText}>{q.question}</Text>
                        </View>
                        <View style={styles.pills}>
                            {q.options.map((opt: string) => (
                                <Pill
                                    key={opt}
                                    label={opt}
                                    selected={additionalAnswers[q.id] === opt && !customTexts[q.id]}
                                    onPress={() => handleChipPress(q.id, opt)}
                                />
                            ))}
                        </View>
                        {q.allowCustomInput && (
                            <TextInput
                                style={[styles.input, focused === q.id && styles.inputFocus]}
                                placeholder="직접 입력..."
                                placeholderTextColor={V4.ink4}
                                value={customTexts[q.id] ?? ''}
                                onChangeText={(text) => handleCustomInput(q.id, text)}
                                onFocus={() => setFocused(q.id)}
                                onBlur={() => setFocused(null)}
                            />
                        )}
                    </Animated.View>
                );
            })}

            <Animated.View entering={rise(additionalQuestions.length + 2)} style={styles.actions}>
                {loading ? (
                    <View style={styles.genCard}>
                        <Aura height={140} strength={1.2} fade={null} glow />
                        <ActivityIndicator color={V4.red} />
                        <Text style={styles.genText}>AI 감독관이 코스를 설계하는 중...</Text>
                    </View>
                ) : (
                    <Button
                        label="AI 코스 설계 시작"
                        icon="sparkles"
                        onPress={handleCreate}
                        disabled={busy}
                    />
                )}

                <Press scale={0.96} onPress={handleCreate} disabled={loading} style={styles.skipBtn}>
                    <Text style={styles.skipText}>건너뛰고 바로 설계하기</Text>
                </Press>
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    backRow: { flexDirection: 'row', alignItems: 'center', gap: 2, alignSelf: 'flex-start', paddingVertical: 4 },
    backText: { ...T.small, color: V4.ink2 },

    hero: { alignItems: 'center', paddingTop: 14, paddingBottom: 6 },
    heroIcon: {
        width: 56, height: 56, borderRadius: 28, backgroundColor: V4.red,
        alignItems: 'center', justifyContent: 'center',
    },
    heroTitle: { ...T.title, color: V4.ink, marginTop: 14, textAlign: 'center' },
    heroSub: { ...T.body, color: V4.ink3, marginTop: 6, textAlign: 'center' },

    goalCard: { marginTop: 18, marginBottom: 6 },
    goalLabel: { ...T.caption, color: V4.ink3 },
    goalTitle: { ...T.bodyB, color: V4.ink, marginTop: 4 },

    section: { marginTop: 24 },
    qHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
    qNo: { ...T.caption, color: V4.ink3, backgroundColor: V4.surface, borderRadius: R4.full, paddingHorizontal: 8, paddingVertical: 3, overflow: 'hidden' },
    qNoOn: { color: V4.red, backgroundColor: V4.redSoft },
    qText: { flex: 1, ...T.bodyB, color: V4.ink },
    pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    pill: {
        flexDirection: 'row', alignItems: 'center', gap: 6,
        paddingHorizontal: 14, paddingVertical: 10, borderRadius: R4.full,
        backgroundColor: V4.surface, borderWidth: 1.5, borderColor: 'transparent',
    },
    pillOn: { backgroundColor: V4.redSoft, borderColor: V4.red },
    pillText: { ...T.small, color: V4.ink2 },
    pillTextOn: { fontFamily: 'WantedSans-SemiBold', color: V4.red },
    input: {
        ...T.body, color: V4.ink, marginTop: 10,
        backgroundColor: V4.surface, borderRadius: R4.md, borderWidth: 1.5, borderColor: 'transparent',
        paddingHorizontal: 16, paddingVertical: 12,
    },
    inputFocus: { backgroundColor: V4.bg, borderColor: V4.red },

    actions: { marginTop: 28 },
    genCard: {
        overflow: 'hidden', alignItems: 'center', gap: 10,
        backgroundColor: V4.redSoft, borderRadius: R4.card, paddingVertical: 22,
    },
    genText: { ...T.small, color: V4.ink2 },
    skipBtn: { alignSelf: 'center', marginTop: 14, paddingVertical: 6, paddingHorizontal: 10 },
    skipText: { ...T.small, color: V4.ink3, textDecorationLine: 'underline' },
});
