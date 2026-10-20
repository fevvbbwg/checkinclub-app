import React, { useState } from 'react';
import { ActivityIndicator, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Press from '@components/v4/Press';
import { R4, T, V4 } from '@/constants/v4';
import { submitReport, ReportTargetType } from '@/services/reportService';

const REASONS = ['욕설·혐오 표현', '음란·폭력 콘텐츠', '스팸·광고', '허위·부정한 인증'];

export default function ReportModal({ visible, targetType, targetId, onClose }: {
    visible: boolean; targetType: ReportTargetType; targetId: number; onClose: () => void;
}) {
    const [reason, setReason] = useState('');
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const close = () => {
        if (submitting) return;
        setReason(''); setError(''); setSubmitted(false); onClose();
    };

    const submit = async () => {
        if (!reason.trim()) { setError('신고 사유를 선택하거나 입력해 주세요.'); return; }
        if (!targetId || targetId <= 0) { setError('신고 대상을 확인할 수 없습니다.'); return; }
        setSubmitting(true); setError('');
        try {
            await submitReport(targetType, targetId, reason);
            setSubmitted(true);
        } catch (cause: any) {
            setError(cause?.response?.data?.message || '신고를 접수하지 못했습니다. 다시 시도해 주세요.');
        } finally { setSubmitting(false); }
    };

    return (
        <Modal visible={visible} transparent animationType="fade" onRequestClose={close}>
            <View style={styles.overlay}>
                <Pressable style={StyleSheet.absoluteFill} onPress={close} accessibilityLabel="신고 창 닫기" />
                <View style={styles.sheet}>
                    <View style={styles.heading}>
                        <Ionicons name="flag-outline" size={20} color={V4.red} />
                        <Text style={styles.title}>{submitted ? '신고 접수 완료' : '신고하기'}</Text>
                        <Press onPress={close} disabled={submitting} accessibilityLabel="닫기"><Ionicons name="close" size={22} color={V4.ink3} /></Press>
                    </View>
                    {submitted ? (
                        <>
                            <Text style={styles.help}>신고 내용이 관리자에게 전달되었습니다.</Text>
                            <Press onPress={close} style={styles.submit}><Text style={styles.submitText}>확인</Text></Press>
                        </>
                    ) : (
                        <>
                            <Text style={styles.help}>신고 사유를 선택하거나 직접 적어 주세요.</Text>
                            <View style={styles.reasons}>{REASONS.map(item => (
                                <Press key={item} onPress={() => { setReason(item); setError(''); }} style={[styles.reason, reason === item && styles.reasonSelected]}>
                                    <Text style={styles.reasonText}>{item}</Text>
                                </Press>
                            ))}</View>
                            <TextInput value={reason} onChangeText={value => { setReason(value); setError(''); }}
                                placeholder="신고 사유" placeholderTextColor={V4.ink4} multiline maxLength={500}
                                editable={!submitting} style={styles.input} />
                            {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
                            <View style={styles.actions}>
                                <Press onPress={close} disabled={submitting} style={styles.cancel}><Text style={styles.cancelText}>취소</Text></Press>
                                <Press onPress={() => void submit()} disabled={submitting} style={styles.submit}>
                                    {submitting ? <ActivityIndicator color={V4.onRed} /> : <Text style={styles.submitText}>신고 접수</Text>}
                                </Press>
                            </View>
                        </>
                    )}
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'center', padding: 24 },
    sheet: { backgroundColor: V4.bg, borderRadius: R4.card, padding: 20, gap: 12 },
    heading: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    title: { flex: 1, ...T.h, color: V4.ink },
    help: { ...T.small, color: V4.ink3 },
    reasons: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    reason: { paddingVertical: 7, paddingHorizontal: 10, borderRadius: R4.full, backgroundColor: V4.surface },
    reasonSelected: { backgroundColor: V4.redSoft },
    reasonText: { ...T.caption, color: V4.ink2 },
    input: { minHeight: 84, borderWidth: 1, borderColor: V4.line, borderRadius: R4.md, padding: 12, color: V4.ink, textAlignVertical: 'top' },
    error: { ...T.small, color: V4.red },
    actions: { flexDirection: 'row', gap: 8 },
    cancel: { flex: 1, alignItems: 'center', padding: 12, backgroundColor: V4.surface, borderRadius: R4.md },
    cancelText: { ...T.btn, color: V4.ink2 },
    submit: { flex: 1, alignItems: 'center', padding: 12, backgroundColor: V4.red, borderRadius: R4.md },
    submitText: { ...T.btn, color: V4.onRed },
});
