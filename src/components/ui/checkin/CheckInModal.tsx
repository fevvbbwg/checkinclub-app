import React, { useEffect, useState } from 'react';
import CarSpinner from '@components/common/CarSpinner';
import {
    Image,
    KeyboardAvoidingView,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TodayTask } from '../../../types/goal';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Spacing, Radius } from '@/constants/theme';

interface CheckInModalProps {
    visible: boolean;
    action: TodayTask | null;
    note: string;
    setNote: (text: string) => void;
    valueReported: string;
    setValueReported: (text: string) => void;
    photo: string | null;
    loading: boolean;
    onPhotoPress: () => void;
    onSubmit: () => void;
    onClose: () => void;
}

type StepType = 'check' | 'numeric' | 'photo' | 'text';

interface StepConfig {
    type: StepType;
    label: string;
}

function getSteps(action: TodayTask): StepConfig[] {
    const method = action.verificationMethod;
    const isNumeric =
        action.actionKind === 'MEASUREMENT' ||
        method === 'NUMERIC_ONLY' ||
        method === 'NUMERIC_PHOTO';

    if (method === 'CHECK_ONLY') return [{ type: 'check', label: '완료 확인' }];

    const steps: StepConfig[] = [];
    if (isNumeric) steps.push({ type: 'numeric', label: '측정값 입력' });
    if (['PHOTO_ONLY', 'PHOTO_TEXT', 'NUMERIC_PHOTO'].includes(method))
        steps.push({ type: 'photo', label: '사진 인증' });
    if (['TEXT_ONLY', 'PHOTO_TEXT'].includes(method))
        steps.push({ type: 'text', label: '메모 작성' });

    return steps.length > 0 ? steps : [{ type: 'check', label: '완료 확인' }];
}

