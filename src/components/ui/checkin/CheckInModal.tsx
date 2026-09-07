import React, { useEffect } from 'react';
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
import { TodayTask } from '../../../types/goal';
import { useTheme } from '@/context/ThemeContext';
import GlassView from '@components/common/GlassView';
import PixelIcon from '@components/pixel/PixelIcon';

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

const INK = '#191511';
const INK2 = '#524C47';
const MUTED = '#58514B';
const MUTED_B = '#645C56';
const RED = '#FF3048';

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
    const C = theme.colors;

    useEffect(() => {}, [visible]);

    if (!action) return null;

    const method = action.verificationMethod;
    const needsNumeric =
        action.actionKind === 'MEASUREMENT' ||
        method === 'NUMERIC_ONLY' ||
        method === 'NUMERIC_PHOTO';
    const needsPhoto = ['PHOTO_ONLY', 'PHOTO_TEXT', 'NUMERIC_PHOTO'].includes(method as string);
    const needsText = ['TEXT_ONLY', 'PHOTO_TEXT'].includes(method as string);
    const autoVerified = needsPhoto || needsText;

    const numericOk = !needsNumeric || (!!valueReported.trim() && !isNaN(Number(valueReported)));
    const photoOk = !needsPhoto || !!photo;
    const textOk = !needsText || note.trim().length > 0;
    const canSubmit = numericOk && photoOk && textOk && !loading;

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
                    <GlassView intensity={20} style={styles.sheet}>
                        <ScrollView
                            showsVerticalScrollIndicator={false}
                            keyboardShouldPersistTaps="handled"
                            contentContainerStyle={{ paddingBottom: 4 }}
                        >
                            <View style={styles.metaRow}>
                                <Text style={styles.metaLabel}>CHECK IN</Text>
                                <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                                    <Text style={styles.metaClose}>닫기</Text>
                                </TouchableOpacity>
                            </View>

                            <Text style={styles.title}>오늘의 랩을 기록할까요?</Text>

                            <View style={styles.chipRow}>
                                <View style={styles.chip}>
                                    <View style={styles.chipDot} />
                                    <Text style={styles.chipText} numberOfLines={1}>{action.title}</Text>
                                </View>
                                {!!action.goalTitle && (
                                    <Text style={styles.chipMeta} numberOfLines={1}>{action.goalTitle}</Text>
                                )}
                            </View>

                            <GlassView intensity={17} style={styles.panel}>
                                {needsNumeric && (
                                    <>
                                        <View style={styles.sectionHead}>
                                            <PixelIcon name="chart" size={12} tint={MUTED} />
                                            <Text style={styles.sectionLabel}>측정값 입력</Text>
                                        </View>
                                        <View style={styles.field}>
                                            <TextInput
                                                style={styles.fieldInput}
                                                placeholder="예: 72.5"
                                                placeholderTextColor="#8B8177"
                                                value={valueReported}
                                                onChangeText={setValueReported}
                                                keyboardType="decimal-pad"
                                                editable={!loading}
                                            />
                                        </View>
                                    </>
                                )}

                                {needsPhoto && (
                                    <>
                                        <View style={styles.sectionHead}>
                                            <PixelIcon name="camera" size={12} tint={MUTED} />
                                            <Text style={styles.sectionLabel}>사진 인증</Text>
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
                                                    <PixelIcon name="cameraWide" size={40} tint={RED} />
                                                    <Text style={styles.photoHint}>탭해서 촬영하거나 앨범에서 선택</Text>
                                                </>
                                            )}
                                        </TouchableOpacity>
                                    </>
                                )}

                                <View style={styles.sectionHead}>
                                    <PixelIcon name="note" size={12} tint={MUTED} />
                                    <Text style={styles.sectionLabel}>메모{needsText ? '' : ' (선택)'}</Text>
                                </View>
                                <View style={styles.memoBox}>
                                    <TextInput
                                        style={styles.memoInput}
                                        placeholder="오늘 한 문장, 어떻게 말했나요?"
                                        placeholderTextColor="#8B8177"
                                        value={note}
                                        onChangeText={setNote}
                                        multiline
                                        maxLength={200}
                                        editable={!loading}
                                    />
                                </View>
                            </GlassView>

                            <GlassView intensity={14} style={styles.aiCard}>
                                <PixelIcon name="aiBuddy" size={28} />
                                <View style={{ flex: 1, gap: 3 }}>
                                    <Text style={styles.aiLabel}>AI 검증</Text>
                                    <Text style={styles.aiText}>
                                        {autoVerified ? '사진과 메모로 자동 확인해요' : '탭 한 번으로 완료 처리돼요'}
                                    </Text>
                                </View>
                                <View style={[styles.toggle, !autoVerified && styles.toggleOff]}>
                                    <View style={styles.knob} />
                                </View>
                            </GlassView>

                        </ScrollView>

                        <View style={styles.footer}>
                            <TouchableOpacity
                                style={styles.skipBtn}
                                onPress={onClose}
                                disabled={loading}
                                activeOpacity={0.85}
                            >
                                <Text style={styles.skipText}>건너뛰기</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.submitBtn, !canSubmit && styles.submitBtnOff]}
                                onPress={onSubmit}
                                disabled={!canSubmit}
                                activeOpacity={0.9}
                            >
                                {loading ? (
                                    <CarSpinner size="small" label="" labelColor="#fff" />
                                ) : (
                                    <Text style={styles.submitText}>기록하기</Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </GlassView>
                </KeyboardAvoidingView>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, justifyContent: 'flex-end' },
    overlay: { ...StyleSheet.absoluteFillObject },
    keyboardView: { justifyContent: 'flex-end' },

    sheet: {
        maxHeight: '92%',
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        paddingHorizontal: 18,
        paddingTop: 22,
        paddingBottom: 28,
        backgroundColor: 'rgba(255, 254, 250, 0.23)',
        borderWidth: 1.5,
        borderColor: 'rgba(255, 255, 255, 0.82)',
    },

    metaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 4 },
    metaLabel: { fontSize: 12, fontFamily: 'Mona', color: MUTED, letterSpacing: 0.72 },
    metaClose: { fontSize: 12, fontFamily: 'Mona', color: '#69625B', letterSpacing: 0.72 },

    title: { fontSize: 24, fontFamily: 'Mona', color: INK, lineHeight: 30, marginTop: 20, paddingHorizontal: 4 },

    chipRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 14, paddingHorizontal: 4 },
    chip: {
        flexDirection: 'row', alignItems: 'center', gap: 7,
        paddingVertical: 6, paddingHorizontal: 11, borderRadius: 14,
        backgroundColor: 'rgba(255, 254, 250, 0.21)',
        borderWidth: 1.5, borderColor: 'rgba(255, 255, 255, 0.80)',
        flexShrink: 1,
    },
    chipDot: { width: 7, height: 7, borderRadius: 2, backgroundColor: RED },
    chipText: { fontSize: 12, fontFamily: 'Mona', color: INK, flexShrink: 1 },
    chipMeta: { fontSize: 12, fontFamily: 'Mona', color: MUTED_B, flexShrink: 1 },

    panel: {
        marginTop: 18, borderRadius: 26, padding: 18, gap: 14,
        backgroundColor: 'rgba(255, 254, 250, 0.13)',
        borderWidth: 1.5, borderColor: 'rgba(255, 255, 255, 0.80)',
    },
    sectionHead: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    sectionLabel: { fontSize: 12, fontFamily: 'Mona', color: MUTED, letterSpacing: 0.96 },

    field: {
        borderRadius: 16, paddingVertical: 13, paddingHorizontal: 14,
        backgroundColor: 'rgba(255, 254, 250, 0.13)',
        borderWidth: 1.5, borderColor: 'rgba(255, 255, 255, 0.73)',
    },
    fieldInput: { fontSize: 12, fontFamily: 'Mona', color: INK, padding: 0 },

    photoBox: {
        height: 168, borderRadius: 18,
        borderWidth: 1.5, borderStyle: 'dashed', borderColor: 'rgba(146, 118, 96, 0.45)',
        backgroundColor: 'rgba(255, 254, 250, 0.13)',
        alignItems: 'center', justifyContent: 'center', gap: 11,
        overflow: 'hidden',
    },
    photo: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
    photoOverlay: {
        position: 'absolute', left: 0, right: 0, bottom: 0,
        paddingVertical: 8, alignItems: 'center',
        backgroundColor: 'rgba(25, 21, 17, 0.45)',
    },
    photoOverlayText: { fontSize: 12, fontFamily: 'Mona', color: '#FCFCFA' },
    photoHint: { fontSize: 12, fontFamily: 'Mona', color: '#5A534C' },

    memoBox: {
        borderRadius: 16, paddingVertical: 13, paddingHorizontal: 14, minHeight: 62,
        backgroundColor: 'rgba(255, 254, 250, 0.13)',
        borderWidth: 1.5, borderColor: 'rgba(255, 255, 255, 0.73)',
    },
    memoInput: { fontSize: 12, fontFamily: 'Mona', color: INK, lineHeight: 18, padding: 0, minHeight: 36 },

    aiCard: {
        flexDirection: 'row', alignItems: 'center', gap: 12,
        marginTop: 12, borderRadius: 20, paddingVertical: 14, paddingHorizontal: 15,
        backgroundColor: 'rgba(255, 254, 250, 0.14)',
        borderWidth: 1.5, borderColor: 'rgba(255, 255, 255, 0.74)',
    },
    aiLabel: { fontSize: 12, fontFamily: 'Mona', color: RED, letterSpacing: 0.72 },
    aiText: { fontSize: 12, fontFamily: 'Mona', color: '#4A443E' },
    toggle: {
        width: 40, height: 24, borderRadius: 12, backgroundColor: RED,
        flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', padding: 2,
    },
    toggleOff: { backgroundColor: 'rgba(112, 96, 82, 0.28)', justifyContent: 'flex-start' },
    knob: { width: 20, height: 20, borderRadius: 10, backgroundColor: '#FFFFFF' },

    footer: { flexDirection: 'row', gap: 10, marginTop: 20 },
    skipBtn: {
        width: 96, height: 54, borderRadius: 27,
        alignItems: 'center', justifyContent: 'center',
        backgroundColor: 'rgba(255, 254, 250, 0.13)',
        borderWidth: 1.5, borderColor: 'rgba(255, 255, 255, 0.80)',
    },
    skipText: { fontSize: 12, fontFamily: 'Mona', color: '#4A443E', letterSpacing: 0.6 },
    submitBtn: {
        flex: 1, height: 54, borderRadius: 27,
        alignItems: 'center', justifyContent: 'center',
        backgroundColor: RED,
        shadowColor: RED, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.34, shadowRadius: 24, elevation: 6,
    },
    submitBtnOff: { backgroundColor: 'rgba(255, 48, 72, 0.35)', shadowOpacity: 0 },
    submitText: { fontSize: 12, fontFamily: 'Mona', color: '#FCFCFA', letterSpacing: 0.72 },
});
