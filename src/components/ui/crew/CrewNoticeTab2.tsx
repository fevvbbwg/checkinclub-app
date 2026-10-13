import React, { useCallback, useEffect, useState } from 'react';
import { Alert, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeOut } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import crewService, { CrewNotice } from '@/services/CrewService';

import Card from '@components/v4/Card';
import Press from '@components/v4/Press';
import Button from '@components/v4/Button';
import { R4, T, V4 } from '@/constants/v4';

const rise = (i: number) => FadeInDown.delay(60 + i * 55).springify().damping(18).stiffness(170);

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
    const [focus, setFocus] = useState<'title' | 'content' | null>(null);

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
        <View style={styles.wrap}>
            {isLeader && (
                formOpen ? (
                    <Animated.View key="form" entering={FadeInDown.springify().damping(18)} exiting={FadeOut.duration(140)}>
                        <Card padding={18}>
                            <Text style={styles.formTitle}>{editTarget ? '공지 수정' : '새 공지 작성'}</Text>
                            <TextInput
                                style={[styles.input, focus === 'title' && styles.inputFocus]}
                                placeholder="제목"
                                placeholderTextColor={V4.ink4}
                                value={title}
                                onChangeText={setTitle}
                                onFocus={() => setFocus('title')}
                                onBlur={() => setFocus(null)}
                            />
                            <TextInput
                                style={[styles.input, styles.textarea, focus === 'content' && styles.inputFocus]}
                                placeholder="내용을 입력하세요"
                                placeholderTextColor={V4.ink4}
                                value={content}
                                onChangeText={setContent}
                                multiline
                                onFocus={() => setFocus('content')}
                                onBlur={() => setFocus(null)}
                            />
                            <View style={styles.pinRow}>
                                <View style={styles.pinLabelRow}>
                                    <Ionicons name="pin-outline" size={16} color={V4.ink2} />
                                    <Text style={styles.pinLabel}>상단 고정</Text>
                                </View>
                                <Switch
                                    value={pinned}
                                    onValueChange={setPinned}
                                    trackColor={{ true: V4.red, false: V4.surface2 }}
                                    thumbColor={V4.bg}
                                />
                            </View>
                            <View style={styles.formBtns}>
                                <Button label="취소" variant="secondary" onPress={resetForm} style={styles.cancelBtn} />
                                <Button label={editTarget ? '수정' : '등록'} onPress={submit} style={styles.saveBtn} />
                            </View>
                        </Card>
                    </Animated.View>
                ) : (
                    <Animated.View key="write" entering={FadeIn.duration(180)}>
                        <Button label="공지 작성" icon="add" onPress={() => setFormOpen(true)} />
                    </Animated.View>
                )
            )}

            {notices.length === 0 ? (
                <Card style={styles.empty}>
                    <Ionicons name="megaphone-outline" size={30} color={V4.ink4} />
                    <Text style={styles.emptyText}>아직 공지가 없어요.</Text>
                </Card>
            ) : (
                notices.map((n, i) => (
                    <Animated.View key={n.noticeId} entering={rise(i)}>
                        {/* 고정 공지만 빨간 테두리로 앞에 선다 */}
                        <Card tone={n.isPinned ? 'red' : 'white'} padding={18}>
                            <View style={styles.noticeHead}>
                                {n.isPinned ? (
                                    <View style={styles.pinBadge}>
                                        <Ionicons name="pin" size={11} color={V4.onRed} />
                                        <Text style={styles.pinBadgeText}>고정</Text>
                                    </View>
                                ) : null}
                                <Text style={styles.noticeTitle} numberOfLines={1}>{n.title}</Text>
                            </View>
                            <Text style={styles.noticeContent}>{n.content}</Text>
                            <View style={styles.noticeFoot}>
                                <Text style={styles.noticeMeta}>{n.authorNickname} · {fmtDate(n.createdAt)}</Text>
                                {isLeader ? (
                                    <View style={styles.noticeActions}>
                                        <Press scale={0.85} onPress={() => startEdit(n)} hitSlop={8} style={styles.iconBtn}>
                                            <Ionicons name="create-outline" size={16} color={V4.ink3} />
                                        </Press>
                                        <Press scale={0.85} onPress={() => del(n)} hitSlop={8} style={styles.iconBtn}>
                                            <Ionicons name="trash-outline" size={16} color={V4.ink3} />
                                        </Press>
                                    </View>
                                ) : null}
                            </View>
                        </Card>
                    </Animated.View>
                ))
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    wrap: { gap: 10 },

    formTitle: { ...T.h, color: V4.ink, marginBottom: 14 },
    input: {
        ...T.body, color: V4.ink,
        backgroundColor: V4.surface, borderRadius: R4.md,
        borderWidth: 1.5, borderColor: 'transparent',
        paddingHorizontal: 16, paddingVertical: 13, marginBottom: 10,
    },
    // 입력 중인 칸만 흰 면 위에 빨간 테두리로 떠오른다
    inputFocus: { backgroundColor: V4.bg, borderColor: V4.red },
    textarea: { height: 110, textAlignVertical: 'top' },
    pinRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4, marginBottom: 16 },
    pinLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    pinLabel: { ...T.bodyB, fontSize: 14, color: V4.ink2 },
    formBtns: { flexDirection: 'row', gap: 10 },
    cancelBtn: { flex: 1, height: 50 },
    saveBtn: { flex: 1.6, height: 50 },

    noticeHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    pinBadge: {
        flexDirection: 'row', alignItems: 'center', gap: 3,
        backgroundColor: V4.red, borderRadius: R4.full, paddingHorizontal: 8, paddingVertical: 3,
    },
    pinBadgeText: { ...T.caption, fontSize: 11, color: V4.onRed },
    noticeTitle: { flex: 1, ...T.bodyB, color: V4.ink },
    noticeContent: { ...T.body, fontSize: 14, lineHeight: 21, color: V4.ink2, marginTop: 10 },
    noticeFoot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 14 },
    noticeMeta: { ...T.caption, color: V4.ink3 },
    noticeActions: { flexDirection: 'row', gap: 6 },
    iconBtn: {
        width: 32, height: 32, borderRadius: 16, backgroundColor: V4.surface,
        alignItems: 'center', justifyContent: 'center',
    },

    empty: { alignItems: 'center', gap: 10, paddingVertical: 30 },
    emptyText: { ...T.body, color: V4.ink3 },
});