export default function CheckInModal({
    visible,
    action,
    note,
    setNote,
    valueReported,
    setValueReported,
    photo,
    loading,
    onPhotoPress,
    onSubmit,
    onClose,
}: CheckInModalProps) {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    const [currentStep, setCurrentStep] = useState(0);
    const [showOptionals, setShowOptionals] = useState(false);

    useEffect(() => {
        if (visible) { setCurrentStep(0); setShowOptionals(false); }
    }, [visible]);

    if (!action) return null;

    const steps = getSteps(action);
    const isLastStep = currentStep === steps.length - 1;
    const step = steps[currentStep];
    const isMeasure = action.actionKind === 'MEASUREMENT';

    const canAdvance = () => {
        if (step.type === 'numeric') return !!valueReported.trim() && !isNaN(Number(valueReported));
        if (step.type === 'photo') return !!photo;
        if (step.type === 'text') return note.trim().length > 0;
        return true;
    };

    const handleNext = () => {
        if (isLastStep) onSubmit();
        else setCurrentStep(p => p + 1);
    };

    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
            <View style={styles.container}>
                <TouchableWithoutFeedback onPress={onClose}>
                    <View style={[styles.overlay, { backgroundColor: C.overlay }]} />
                </TouchableWithoutFeedback>

                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                    style={styles.keyboardView}
                >
                    <View style={[styles.modal, { backgroundColor: C.bg300, borderColor: C.border100 }, theme.shadows.modal]}>
                        <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                            <View style={[styles.handle, { backgroundColor: C.border200 }]} />

                            <View style={styles.taskHeader}>
                                <View style={[styles.kindBadge, {
                                    backgroundColor: isMeasure ? C.warningBg : `${C.primary}18`,
                                    borderColor: isMeasure ? C.warningBorder : `${C.primary}40`,
                                }]}>
                                    <Ionicons
                                        name={isMeasure ? 'bar-chart-outline' : 'flash-outline'}
                                        size={11}
                                        color={isMeasure ? C.warning : C.primary}
                                    />
                                    <Text style={[styles.kindText, { color: isMeasure ? C.warning : C.primary }]}>
                                        {isMeasure ? '측정형' : '수행형'}
                                    </Text>
                                </View>
                                <Text style={[S.h3, { marginTop: Spacing.sm, marginBottom: Spacing.xs }]}>
                                    {action.title}
                                </Text>
                                {!!action.description && (
                                    <Text style={[S.bodyS, { color: C.text300, lineHeight: 20 }]}>
                                        {action.description}
                                    </Text>
                                )}
                            </View>

                            {steps.length > 1 && (
                                <View style={styles.stepRow}>
                                    {steps.map((s, i) => {
                                        const isDone = i < currentStep;
                                        const isActive = i === currentStep;
                                        const circleColor = isDone
                                            ? C.success
                                            : isActive ? C.primary : C.border200;
                                        const labelColor = isDone
                                            ? C.success
                                            : isActive ? C.text100 : C.text400;
                                        return (
                                            <React.Fragment key={i}>
                                                <View style={styles.stepItem}>
                                                    <View style={[styles.stepCircle, {
                                                        backgroundColor: isDone ? C.success : isActive ? C.primary : 'transparent',
                                                        borderColor: circleColor,
                                                    }]}>
                                                        {isDone ? (
                                                            <Ionicons name="checkmark" size={12} color="#fff" />
                                                        ) : (
                                                            <Text style={[styles.stepNum, { color: isActive ? '#fff' : C.text400 }]}>
                                                                {i + 1}
                                                            </Text>
                                                        )}
                                                    </View>
                                                    <Text style={[styles.stepLabel, { color: labelColor, fontWeight: isActive ? '700' : '500' }]}>
                                                        {s.label}
                                                    </Text>
                                                </View>
                                                {i < steps.length - 1 && (
                                                    <View style={[styles.stepLine, {
                                                        backgroundColor: i < currentStep ? C.success : C.border200,
                                                    }]} />
                                                )}
                                            </React.Fragment>
                                        );
                                    })}
                                </View>
                            )}

                            <View style={[S.divider, { marginVertical: Spacing.xl }]} />

                            {step.type === 'check' && (
                                <>
                                    <TouchableOpacity
                                        style={[
                                            stepStyles.heroBtn,
                                            {
                                                backgroundColor: loading ? C.text400 : C.successBg,
                                                borderColor: loading ? C.border100 : C.successBorder,
                                            },
                                            !loading && theme.shadows.card,
                                        ]}
                                        onPress={onSubmit}
                                        disabled={loading}
                                        activeOpacity={0.8}
                                    >
                                        {loading ? (
                                            <>
                                                <CarSpinner size="large" label="저장 중..." labelColor="rgba(255,255,255,0.8)" />
                                            </>
                                        ) : (
                                            <>
                                                <Ionicons name="checkmark-circle" size={52} color={C.success} />
                                                <Text style={[stepStyles.heroBtnText, { color: C.success }]}>완료 꾹!</Text>
                                                <Text style={[S.caption, { color: C.text400, marginTop: Spacing.xs }]}>
                                                    탭 한 번으로 오늘 수행 완료
                                                </Text>
                                            </>
                                        )}
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        style={[stepStyles.optionalToggle, { borderColor: C.border100, backgroundColor: C.bg400 }]}
                                        onPress={() => setShowOptionals(v => !v)}
                                        activeOpacity={0.8}
                                    >
                                        <Ionicons name={showOptionals ? 'chevron-up' : 'chevron-down'} size={14} color={C.text400} />
                                        <Text style={[S.caption, { color: C.text400, marginLeft: Spacing.xs }]}>
                                            메모 / 사진 추가 (선택)
                                        </Text>
                                    </TouchableOpacity>

                                    {showOptionals && (
                                        <>
                                            <TouchableOpacity
                                                style={{ borderRadius: Radius.lg, overflow: 'hidden', marginTop: Spacing.md, marginBottom: Spacing.xl }}
                                                onPress={onPhotoPress}
                                                disabled={loading}
                                            >
                                                {photo ? (
                                                    <View>
                                                        <Image source={{ uri: photo }} style={photoStyles.preview} resizeMode="cover" />
                                                        <View style={photoStyles.overlay}>
                                                            <Text style={[S.caption, { color: '#fff' }]}>탭해서 변경</Text>
                                                        </View>
                                                    </View>
                                                ) : (
                                                    <View style={[photoStyles.placeholder, { backgroundColor: C.bg500, borderColor: C.border100 }]}>
                                                        <Ionicons name="camera-outline" size={28} color={C.text400} />
                                                        <Text style={[S.caption, { color: C.text400, marginTop: Spacing.xs }]}>
                                                            사진 추가 (선택)
                                                        </Text>
                                                    </View>
                                                )}
                                            </TouchableOpacity>
                                            <TextInput
                                                style={[S.textArea, { marginTop: Spacing.md, marginBottom: Spacing.xs }]}
                                                placeholder="오늘 어떻게 진행했는지 간단히 남겨보세요."
                                                placeholderTextColor={C.text500}
                                                value={note}
                                                onChangeText={setNote}
                                                multiline
                                                maxLength={200}
                                                editable={!loading}
                                            />
                                            <Text style={[S.caption, { color: C.text400, textAlign: 'right', marginBottom: Spacing.lg }]}>
                                                {note.length}/200
                                            </Text>
                                        </>
                                    )}
                                </>
                            )}

                            {step.type === 'numeric' && (
                                <>
                                    <View style={[stepStyles.numericHeader, { backgroundColor: C.warningBg, borderColor: C.warningBorder }]}>
                                        <Ionicons name="bar-chart" size={16} color={C.warning} />
                                        <Text style={[S.label, { color: C.warning, marginLeft: Spacing.sm }]}>측정값을 입력해주세요</Text>
                                        <Text style={[S.caption, { color: C.text400, marginLeft: 'auto' }]}>
                                            목표 진척도에 반영돼요
                                        </Text>
                                    </View>
                                    <View style={[stepStyles.numericInput, {
                                        borderColor: valueReported ? C.warning : C.border200,
                                        backgroundColor: C.bg400,
                                    }]}>
                                        <Ionicons
                                            name="stats-chart-outline"
                                            size={20}
                                            color={valueReported ? C.warning : C.text400}
                                            style={{ marginRight: Spacing.sm }}
                                        />
                                        <TextInput
                                            style={[stepStyles.numericText, { color: C.text100 }]}
                                            placeholder="예: 72.5"
                                            placeholderTextColor={C.text500}
                                            value={valueReported}
                                            onChangeText={setValueReported}
                                            keyboardType="decimal-pad"
                                            editable={!loading}
                                        />
                                        {!!valueReported && <Ionicons name="checkmark-circle" size={20} color={C.warning} />}
                                    </View>
                                    <View style={{ marginBottom: Spacing.xl }} />
                                </>
                            )}

                            {step.type === 'photo' && (
                                <>
                                    <View style={[S.rowCenter, { marginBottom: Spacing.md }]}>
                                        <Ionicons name="camera-outline" size={13} color={C.text300} />
                                        <Text style={[S.label, { marginLeft: Spacing.xs }]}>인증 사진을 추가해주세요</Text>
                                    </View>
                                    <TouchableOpacity
                                        style={{ borderRadius: Radius.lg, overflow: 'hidden', marginBottom: Spacing.xl }}
                                        onPress={onPhotoPress}
                                        disabled={loading}
                                    >
                                        {photo ? (
                                            <View>
                                                <Image source={{ uri: photo }} style={photoStyles.preview} resizeMode="cover" />
                                                <View style={photoStyles.overlay}>
                                                    <Text style={[S.caption, { color: '#fff' }]}>탭해서 변경</Text>
                                                </View>
                                            </View>
                                        ) : (
                                            <View style={[photoStyles.placeholder, { backgroundColor: C.bg500, borderColor: C.border100, height: 160 }]}>
                                                <Ionicons name="camera-outline" size={32} color={C.text400} />
                                                <Text style={[S.bodyS, { color: C.text300, marginTop: Spacing.sm }]}>사진 추가하기</Text>
                                                <Text style={[S.caption, { color: C.text400, marginTop: Spacing.xs }]}>
                                                    카메라 또는 갤러리
                                                </Text>
                                            </View>
                                        )}
                                    </TouchableOpacity>
                                </>
                            )}

                            {step.type === 'text' && (
                                <>
                                    <View style={[S.rowCenter, { marginBottom: Spacing.md }]}>
                                        <Ionicons name="create-outline" size={13} color={C.text300} />
                                        <Text style={[S.label, { marginLeft: Spacing.xs }]}>오늘의 메모를 남겨주세요</Text>
                                    </View>
                                    <TextInput
                                        style={[S.textArea, { marginBottom: Spacing.xs }]}
                                        placeholder="오늘 어떻게 진행했는지 간단히 남겨보세요."
                                        placeholderTextColor={C.text500}
                                        value={note}
                                        onChangeText={setNote}
                                        multiline
                                        maxLength={200}
                                        editable={!loading}
                                    />
                                    <Text style={[S.caption, { color: C.text400, textAlign: 'right', marginBottom: Spacing.xl }]}>
                                        {note.length}/200
                                    </Text>
                                </>
                            )}

                            {step.type !== 'check' && (
                                <>
                                    <TouchableOpacity
                                        style={[
                                            S.btnPrimary,
                                            (loading || !canAdvance()) && { backgroundColor: C.text400 },
                                            !loading && canAdvance() && theme.shadows.red,
                                            { marginBottom: Spacing.sm },
                                        ]}
                                        onPress={handleNext}
                                        disabled={loading || !canAdvance()}
                                    >
                                        {loading ? (
                                            <View style={S.rowCenter}>
                                                <CarSpinner size="small" />
                                                <Text style={[S.btnPrimaryText, { marginLeft: Spacing.sm }]}>저장 중...</Text>
                                            </View>
                                        ) : (
                                            <View style={S.rowCenter}>
                                                <Ionicons name={isLastStep ? 'flag' : 'arrow-forward'} size={16} color="#fff" />
                                                <Text style={[S.btnPrimaryText, { marginLeft: Spacing.sm }]}>
                                                    {isLastStep ? '체크인 완료' : '다음 단계'}
                                                </Text>
                                            </View>
                                        )}
                                    </TouchableOpacity>

                                    {currentStep > 0 && (
                                        <TouchableOpacity
                                            style={[S.btnOutline, { marginBottom: Spacing.sm }]}
                                            onPress={() => setCurrentStep(p => p - 1)}
                                            disabled={loading}
                                        >
                                            <Text style={S.btnOutlineText}>이전으로</Text>
                                        </TouchableOpacity>
                                    )}
                                </>
                            )}

                            <TouchableOpacity
                                style={[S.btnOutline, { marginBottom: Spacing.sm }]}
                                onPress={onClose}
                                disabled={loading}
                            >
                                <Text style={S.btnOutlineText}>취소</Text>
                            </TouchableOpacity>
                        </ScrollView>
                    </View>
                </KeyboardAvoidingView>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    overlay: { flex: 1 },
    keyboardView: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        maxHeight: '90%',
    },
    modal: {
        borderTopLeftRadius: Radius.xxl,
        borderTopRightRadius: Radius.xxl,
        padding: Spacing.xxl,
        paddingBottom: Platform.OS === 'ios' ? 40 : Spacing.xxl,
        borderTopWidth: 1,
        borderLeftWidth: 1,
        borderRightWidth: 1,
    },
    handle: {
        width: 40,
        height: 4,
        borderRadius: 2,
        alignSelf: 'center',
        marginBottom: Spacing.xl,
    },
    taskHeader: {
        marginBottom: Spacing.lg,
    },
    kindBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        alignSelf: 'flex-start',
        borderWidth: 1,
        borderRadius: Radius.xs,
        paddingHorizontal: 8,
        paddingVertical: 4,
    },
    kindText: {
        fontSize: 11,
        fontWeight: '700',
    },
    stepRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginTop: Spacing.lg,
        paddingHorizontal: Spacing.sm,
    },
    stepItem: {
        alignItems: 'center',
        gap: 6,
        minWidth: 64,
    },
    stepCircle: {
        width: 28,
        height: 28,
        borderRadius: 14,
        borderWidth: 2,
        alignItems: 'center',
        justifyContent: 'center',
    },
    stepNum: {
        fontSize: 12,
        fontWeight: '700',
    },
    stepLabel: {
        fontSize: 10,
        textAlign: 'center',
    },
    stepLine: {
        flex: 1,
        height: 2,
        marginTop: 13,
        marginHorizontal: 4,
    },
});

