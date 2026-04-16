import React from 'react';
import {
    ActivityIndicator,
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

function getVerificationMethodLabel(method?: string) {
    switch (method) {
        case 'CHECK_ONLY':
            return '완료 체크';
        case 'TEXT_ONLY':
            return '텍스트 기록';
        case 'PHOTO_ONLY':
            return '사진 인증';
        case 'PHOTO_TEXT':
            return '사진 + 텍스트';
        case 'NUMERIC_ONLY':
            return '수치 입력';
        case 'NUMERIC_PHOTO':
            return '수치 + 사진';
        default:
            return method || '체크인';
    }
}

function getTaskKindLabel(kind?: string) {
    return kind === 'MEASUREMENT' ? '측정형' : '수행형';
}

function getTaskKindIcon(kind?: string) {
    return kind === 'MEASUREMENT' ? 'bar-chart-outline' : 'flash-outline';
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

    if (!action) return null;

    const method = action.verificationMethod;

    const requiresNumeric =
        method === 'NUMERIC_ONLY' || method === 'NUMERIC_PHOTO';

    const requiresPhoto =
        method === 'PHOTO_ONLY' ||
        method === 'PHOTO_TEXT' ||
        method === 'NUMERIC_PHOTO';

    const requiresText =
        method === 'TEXT_ONLY' || method === 'PHOTO_TEXT';

    const isCheckOnly = method === 'CHECK_ONLY';

    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={onClose}
        >
            <View style={styles.modalContainer}>
                <TouchableWithoutFeedback onPress={onClose}>
                    <View style={[styles.overlay, { backgroundColor: C.overlay }]} />
                </TouchableWithoutFeedback>

                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                    style={styles.keyboardView}
                >
                    <View
                        style={[
                            styles.modal,
                            { backgroundColor: C.bg300, borderColor: C.border100 },
                            theme.shadows.modal,
                        ]}
                    >
                        <ScrollView showsVerticalScrollIndicator={false}>
                            <View style={[styles.handle, { backgroundColor: C.border200 }]} />

                            <View style={{ marginBottom: Spacing.lg }}>
                                <View style={[S.rowCenter, { marginBottom: Spacing.xs }]}>
                                    <Ionicons
                                        name={getTaskKindIcon(action.actionKind) as any}
                                        size={12}
                                        color={
                                            action.actionKind === 'MEASUREMENT'
                                                ? C.warning
                                                : C.primary
                                        }
                                    />
                                    <Text
                                        style={[
                                            S.caption,
                                            {
                                                color:
                                                    action.actionKind === 'MEASUREMENT'
                                                        ? C.warning
                                                        : C.primary,
                                                marginLeft: Spacing.xs,
                                                fontWeight: '700',
                                            },
                                        ]}
                                    >
                                        {getTaskKindLabel(action.actionKind)}
                                    </Text>
                                </View>

                                <Text style={[S.h3, { marginBottom: Spacing.sm }]}>
                                    {action.title}
                                </Text>

                                {!!action.description && (
                                    <Text
                                        style={[
                                            S.bodyS,
                                            {
                                                color: C.text300,
                                                marginBottom: Spacing.md,
                                                lineHeight: 20,
                                            },
                                        ]}
                                    >
                                        {action.description}
                                    </Text>
                                )}

                                <View style={[S.rowCenter, { marginBottom: Spacing.md }]}>
                                    <Ionicons
                                        name="shield-checkmark-outline"
                                        size={13}
                                        color={C.info}
                                    />
                                    <Text
                                        style={[
                                            S.caption,
                                            { color: C.info, marginLeft: Spacing.xs },
                                        ]}
                                    >
                                        인증 방식: {getVerificationMethodLabel(method)}
                                    </Text>
                                </View>
                            </View>

                            <View style={[S.divider, { marginBottom: Spacing.xl }]} />

                            {requiresNumeric && (
                                <>
                                    <View style={[S.rowCenter, { marginBottom: Spacing.md }]}>
                                        <Ionicons
                                            name="stats-chart-outline"
                                            size={13}
                                            color={C.text300}
                                        />
                                        <Text style={[S.label, { marginLeft: Spacing.xs }]}>
                                            측정값 입력
                                        </Text>
                                    </View>

                                    <TextInput
                                        style={[S.input, { marginBottom: Spacing.xl }]}
                                        placeholder="예: 72.5"
                                        placeholderTextColor={C.text500}
                                        value={valueReported}
                                        onChangeText={setValueReported}
                                        keyboardType="decimal-pad"
                                        editable={!loading}
                                    />
                                </>
                            )}

                            {(requiresPhoto || isCheckOnly) && (
                                <>
                                    <View style={[S.rowCenter, { marginBottom: Spacing.md }]}>
                                        <Ionicons name="camera-outline" size={13} color={C.text300} />
                                        <Text style={[S.label, { marginLeft: Spacing.xs }]}>
                                            인증 사진 {requiresPhoto ? '(필수)' : '(선택)'}
                                        </Text>
                                    </View>

                                    <TouchableOpacity
                                        style={[
                                            styles.photoArea,
                                            { borderRadius: Radius.lg, overflow: 'hidden' },
                                        ]}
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
                                                    <Text style={[S.caption, { color: '#fff' }]}>
                                                        탭해서 변경
                                                    </Text>
                                                </View>
                                            </View>
                                        ) : (
                                            <View
                                                style={[
                                                    styles.photoPlaceholder,
                                                    { backgroundColor: C.bg500, borderColor: C.border100 },
                                                ]}
                                            >
                                                <Ionicons
                                                    name="camera-outline"
                                                    size={32}
                                                    color={C.text400}
                                                />
                                                <Text
                                                    style={[
                                                        S.bodyS,
                                                        { color: C.text300, marginTop: Spacing.sm },
                                                    ]}
                                                >
                                                    사진 추가하기
                                                </Text>
                                                <Text
                                                    style={[
                                                        S.caption,
                                                        { color: C.text400, marginTop: Spacing.xs },
                                                    ]}
                                                >
                                                    카메라 또는 갤러리
                                                </Text>
                                            </View>
                                        )}
                                    </TouchableOpacity>
                                </>
                            )}

                            {(requiresText || isCheckOnly) && (
                                <>
                                    <View style={[S.rowCenter, { marginBottom: Spacing.md }]}>
                                        <Ionicons name="create-outline" size={13} color={C.text300} />
                                        <Text style={[S.label, { marginLeft: Spacing.xs }]}>
                                            오늘의 메모 {requiresText ? '(필수)' : '(선택)'}
                                        </Text>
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
                                    <Text
                                        style={[
                                            S.caption,
                                            {
                                                color: C.text400,
                                                textAlign: 'right',
                                                marginBottom: Spacing.xl,
                                            },
                                        ]}
                                    >
                                        {note.length}/200
                                    </Text>
                                </>
                            )}

                            <TouchableOpacity
                                style={[
                                    S.btnPrimary,
                                    loading && { backgroundColor: C.text400 },
                                    !loading && theme.shadows.red,
                                    { marginBottom: Spacing.sm },
                                ]}
                                onPress={onSubmit}
                                disabled={loading}
                            >
                                {loading ? (
                                    <View style={S.rowCenter}>
                                        <ActivityIndicator color="#fff" size="small" />
                                        <Text style={[S.btnPrimaryText, { marginLeft: Spacing.sm }]}>
                                            체크인 저장 중...
                                        </Text>
                                    </View>
                                ) : (
                                    <View style={S.rowCenter}>
                                        <Ionicons name="flag" size={16} color="#fff" />
                                        <Text style={[S.btnPrimaryText, { marginLeft: Spacing.sm }]}>
                                            체크인 인증하기
                                        </Text>
                                    </View>
                                )}
                            </TouchableOpacity>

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
    modalContainer: { flex: 1 },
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
    photoArea: {
        marginBottom: Spacing.xl,
    },
    photoPlaceholder: {
        height: 140,
        borderRadius: Radius.lg,
        borderWidth: 1,
        borderStyle: 'dashed',
        alignItems: 'center',
        justifyContent: 'center',
    },
    photoPreview: {
        width: '100%',
        height: 180,
        borderRadius: Radius.lg,
    },
    photoChangeOverlay: {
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