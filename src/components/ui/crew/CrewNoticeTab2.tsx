import React, { useCallback, useEffect, useState } from 'react';
import { Alert, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import PixelIcon from '@components/pixel/PixelIcon';
import crewService, { CrewNotice } from '@/services/CrewService';
import GlassView from '@components/common/GlassView';

const HC = {
    red: '#E8192C',
    purple: '#1E3F94',
    text: '#183472',
    sub: '#6B7897',
    faint: '#9AA5BD',
    card: 'rgba(255,255,255,0.9)',
    cardBorder: 'rgba(255,255,255,0.95)',
};

const softShadow = {
    shadowColor: '#13285F',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 3,
};

function fmtDate(iso?: string) {
    if (!iso) return '';
    return iso.slice(0, 10).replace(/-/g, '.');
}

export default function CrewNoticeTab2({ crewId, isLeader }: { crewId: number; isLeader: boolean }) {
    const [notices, setNotices] = useState<CrewNotice[]>([]);
    const [formOpen, setFormOpen] = useState(false);
    const [editTarget, setEditTarget] = useState<CrewNotice | null>(null);
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [pinned, setPinned] = useState(false);

    const load = useCallback(async () => {
        try {
            const data = await crewService.getNotices(crewId);
            setNotices([...data].sort((a, b) => Number(b.isPinned) - Number(a.isPinned)));
        } catch (e: any) {
            Alert.alert('오류', e?.response?.data?.message ?? '공지사항을 불러오지 못했습니다.');
        }
    }, [crewId]);

    useEffect(() => { load(); }, [load]);

    const resetForm = () => { setTitle(''); setContent(''); setPinned(false); setEditTarget(null); setFormOpen(false); };

    const submit = async () => {
        if (!title.trim() || !content.trim()) {
            Alert.alert('입력 필요', '제목과 내용을 모두 입력해주세요.');
            return;
        }
        try {
            if (editTarget) {
                await crewService.updateNotice(crewId, editTarget.noticeId, { title, content, isPinned: pinned });
            } else {
                await crewService.createNotice(crewId, { title, content, isPinned: pinned });
            }
            resetForm();
            load();
        } catch (e: any) {
            Alert.alert('오류', e?.response?.data?.message ?? '오류가 발생했습니다.');
        }
    };

    const startEdit = (n: CrewNotice) => {
        setEditTarget(n);
        setTitle(n.title);
        setContent(n.content);
        setPinned(n.isPinned);
        setFormOpen(true);
    };

    const del = (n: CrewNotice) => {
        Alert.alert('공지 삭제', '이 공지를 삭제할까요?', [
            { text: '취소', style: 'cancel' },
            {
                text: '삭제', style: 'destructive', onPress: async () => {
                    try {
                        await crewService.deleteNotice(crewId, n.noticeId);
                        setNotices((prev) => prev.filter((x) => x.noticeId !== n.noticeId));
                    } catch (e: any) {
                        Alert.alert('오류', e?.response?.data?.message ?? '삭제에 실패했습니다.');
                    }
                },
            },
        ]);
    };

    return (
        <View>
            {isLeader && (
                formOpen ? (
                    <GlassView style={[styles.card, softShadow]}>
                        <Text style={styles.formTitle}>{editTarget ? '공지 수정' : '새 공지 작성'}</Text>
                        <TextInput style={styles.input} placeholder="제목" placeholderTextColor={HC.faint} value={title} onChangeText={setTitle} />
                        <TextInput style={[styles.input, styles.textarea]} placeholder="내용을 입력하세요" placeholderTextColor={HC.faint} value={content} onChangeText={setContent} multiline />
                        <View style={styles.pinRow}>
                            <Text style={styles.pinLabel}>상단 고정</Text>
                            <Switch value={pinned} onValueChange={setPinned} trackColor={{ true: HC.red, false: '#E8EEFB' }} thumbColor="#fff" />
                        </View>
                        <View style={styles.formBtns}>
                            <TouchableOpacity style={styles.cancelBtn} onPress={resetForm} activeOpacity={0.85}><Text style={styles.cancelText}>취소</Text></TouchableOpacity>
                            <TouchableOpacity style={styles.saveBtn} onPress={submit} activeOpacity={0.88}><Text style={styles.saveText}>{editTarget ? '수정' : '등록'}</Text></TouchableOpacity>
                        </View>
                    </GlassView>
                ) : (
                    <TouchableOpacity style={[styles.writeBtn, softShadow]} onPress={() => setFormOpen(true)} activeOpacity={0.88}>
                        <PixelIcon name="plus" size={12} tint="#fff" />
                        <Text style={styles.writeText}>공지 작성</Text>
                    </TouchableOpacity>
                )
            )}

            {notices.length === 0 ? (
                <GlassView style={[styles.card, styles.empty, softShadow]}>
                    <PixelIcon name="bell" size={36} />
                    <Text style={styles.emptyText}>아직 공지가 없어요.</Text>
                </GlassView>
            ) : (
                notices.map((n) => (
                    <View key={n.noticeId} style={[styles.card, softShadow, n.isPinned && styles.cardPinned]}>
                        <View style={styles.noticeHead}>
                            {n.isPinned ? (
                                <View style={styles.pinBadge}><PixelIcon name="bell" size={11} /><Text style={styles.pinBadgeText}>고정</Text></View>
                            ) : null}
                            <Text style={styles.noticeTitle} numberOfLines={1}>{n.title}</Text>
                        </View>
                        <Text style={styles.noticeContent}>{n.content}</Text>
                        <View style={styles.noticeFoot}>
                            <Text style={styles.noticeMeta}>{n.authorNickname} · {fmtDate(n.createdAt)}</Text>
                            {isLeader ? (
                                <View style={styles.noticeActions}>
                                    <TouchableOpacity onPress={() => startEdit(n)} hitSlop={8}><Ionicons name="create-outline" size={17} color={HC.faint} /></TouchableOpacity>
                                    <TouchableOpacity onPress={() => del(n)} hitSlop={8}><Ionicons name="trash-outline" size={17} color={HC.faint} /></TouchableOpacity>
                                </View>
                            ) : null}
                        </View>
                    </View>
                ))
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    card: { backgroundColor: HC.card, borderWidth: 1.5, borderColor: HC.cardBorder, borderRadius: 22, padding: 16, marginBottom: 12 },
    cardPinned: { borderColor: '#D6E0F6', backgroundColor: 'rgba(255, 255, 255, 0.24)' },

    writeBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: HC.red, borderRadius: 18, paddingVertical: 13, marginBottom: 14 },
    writeText: { fontSize: 12, fontFamily: 'Mona', color: '#fff' },

    formTitle: { fontSize: 12, fontFamily: 'Mona', color: HC.text, marginBottom: 12 },
    input: { backgroundColor: 'rgba(255, 255, 255, 0.24)', borderWidth: 1.5, borderColor: 'rgba(255, 255, 255, 0.78)', borderRadius: 18, paddingHorizontal: 14, paddingVertical: 11, fontSize: 12, color: HC.text, fontFamily: 'Mona', marginBottom: 10 },
    textarea: { height: 96, textAlignVertical: 'top' },
    pinRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
    pinLabel: { fontSize: 12, fontFamily: 'Mona', color: HC.sub },
    formBtns: { flexDirection: 'row', gap: 10 },
    cancelBtn: { flex: 1, alignItems: 'center', paddingVertical: 12, borderRadius: 18, backgroundColor: '#EFF3FB' },
    cancelText: { fontSize: 12, fontFamily: 'Mona', color: HC.sub },
    saveBtn: { flex: 1.6, alignItems: 'center', paddingVertical: 12, borderRadius: 18, backgroundColor: HC.red },
    saveText: { fontSize: 12, fontFamily: 'Mona', color: '#fff' },

    noticeHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    pinBadge: { flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: '#FFECEF', borderRadius: 8, paddingHorizontal: 7, paddingVertical: 3 },
    pinBadgeText: { fontSize: 12, fontFamily: 'Mona', color: HC.red },
    noticeTitle: { flex: 1, fontSize: 12, fontFamily: 'Mona', color: HC.text },
    noticeContent: { fontSize: 12, color: '#183472', lineHeight: 18, fontFamily: 'Mona', marginTop: 10 },
    noticeFoot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 },
    noticeMeta: { fontSize: 12, color: HC.faint, fontFamily: 'Mona' },
    noticeActions: { flexDirection: 'row', gap: 14 },

    empty: { alignItems: 'center', paddingVertical: 30 },
    emptyText: { fontSize: 12, color: HC.sub, fontFamily: 'Mona', marginTop: 12 },
});
