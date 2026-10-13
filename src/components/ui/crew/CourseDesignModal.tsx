import React, { useEffect, useState } from 'react';
import {
    KeyboardAvoidingView,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
    Easing,
    FadeInDown,
    FadeOutUp,
    ZoomIn,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withSequence,
    withTiming,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { SURVEY_OPTIONS } from '@/hooks/goal/useCreateGoal';
import { useCrewCourseDesign } from '@/hooks/crew/useCrewCourseDesign';
import GoalAdditionalStep from '@/components/ui/goal/steps/GoalAdditionalStep';
import GoalResultStep from '@/components/ui/goal/steps/GoalResultStep2';

import Aura from '@components/v4/Aura';
import Button from '@components/v4/Button';
import Press from '@components/v4/Press';
import { L4, R4, S4, T, V4 } from '@/constants/v4';

interface CourseDesignModalProps {
    visible: boolean;
    crewId: number;
    goalTitle: string;
    onClose: () => void;
    onSuccess: () => void;
}

const rise = (i: number) => FadeInDown.delay(60 + i * 55).springify().damping(18).stiffness(170);

/** 고른 칩만 빨갛게 들어오고, 체크가 튀어나온다 */
function SurveyOption({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
    return (
        <Press
            scale={0.94}
            haptic="select"
            onPress={onPress}
            style={[styles.option, selected && styles.optionOn]}
        >
            {selected && (
                <Animated.View entering={ZoomIn.springify().damping(12).stiffness(260)}>
                    <Ionicons name="checkmark-circle" size={15} color={V4.red} />
                </Animated.View>
            )}
            <Text style={[styles.optionText, selected && styles.optionTextOn]}>{label}</Text>
        </Press>
    );
}

const GEN_LINES = [
    '크루 목표를 읽는 중',
    '생활 패턴에 맞춰 보는 중',
    '어려운 시간대를 피해 가는 중',
    '레이스 코스를 그리는 중',
];

/**
 * 코스를 짜는 동안 — 도는 스피너 대신 빛이 숨을 쉰다.
 * 상태 문구는 몇 초마다 아래에서 올라와 바뀐다. 기다림이 멈춰 있지 않다는 신호.
 */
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
            <Text style={styles.genTitle}>AI 감독관이 코스 설계 중</Text>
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

export default function CourseDesignModal({ visible, crewId, goalTitle, onClose, onSuccess }: CourseDesignModalProps) {
    const insets = useSafeAreaInsets();
    const [focusNote, setFocusNote] = useState(false);

    const design = useCrewCourseDesign(crewId, goalTitle, () => {
        design.reset();
        onSuccess();
    });

    const handleClose = () => {
        design.reset();
        onClose();
    };

    const isComplete = !!(
        design.lifestyle &&
        design.availableTime &&
        design.hardTime &&
        design.experienceLevel &&
        design.pastAttempt &&
        design.motivation
    );

    const renderHeader = (title: string, showClose = true) => (
        <View style={[styles.bar, { paddingTop: insets.top + 6 }]}>
            <Press
                onPress={showClose ? handleClose : design.handleBackToSurvey}
                scale={0.88}
                style={styles.iconBtn}
                hitSlop={8}
            >
                <Ionicons name={showClose ? 'close' : 'chevron-back'} size={22} color={V4.ink} />
            </Press>
            <Text style={styles.barTitle}>{title}</Text>
            <View style={styles.iconSlot} />
        </View>
    );

    const questions: { q: string; options: { value: string; label: string }[]; value: any; set: (v: any) => void }[] = [
        { q: '어떤 상황인가요?', options: SURVEY_OPTIONS.lifestyle, value: design.lifestyle, set: design.setLifestyle },
        { q: '하루 가용 시간은?', options: SURVEY_OPTIONS.availableTime, value: design.availableTime, set: design.setAvailableTime },
        { q: '실천이 어려운 시간대는?', options: SURVEY_OPTIONS.hardTime, value: design.hardTime, set: design.setHardTime },
        { q: '관련 경험 수준은?', options: SURVEY_OPTIONS.experienceLevel, value: design.experienceLevel, set: design.setExperienceLevel },
        { q: '과거 시도 경험은?', options: SURVEY_OPTIONS.pastAttempt, value: design.pastAttempt, set: design.setPastAttempt },
        { q: '이번 도전의 핵심 동기는?', options: SURVEY_OPTIONS.motivation, value: design.motivation, set: design.setMotivation },
    ];

    const renderSurveyStep = () => (
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
            {renderHeader('나만의 레이스 설계')}
            <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                <Animated.View entering={rise(0)} style={styles.hero}>
                    <View style={[styles.heroIcon, S4.red]}>
                        <Ionicons name="sparkles" size={26} color={V4.onRed} />
                    </View>
                    <Text style={styles.heroTitle}>AI 감독관의 정밀 진단</Text>
                    <Text style={styles.heroSub}>
                        “{goalTitle}” 목표를 가장 효율적으로 달성할 수 있는 코스를 설계합니다.
                    </Text>
                </Animated.View>

                {questions.map((item, i) => (
                    <Animated.View key={item.q} entering={rise(i + 1)} style={styles.question}>
                        <View style={styles.qHead}>
                            <Text style={[styles.qNo, !!item.value && styles.qNoOn]}>Q{i + 1}</Text>
                            <Text style={styles.qText}>{item.q}</Text>
                        </View>
                        <View style={styles.options}>
                            {item.options.map((opt) => (
                                <SurveyOption
                                    key={opt.value}
                                    label={opt.label}
                                    selected={item.value === opt.value}
                                    onPress={() => item.set(opt.value)}
                                />
                            ))}
                        </View>
                    </Animated.View>
                ))}

                <Animated.View entering={rise(questions.length + 1)} style={styles.question}>
                    <View style={styles.qHead}>
                        <Text style={styles.qText}>감독관에게 전달할 추가 메모</Text>
                        <View style={styles.need}>
                            <Text style={styles.needText}>선택</Text>
                        </View>
                    </View>
                    <TextInput
                        style={[styles.note, focusNote && styles.noteFocus]}
                        placeholder="예: 무릎이 약해요, 야근이 잦아요..."
                        placeholderTextColor={V4.ink4}
                        value={design.extraNote}
                        onChangeText={design.setExtraNote}
                        multiline
                        editable={!design.loadingAdditional}
                        onFocus={() => setFocusNote(true)}
                        onBlur={() => setFocusNote(false)}
                    />
                </Animated.View>
            </ScrollView>

            <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
                <Button
                    label={design.loadingAdditional ? 'AI가 추가 질문 생성 중...' : '다음'}
                    icon={design.loadingAdditional ? 'sparkles' : 'flash'}
                    disabled={!isComplete || design.loadingAdditional}
                    onPress={design.handleNextToAdditional}
                />
            </View>
        </KeyboardAvoidingView>
    );

    const renderAdditionalStep = () => (
        <>
            {renderHeader('추가 질문', false)}
            <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
                <GoalAdditionalStep
                    title={goalTitle}
                    additionalQuestions={design.additionalQuestions}
                    additionalAnswers={design.additionalAnswers}
                    handleSelectAnswer={design.handleSelectAnswer}
                    loading={design.loading}
                    loadingAdditional={design.loadingAdditional}
                    handleBack={design.handleBackToSurvey}
                    handleCreate={design.handleGenerate}
                />
            </ScrollView>
        </>
    );

    const renderGeneratingStep = () => (
        <>
            {renderHeader('코스 설계 중', false)}
            <GeneratingScreen />
        </>
    );

    const renderDoneStep = () => (
        <>
            {renderHeader('코스 선택', false)}
            <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
                <GoalResultStep
                    goal={design.crewGoal}
                    candidates={design.candidates}
                    loadingCandidates={design.loadingCandidates}
                    handleSelectCandidates={design.handleSelectCandidates}
                    handleRegenerate={design.handleRegenerateCandidates}
                    handleBack={design.handleBackToSurvey}
                    userContext={[
                        `목표: ${goalTitle}`,
                        design.lifestyle && `생활: ${design.lifestyle}`,
                        design.availableTime && `가능 시간: ${design.availableTime}`,
                        design.hardTime && `힘든 시간: ${design.hardTime}`,
                        design.experienceLevel && `경험: ${design.experienceLevel}`,
                        design.pastAttempt && `과거 시도: ${design.pastAttempt}`,
                        design.motivation && `동기: ${design.motivation}`,
                    ].filter(Boolean).join(', ')}
                    onComplete={onSuccess}
                />
            </ScrollView>
        </>
    );

    const renderStep = () => {
        switch (design.step) {
            case 'survey':     return renderSurveyStep();
            case 'additional': return renderAdditionalStep();
            case 'generating': return renderGeneratingStep();
            case 'done':       return renderDoneStep();
        }
    };

    return (
        <Modal visible={visible} animationType="slide" transparent={false} onRequestClose={handleClose}>
            <View style={styles.root}>
                <Aura height={insets.top + 300} />
                {renderStep()}
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: V4.bg },
    flex: { flex: 1 },

    bar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingBottom: 6 },
    iconBtn: {
        width: 40, height: 40, borderRadius: R4.full,
        alignItems: 'center', justifyContent: 'center',
        backgroundColor: 'rgba(255,255,255,0.7)',
        borderWidth: StyleSheet.hairlineWidth, borderColor: V4.line,
    },
    iconSlot: { width: 40 },
    barTitle: { flex: 1, textAlign: 'center', ...T.bodyB, color: V4.ink },

    scroll: { paddingHorizontal: L4.pad, paddingTop: 8, paddingBottom: 40 },

    hero: { alignItems: 'center', paddingTop: 12, paddingBottom: 8 },
    heroIcon: {
        width: 64, height: 64, borderRadius: 32, backgroundColor: V4.red,
        alignItems: 'center', justifyContent: 'center',
    },
    heroTitle: { ...T.title, color: V4.ink, marginTop: 16, textAlign: 'center' },
    heroSub: { ...T.body, color: V4.ink3, marginTop: 8, textAlign: 'center' },

    question: { marginTop: 26 },
    qHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
    qNo: { ...T.caption, color: V4.ink3, backgroundColor: V4.surface, borderRadius: R4.full, paddingHorizontal: 8, paddingVertical: 3, overflow: 'hidden' },
    qNoOn: { color: V4.red, backgroundColor: V4.redSoft },
    qText: { ...T.bodyB, color: V4.ink },
    options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    option: {
        flexDirection: 'row', alignItems: 'center', gap: 6,
        paddingHorizontal: 14, paddingVertical: 10, borderRadius: R4.full,
        backgroundColor: V4.surface, borderWidth: 1.5, borderColor: 'transparent',
    },
    optionOn: { backgroundColor: V4.redSoft, borderColor: V4.red },
    optionText: { ...T.small, color: V4.ink2 },
    optionTextOn: { fontFamily: 'Pretendard-SemiBold', color: V4.red },

    need: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: R4.full, backgroundColor: V4.surface },
    needText: { ...T.caption, fontSize: 11, color: V4.ink3 },
    note: {
        ...T.body, color: V4.ink, minHeight: 110, textAlignVertical: 'top',
        backgroundColor: V4.surface, borderRadius: R4.md, borderWidth: 1.5, borderColor: 'transparent',
        paddingHorizontal: 16, paddingTop: 14, paddingBottom: 14,
    },
    noteFocus: { backgroundColor: V4.bg, borderColor: V4.red },

    footer: {
        paddingHorizontal: L4.pad, paddingTop: 12,
        backgroundColor: V4.bg,
        borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: V4.line,
    },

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
