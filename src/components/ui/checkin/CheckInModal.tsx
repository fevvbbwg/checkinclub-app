import React from 'react';
import {
    ActivityIndicator,
    Image,
    KeyboardAvoidingView,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    Text, TextInput, TouchableOpacity,
    TouchableWithoutFeedback,
    View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TodayAction } from '../../../types/goal';

interface CheckInModalProps {
    visible: boolean;
    action: TodayAction | null;
    note: string;
    setNote: (text: string) => void;
    photo: string | null;
    loading: boolean;
    onPhotoPress: () => void;
    onSubmit: () => void;
    onClose: () => void;
}

export default function CheckInModal({
    visible, action, note, setNote,
    photo, loading, onPhotoPress, onSubmit, onClose,
}: CheckInModalProps) {
    if (!action) return null;

    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={onClose}
        >
            <View style={styles.modalContainer}>
                <TouchableWithoutFeedback onPress={onClose}>
                    <View style={styles.overlay} />
                </TouchableWithoutFeedback>

                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                    style={styles.keyboardView}
                >
                    <View style={styles.modal}>
                        <ScrollView showsVerticalScrollIndicator={false}>
                            <View style={styles.handle} />
                            <View style={styles.actionInfo}>
                                <Text style={styles.goalLabel}>
                                    <Ionicons name="flag" size={12} color="#A0AAB5" /> {action.goalTitle}
                                </Text>
                                <Text style={styles.actionTitle}>
                                    {action.actionTitle}
                                </Text>
                                <Text style={styles.verifyGuide}>
                                    <Ionicons name="camera" size={13} color="#93C5FD" /> {action.verificationGuide}
                                </Text>
                                {action.currentStreak > 0 && (
                                    <View style={styles.streakBadge}>
                                        <Text style={styles.streakText}>
                                            <Ionicons name="flame" size={13} color="#F59E0B" /> {action.currentStreak}일 연속 완주 중!
                                        </Text>
                                    </View>
                                )}
                            </View>

                            <View style={styles.divider} />

                            <Text style={styles.sectionLabel}><Ionicons name="camera" size={13} color="#A0AAB5" /> 인증 사진 (선택)</Text>
                            <TouchableOpacity
                                style={styles.photoArea}
                                onPress={onPhotoPress}
                                disabled={loading}
                            >
                                {photo ? (
                                    <View>
                                        <Image
                                            source={{ uri: photo }}
                                            style={styles.photoPreview}
                                            resizeMode="cover"
                                        />
                                        <View style={styles.photoChangeOverlay}>
                                            <Text style={styles.photoChangeText}>
                                                탭해서 변경
                                            </Text>
                                        </View>
                                    </View>
                                ) : (
                                    <View style={styles.photoPlaceholder}>
                                        <Ionicons name="camera" size={32} color="#A0AAB5" style={{ marginBottom: 8 }} />
                                        <Text style={styles.photoPlaceholderText}>
                                            사진 추가하기
                                        </Text>
                                        <Text style={styles.photoPlaceholderSub}>
                                            카메라 또는 갤러리
                                        </Text>
                                    </View>
                                )}
                            </TouchableOpacity>
                            <Text style={styles.sectionLabel}><Ionicons name="create" size={13} color="#A0AAB5" /> 오늘 한마디 (선택)</Text>
                            <TextInput
                                style={styles.noteInput}
                                placeholder="오늘 어떻게 완주했나요? (예: 한강 러닝 30분 완료!)"
                                placeholderTextColor="#7A879E"
                                value={note}
                                onChangeText={setNote}
                                multiline
                                maxLength={200}
                                editable={!loading}
                            />
                            <Text style={styles.noteCount}>{note.length}/200</Text>

                            <TouchableOpacity
                                style={[
                                    styles.submitBtn,
                                    loading && styles.submitBtnDisabled,
                                ]}
                                onPress={onSubmit}
                                disabled={loading}
                            >
                                {loading ? (
                                    <View style={styles.loadingRow}>
                                        <ActivityIndicator color="#fff" size="small" />
                                        <Text style={styles.submitBtnText}>
                                            {'  '}AI 피드백 생성 중...
                                        </Text>
                                    </View>
                                ) : (
                                    <Text style={styles.submitBtnText}>
                                        <Ionicons name="flag" size={16} color="#FFFFFF" /> 완주 인증하기
                                    </Text>
                                )}
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.cancelBtn}
                                onPress={onClose}
                                disabled={loading}
                            >
                                <Text style={styles.cancelBtnText}>취소</Text>
                            </TouchableOpacity>

                        </ScrollView>
                    </View>
                </KeyboardAvoidingView>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    modalContainer: {
        flex: 1,
    },
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.6)',
    },
    keyboardView: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        maxHeight: '90%',
    },
    modal: {
        backgroundColor: '#1A212D',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        padding: 24,
        paddingBottom: Platform.OS === 'ios' ? 40 : 24,
        borderTopWidth: 1,
        borderColor: '#2A3441',
    },
    handle: {
        width: 40, height: 4,
        backgroundColor: '#2A3441',
        borderRadius: 2,
        alignSelf: 'center',
        marginBottom: 20,
    },
    actionInfo: { marginBottom: 16 },
    goalLabel: { color: '#7A879E', fontSize: 12, marginBottom: 4 },
    actionTitle: {
        color: '#FFFFFF', fontSize: 20,
        fontWeight: 'bold', marginBottom: 8,
    },
    verifyGuide: { color: '#93C5FD', fontSize: 13, marginBottom: 10 },
    streakBadge: {
        backgroundColor: '#2A1F00',
        borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6,
        alignSelf: 'flex-start',
    },
    streakText: { color: '#F59E0B', fontSize: 13, fontWeight: 'bold' },
    divider: { height: 1, backgroundColor: '#2A3441', marginBottom: 20 },

    sectionLabel: {
        color: '#A0AAB5', fontSize: 13,
        fontWeight: '600', marginBottom: 10,
    },

    photoArea: {
        borderRadius: 12, overflow: 'hidden',
        marginBottom: 20,
    },
    photoPlaceholder: {
        height: 140,
        backgroundColor: '#11151C',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#2A3441',
        borderStyle: 'dashed',
        alignItems: 'center',
        justifyContent: 'center',
    },
    photoPlaceholderIcon: { fontSize: 32, marginBottom: 8 },
    photoPlaceholderText: {
        color: '#A0AAB5', fontSize: 14, fontWeight: '600',
    },
    photoPlaceholderSub: {
        color: '#7A879E', fontSize: 12, marginTop: 4,
    },
    photoPreview: {
        width: '100%', height: 180,
        borderRadius: 12,
    },
    photoChangeOverlay: {
        position: 'absolute', bottom: 0,
        left: 0, right: 0,
        backgroundColor: 'rgba(0,0,0,0.5)',
        padding: 8, alignItems: 'center',
        borderBottomLeftRadius: 12,
        borderBottomRightRadius: 12,
    },
    photoChangeText: {
        color: '#fff', fontSize: 12,
    },
    noteInput: {
        backgroundColor: '#11151C',
        borderRadius: 10, padding: 14,
        color: '#FFFFFF', fontSize: 15,
        borderWidth: 1, borderColor: '#2A3441',
        minHeight: 80, textAlignVertical: 'top',
        marginBottom: 4,
    },
    noteCount: {
        color: '#7A879E', fontSize: 11,
        textAlign: 'right', marginBottom: 20,
    },
    submitBtn: {
        backgroundColor: '#E53935',
        borderRadius: 10, padding: 16,
        alignItems: 'center', marginBottom: 10,
        ...Platform.select({
            ios: {
                shadowColor: '#E53935',
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: 0.8,
                shadowRadius: 10,
            },
            android: { elevation: 5 },
        }),
    },
    submitBtnDisabled: { backgroundColor: '#6B7280' },
    submitBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
    loadingRow: { flexDirection: 'row', alignItems: 'center' },
    cancelBtn: { padding: 12, alignItems: 'center' },
    cancelBtnText: { color: '#7A879E', fontSize: 15 },
});