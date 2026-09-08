import React, { useEffect, useState } from 'react';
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
    View,
} from 'react-native';

import NavyHeader from '@components/v3/NavyHeader';
import Card from '@components/v3/Card';
import PillButton from '@components/v3/PillButton';
import { Ionicons } from '@expo/vector-icons';
import PixelIcon from '@components/pixel/PixelIcon';
import { TodayTask } from '../../../types/goal';
import { R, Type, V3 } from '@/constants/v3';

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

const MAX_NOTE = 200;

function Radio({ on, label, onPress }: { on: boolean; label: string; onPress: () => void }) {
    return (
        <TouchableOpacity
            activeOpacity={0.85}
            onPress={onPress}
            style={[styles.radio, on && styles.radioOn]}
        >
            <View style={[styles.ring, on && styles.ringOn]}>
                {on && <Ionicons name="checkmark" size={15} color={V3.onNavy} />}
            </View>
            <Text style={[styles.radioText, on && styles.radioTextOn]}>{label}</Text>
        </TouchableOpacity>
    );
}

/** 오늘의 체크인 — design v3 02번 화면. 전체 화면 모달로 뜬다. */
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
    const [completed, setCompleted] = useState(true);

    useEffect(() => {
        if (visible) setCompleted(true);
    }, [visible]);

    if (!action) return null;

    const method = action.verificationMethod;
    const needsNumeric =
        action.actionKind === 'MEASUREMENT' ||
        method === 'NUMERIC_ONLY' ||
        method === 'NUMERIC_PHOTO';
    const needsPhoto = ['PHOTO_ONLY', 'PHOTO_TEXT', 'NUMERIC_PHOTO'].includes(method as string);
    const needsText = ['TEXT_ONLY', 'PHOTO_TEXT'].includes(method as string);

    const numericOk = !needsNumeric || (!!valueReported.trim() && !isNaN(Number(valueReported)));
    const photoOk = !needsPhoto || !!photo;
    const textOk = !needsText || note.trim().length > 0;
    const canSubmit = numericOk && photoOk && textOk && !loading;

    return (
        <Modal visible={visible} animationType="slide" onRequestClose={onClose} presentationStyle="fullScreen">
            <View style={styles.root}>
                <KeyboardAvoidingView
                    style={styles.flex}
                    behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                >
                    <ScrollView
                        style={styles.flex}
                        contentContainerStyle={styles.scroll}
                        keyboardShouldPersistTaps="handled"
                        showsVerticalScrollIndicator={false}
                    >
                        <NavyHeader
                            title="오늘의 체크인"
                            subtitle="작은 실천이, 더 좋은 하루를 만들어요."
                            showBack
                            showBell={false}
                            onBack={onClose}
                        />

                        <View style={styles.body}>
                            {/* 대상 액션 */}
                            <Card>
                                <View style={styles.taskRow}>
                                    <View style={styles.thumb}>
                                        <PixelIcon name="catExercise" size={34} />
                                    </View>
                                    <View style={styles.flex}>
                                        <Text style={styles.taskTitle} numberOfLines={1}>{action.title}</Text>
                                        {!!(action.goalTitle || action.description) && (
                                            <Text style={styles.taskMeta} numberOfLines={1}>
                                                {action.goalTitle || action.description}
                                            </Text>
                                        )}
                                    </View>
                                </View>
                            </Card>

                            <Card style={styles.formCard}>
                                <Text style={styles.sectionTitle}>오늘은 어떻게 실천했나요?</Text>
                                <View style={styles.radioRow}>
                                    <Radio on={completed} label="완료했어요" onPress={() => setCompleted(true)} />
                                    <Radio on={!completed} label="아직이에요" onPress={() => setCompleted(false)} />
                                </View>

                                {needsNumeric && completed && (
                                    <>
                                        <Text style={styles.sectionTitle}>측정값을 입력해 주세요</Text>
                                        <View style={styles.field}>
                                            <TextInput
                                                style={styles.fieldInput}
                                                placeholder="예: 72.5"
                                                placeholderTextColor={V3.ink4}
                                                value={valueReported}
                                                onChangeText={setValueReported}
                                                keyboardType="decimal-pad"
                                                editable={!loading}
                                            />
                                        </View>
                                    </>
                                )}

                                <View style={styles.sectionHead}>
                                    <Text style={styles.sectionTitle}>한마디 남겨주세요</Text>
                                    <Text style={styles.optional}>{needsText ? '(필수)' : '(선택)'}</Text>
                                </View>
                                <View style={styles.memoBox}>
                                    <TextInput
                                        style={styles.memoInput}
                                        placeholder="오늘 실천을 한 문장으로 남겨보세요."
                                        placeholderTextColor={V3.ink4}
                                        value={note}
                                        onChangeText={setNote}
                                        multiline
                                        maxLength={MAX_NOTE}
                                        editable={!loading}
                                    />
                                    <Text style={styles.counter}>{note.length}/{MAX_NOTE}</Text>
                                </View>

                                <View style={styles.sectionHead}>
                                    <Text style={styles.sectionTitle}>오늘의 사진</Text>
                                    <Text style={styles.optional}>{needsPhoto ? '(필수)' : '(선택)'}</Text>
                                </View>
                                <TouchableOpacity
                                    style={styles.photoBox}
                                    onPress={onPhotoPress}
                                    disabled={loading}
                                    activeOpacity={0.85}
                                >
                                    {photo ? (
                                        <>
                                            <Image source={{ uri: photo }} style={styles.photo} resizeMode="cover" />
                                            <View style={styles.photoOverlay}>
                                                <Text style={styles.photoOverlayText}>탭해서 변경</Text>
                                            </View>
                                        </>
                                    ) : (
                                        <>
                                            <View style={styles.plus}>
                                                <PixelIcon name="plus" size={20} tint={V3.onNavy} />
                                            </View>
                                            <Text style={styles.photoHint}>사진을 추가해 보세요</Text>
                                            <Text style={styles.photoSub}>{needsPhoto ? '(필수)' : '(선택)'}</Text>
                                        </>
                                    )}
                                </TouchableOpacity>
                            </Card>
                        </View>
                    </ScrollView>

                    <View style={styles.footer}>
                        <PillButton
                            label={completed ? '체크인 완료' : '다음에 할게요'}
                            icon={completed ? 'flag' : null}
                            variant={completed ? 'red' : 'ghost'}
                            loading={loading}
                            disabled={completed && !canSubmit}
                            onPress={completed ? onSubmit : onClose}
                        />
                    </View>
                </KeyboardAvoidingView>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: V3.bg },
    flex: { flex: 1 },
    scroll: { paddingBottom: 20 },
    body: { paddingHorizontal: 16, paddingTop: 16, gap: 12 },

    taskRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    thumb: {
        width: 52, height: 52, borderRadius: R.md,
        backgroundColor: '#E8EEFB', borderWidth: 1, borderColor: '#D6E0F6',
        alignItems: 'center', justifyContent: 'center',
    },
    taskTitle: { ...Type.bodyB, color: V3.ink },
    taskMeta: { ...Type.small, color: V3.ink3, marginTop: 3 },

    formCard: { gap: 10 },
    sectionHead: { flexDirection: 'row', alignItems: 'baseline', gap: 6, marginTop: 6 },
    sectionTitle: { ...Type.bodyB, color: V3.navy800 },
    optional: { ...Type.small, color: V3.ink4 },

    radioRow: { flexDirection: 'row', gap: 10, marginTop: 2 },
    radio: {
        flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10,
        height: 56, paddingHorizontal: 14,
        borderRadius: R.md, borderWidth: 1.5, borderColor: V3.line, backgroundColor: V3.card,
    },
    radioOn: { borderColor: V3.red, backgroundColor: V3.redSoft },
    ring: {
        width: 24, height: 24, borderRadius: 12,
        borderWidth: 1.5, borderColor: V3.ink4,
        alignItems: 'center', justifyContent: 'center',
    },
    ringOn: { backgroundColor: V3.red, borderColor: V3.red },
    radioText: { ...Type.bodyM, color: V3.ink3 },
    radioTextOn: { ...Type.bodyB, color: V3.red },

    field: {
        borderRadius: R.md, paddingVertical: 14, paddingHorizontal: 14,
        backgroundColor: V3.cardAlt, borderWidth: 1, borderColor: V3.line,
    },
    fieldInput: { ...Type.body, color: V3.ink, padding: 0 },

    memoBox: {
        borderRadius: R.md, paddingHorizontal: 14, paddingTop: 12, paddingBottom: 8,
        minHeight: 108, backgroundColor: V3.cardAlt, borderWidth: 1, borderColor: V3.line,
    },
    memoInput: { ...Type.body, color: V3.ink, padding: 0, flex: 1, minHeight: 62 },
    counter: { ...Type.small, color: V3.ink4, alignSelf: 'flex-end' },

    photoBox: {
        height: 168, borderRadius: R.md,
        borderWidth: 1.5, borderStyle: 'dashed', borderColor: '#C7D1E4',
        backgroundColor: V3.cardAlt,
        alignItems: 'center', justifyContent: 'center', gap: 8,
        overflow: 'hidden',
    },
    plus: {
        width: 44, height: 44, borderRadius: 22, backgroundColor: V3.navy500,
        alignItems: 'center', justifyContent: 'center',
    },
    photo: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
    photoOverlay: {
        position: 'absolute', left: 0, right: 0, bottom: 0,
        paddingVertical: 8, alignItems: 'center',
        backgroundColor: 'rgba(16, 27, 54, 0.55)',
    },
    photoOverlayText: { ...Type.smallM, color: V3.onNavy },
    photoHint: { ...Type.bodyM, color: V3.ink2 },
    photoSub: { ...Type.small, color: V3.ink4 },

    footer: {
        paddingHorizontal: 16, paddingTop: 12,
        paddingBottom: Platform.OS === 'ios' ? 30 : 16,
        backgroundColor: V3.bg,
        borderTopWidth: 1, borderTopColor: V3.line,
    },
});