const stepStyles = StyleSheet.create({
    heroBtn: {
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
        borderRadius: Radius.xxl,
        paddingVertical: Spacing.huge,
        marginBottom: Spacing.lg,
    },
    heroBtnText: {
        fontSize: 26,
        fontWeight: '800',
        marginTop: Spacing.sm,
        letterSpacing: -0.5,
    },
    optionalToggle: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderRadius: Radius.full,
        paddingVertical: Spacing.sm,
        paddingHorizontal: Spacing.lg,
        marginBottom: Spacing.sm,
    },
    numericHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderRadius: Radius.md,
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        marginBottom: Spacing.md,
    },
    numericInput: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 2,
        borderRadius: Radius.lg,
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.md,
    },
    numericText: {
        flex: 1,
        fontSize: 24,
        fontWeight: '700',
        paddingVertical: 0,
    },
});

const photoStyles = StyleSheet.create({
    placeholder: {
        height: 140,
        borderRadius: Radius.lg,
        borderWidth: 1,
        borderStyle: 'dashed',
        alignItems: 'center',
        justifyContent: 'center',
    },
    preview: {
        width: '100%',
        height: 180,
        borderRadius: Radius.lg,
    },
    overlay: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: 'rgba(0,0,0,0.5)',
        padding: Spacing.sm,
        alignItems: 'center',
        borderBottomLeftRadius: Radius.lg,
        borderBottomRightRadius: Radius.lg,
    },
});
