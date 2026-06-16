import React, { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';
import { Radius, Spacing } from '@/constants/theme';
import crewService, { CrewNotice } from '@/services/CrewService';

interface Props {
    crewId: number;
    isLeader: boolean;
}

interface FormState {
    title: string;
    content: string;
    isPinned: boolean;
}

const EMPTY_FORM: FormState = { title: '', content: '', isPinned: false };

function formatDate(iso: string) {
    const d = new Date(iso);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}.${m}.${day}`;
}

export default function CrewNoticeTab({ crewId, isLeader }: Props) {
    const { theme } = useTheme();
    const C = theme.colors;

    const [notices, setNotices] = useState<CrewNotice[]>([]);
    const [loading, setLoading] = useState(true);
    const [formVisible, setFormVisible] = useState(false);
    const [editTarget, setEditTarget] = useState<CrewNotice | null>(null);
    const [form, setForm] = useState<FormState>(EMPTY_FORM);
    const [submitting, setSubmitting] = useState(false);

    const loadNotices = useCallback(async () => {
        setLoading(true);
        try {
            const data = await crewService.getNotices(crewId);
            setNotices(data);
        } catch (e: any) {
            Alert.alert('오류', e?.response?.data?.message ?? '공지사항을 불러오지 못했습니다.');
        } finally {
            setLoading(false);
        }
    }, [crewId]);

    useEffect(() => { loadNotices(); }, [loadNotices]);

    const openCreate = () => {
        setEditTarget(null);
        setForm(EMPTY_FORM);
        setFormVisible(true);
    };

    const openEdit = (notice: CrewNotice) => {
        setEditTarget(notice);
        setForm({ title: notice.title, content: notice.content, isPinned: notice.isPinned });
        setFormVisible(true);
    };

    const closeForm = () => {
        setFormVisible(false);
        setEditTarget(null);
        setForm(EMPTY_FORM);
    };

    const handleSubmit = async () => {
        if (!form.title.trim() || !form.content.trim()) {
            Alert.alert('입력 필요', '제목과 내용을 모두 입력해주세요.');
            return;
        }
        setSubmitting(true);
        try {
            if (editTarget) {
                const updated = await crewService.updateNotice(crewId, editTarget.noticeId, form);
                setNotices(prev =>
                    prev.map(n => n.noticeId === editTarget.noticeId ? { ...n, ...updated } : n)
                        .sort((a, b) => Number(b.isPinned) - Number(a.isPinned))
                );
            } else {
                const created = await crewService.createNotice(crewId, form);
                setNotices(prev =>
                    [created, ...prev].sort((a, b) => Number(b.isPinned) - Number(a.isPinned))
                );
            }
            closeForm();
        } catch (e: any) {
            Alert.alert('오류', e?.response?.data?.message ?? '오류가 발생했습니다.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = (notice: CrewNotice) => {
        Alert.alert(
            '공지 삭제',
            `"${notice.title}" 공지를 삭제하시겠습니까?`,
            [
                { text: '취소', style: 'cancel' },
                {
                    text: '삭제',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await crewService.deleteNotice(crewId, notice.noticeId);
                            setNotices(prev => prev.filter(n => n.noticeId !== notice.noticeId));
                        } catch (e: any) {
                            Alert.alert('오류', e?.response?.data?.message ?? '삭제에 실패했습니다.');
                        }
                    },
                },
            ]
        );
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={[styles.headerTitle, { color: C.text100 }]}>공지사항</Text>
                {isLeader && (
                    <TouchableOpacity
                        style={[styles.createBtn, { backgroundColor: C.primary }]}
                        onPress={openCreate}
                        activeOpacity={0.8}
                    >
                        <Ionicons name="add" size={16} color="#fff" />
                        <Text style={styles.createBtnText}>공지 등록</Text>
                    </TouchableOpacity>
                )}
            </View>

            {loading ? (
                <ActivityIndicator color={C.primary} style={{ marginTop: Spacing.xl }} />
            ) : notices.length === 0 ? (
                <View style={styles.emptyWrap}>
                    <Ionicons name="megaphone-outline" size={36} color={C.text500} />
                    <Text style={[styles.emptyText, { color: C.text400 }]}>등록된 공지사항이 없습니다.</Text>
                </View>
            ) : (
                notices.map(notice => (
                    <View
                        key={notice.noticeId}
                        style={[
                            styles.card,
                            { backgroundColor: C.bg300, borderColor: notice.isPinned ? C.primary + '55' : C.border100 },
                        ]}
                    >
                        <View style={styles.cardTop}>
                            <View style={styles.titleRow}>
                                {notice.isPinned && (
                                    <Ionicons name="pin" size={13} color={C.primary} style={styles.pinIcon} />
                                )}
                                <Text style={[styles.cardTitle, { color: C.text100 }]} numberOfLines={2}>
                                    {notice.title}
                                </Text>
                            </View>
                            {isLeader && (
                                <View style={styles.actions}>
                                    <TouchableOpacity onPress={() => openEdit(notice)} hitSlop={8}>
                                        <Ionicons name="pencil-outline" size={15} color={C.text400} />
                                    </TouchableOpacity>
                                    <TouchableOpacity onPress={() => handleDelete(notice)} hitSlop={8} style={styles.deleteBtn}>
                                        <Ionicons name="trash-outline" size={15} color={C.danger} />
                                    </TouchableOpacity>
                                </View>
                            )}
                        </View>

                        <Text style={[styles.cardContent, { color: C.text300 }]}>{notice.content}</Text>

                        <Text style={[styles.cardMeta, { color: C.text500 }]}>
                            {notice.authorNickname} · {formatDate(notice.createdAt)}
                        </Text>
                    </View>
                ))
            )}

            <Modal visible={formVisible} transparent animationType="fade" onRequestClose={closeForm}>
                <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={closeForm} />
                <View style={styles.modalWrapper} pointerEvents="box-none">
                    <View style={[styles.modal, { backgroundColor: C.bg300, borderColor: C.border100 }]}>
                        <Text style={[styles.modalTitle, { color: C.text100 }]}>
                            {editTarget ? '공지 수정' : '공지 등록'}
                        </Text>

                        <TextInput
                            style={[styles.input, { backgroundColor: C.bg400, color: C.text100, borderColor: C.border200 }]}
                            placeholder="제목 (최대 200자)"
                            placeholderTextColor={C.text500}
                            value={form.title}
                            onChangeText={t => setForm(f => ({ ...f, title: t }))}
                            maxLength={200}
                        />

                        <TextInput
                            style={[styles.textarea, { backgroundColor: C.bg400, color: C.text100, borderColor: C.border200 }]}
                            placeholder="내용"
                            placeholderTextColor={C.text500}
                            value={form.content}
                            onChangeText={t => setForm(f => ({ ...f, content: t }))}
                            multiline
                            textAlignVertical="top"
                        />

                        <TouchableOpacity
                            style={styles.pinRow}
                            onPress={() => setForm(f => ({ ...f, isPinned: !f.isPinned }))}
                            activeOpacity={0.7}
                        >
                            <View style={[
                                styles.checkbox,
                                { borderColor: form.isPinned ? C.primary : C.border200, backgroundColor: form.isPinned ? C.primary : 'transparent' }
                            ]}>
                                {form.isPinned && <Ionicons name="checkmark" size={11} color="#fff" />}
                            </View>
                            <Text style={[styles.pinLabel, { color: C.text300 }]}>상단 고정</Text>
                        </TouchableOpacity>

                        <View style={styles.modalBtns}>
                            <TouchableOpacity
                                style={[styles.cancelBtn, { borderColor: C.border200 }]}
                                onPress={closeForm}
                                disabled={submitting}
                            >
                                <Text style={[styles.cancelBtnText, { color: C.text300 }]}>취소</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.submitBtn, { backgroundColor: C.primary }]}
                                onPress={handleSubmit}
                                disabled={submitting}
                                activeOpacity={0.8}
                            >
                                {submitting
                                    ? <ActivityIndicator size="small" color="#fff" />
                                    : <Text style={styles.submitBtnText}>{editTarget ? '수정' : '등록'}</Text>
                                }
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        gap: Spacing.md,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: Spacing.sm,
    },
    headerTitle: {
        fontSize: 16,
        fontWeight: '700',
        fontFamily: 'SUIT-Bold',
    },
    createBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: Spacing.md,
        paddingVertical: 7,
        borderRadius: Radius.full,
    },
    createBtnText: {
        color: '#fff',
        fontSize: 13,
        fontWeight: '700',
        fontFamily: 'SUIT',
    },
    emptyWrap: {
        alignItems: 'center',
        paddingVertical: Spacing.xl * 2,
        gap: Spacing.md,
    },
    emptyText: {
        fontSize: 14,
        fontFamily: 'SUIT',
    },
    card: {
        borderWidth: 1,
        borderRadius: Radius.md,
        padding: Spacing.lg,
        gap: Spacing.sm,
    },
    cardTop: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        gap: Spacing.sm,
    },
    titleRow: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 5,
    },
    pinIcon: {
        marginTop: 2,
    },
    cardTitle: {
        flex: 1,
        fontSize: 15,
        fontWeight: '700',
        fontFamily: 'SUIT-Bold',
        lineHeight: 21,
    },
    actions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
    },
    deleteBtn: {
        marginLeft: 2,
    },
    cardContent: {
        fontSize: 13,
        lineHeight: 20,
        fontFamily: 'SUIT',
    },
    cardMeta: {
        fontSize: 11,
        fontFamily: 'SUIT',
    },

    backdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.6)',
    },
    modalWrapper: {
        flex: 1,
        justifyContent: 'center',
        paddingHorizontal: Spacing.xl,
    },
    modal: {
        borderWidth: 1,
        borderRadius: Radius.lg,
        padding: Spacing.xl,
        gap: Spacing.md,
    },
    modalTitle: {
        fontSize: 16,
        fontWeight: '700',
        fontFamily: 'SUIT-Bold',
        marginBottom: Spacing.xs,
    },
    input: {
        borderWidth: 1,
        borderRadius: Radius.md,
        paddingHorizontal: Spacing.md,
        paddingVertical: 10,
        fontSize: 14,
        fontFamily: 'SUIT',
    },
    textarea: {
        borderWidth: 1,
        borderRadius: Radius.md,
        paddingHorizontal: Spacing.md,
        paddingVertical: 10,
        fontSize: 14,
        fontFamily: 'SUIT',
        minHeight: 100,
    },
    pinRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
    },
    checkbox: {
        width: 18,
        height: 18,
        borderWidth: 1.5,
        borderRadius: 4,
        alignItems: 'center',
        justifyContent: 'center',
    },
    pinLabel: {
        fontSize: 13,
        fontFamily: 'SUIT',
    },
    modalBtns: {
        flexDirection: 'row',
        gap: Spacing.sm,
        marginTop: Spacing.xs,
    },
    cancelBtn: {
        flex: 1,
        borderWidth: 1,
        borderRadius: Radius.md,
        paddingVertical: 12,
        alignItems: 'center',
    },
    cancelBtnText: {
        fontSize: 14,
        fontWeight: '600',
        fontFamily: 'SUIT',
    },
    submitBtn: {
        flex: 1,
        borderRadius: Radius.md,
        paddingVertical: 12,
        alignItems: 'center',
    },
    submitBtnText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '700',
        fontFamily: 'SUIT',
    },
});
