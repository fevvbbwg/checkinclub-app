import React, { useMemo, useState } from 'react';
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import PixelIcon from '@components/pixel/PixelIcon';
import { SegmentMask } from '../progress/SegmentProgress';
import GlassView from '@components/common/GlassView';

const HC = {
    red: '#E8192C',
    purple: '#1E3F94',
    text: '#101B36',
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

function actionsOf(member: any) {
    return (member.courseActions ?? []).slice().sort(
        (a: any, b: any) => (a.sequenceOrder ?? 0) - (b.sequenceOrder ?? 0),
    );
}

function todayProgressOf(member: any) {
    const actions = actionsOf(member);
    const total = actions.length;
    const done = actions.filter((a: any) => a.isCompleted ?? a.completed).length;
    return { done, total, pct: total ? Math.round((done / total) * 100) : 0 };
}

export default function CrewMemberTab2(props: any) {
    const members = props.members ?? [];
    const leaderboard = props.leaderboard ?? [];
    const getFullImageUrl = props.getFullImageUrl;

    const [selected, setSelected] = useState<any | null>(null);

    const rankInfoOf = useMemo(
        () => (m: any) => {
            const e = leaderboard.find((x: any) => x.userId === m.id || x.nickname === m.name);
            return e ? { rate: Math.round(e.completionRate ?? e.progress ?? 0), rank: e.rank } : null;
        },
        [leaderboard],
    );

    const sorted = [...members].sort((a, b) => {
        const ra = rankInfoOf(a)?.rate ?? -1;
        const rb = rankInfoOf(b)?.rate ?? -1;
        if ((a.role === 'LEADER') !== (b.role === 'LEADER')) return a.role === 'LEADER' ? -1 : 1;
        if (rb !== ra) return rb - ra;
        return todayProgressOf(b).pct - todayProgressOf(a).pct;
    });

    return (
        <View>
            <View style={styles.head}>
                <Text style={styles.headTitle}>멤버 <Text style={{ color: HC.red }}>{members.length}</Text></Text>
                <Text style={styles.headSort}>수행률순</Text>
            </View>

            {members.length === 0 ? (
                <GlassView style={[styles.card, styles.empty, softShadow]}>
                    <PixelIcon name="people" size={38} />
                    <Text style={styles.emptyText}>아직 멤버가 없어요.</Text>
                </GlassView>
            ) : (
                sorted.map((m, i) => {
                    const info = rankInfoOf(m);
                    const t = todayProgressOf(m);
                    const pct = info?.rate ?? t.pct;
                    const avatar = getFullImageUrl?.(m.profileImageUrl);
                    const isLeader = m.role === 'LEADER';
                    return (
                        <TouchableOpacity key={m.id ?? i} style={[styles.row, softShadow]} onPress={() => setSelected(m)} activeOpacity={0.85}>
                            <View style={[styles.rank, i < 3 && styles.rankTop]}>
                                <Text style={[styles.rankText, i < 3 && styles.rankTextTop]}>{i + 1}</Text>
                            </View>
                            {avatar ? (
                                <Image source={{ uri: avatar }} style={styles.avatar} />
                            ) : (
                                <View style={styles.avatarFallback}><Text style={styles.avatarInitial}>{m.name?.slice(0, 1) ?? '?'}</Text></View>
                            )}
                            <View style={{ flex: 1 }}>
                                <View style={styles.nameRow}>
                                    <Text style={styles.name} numberOfLines={1}>{m.name}</Text>
                                    {isLeader ? (
                                        <View style={styles.leaderChip}>
                                            <PixelIcon name="trophy" size={10} />
                                            <Text style={styles.leaderText}>크루장</Text>
                                        </View>
                                    ) : null}
                                </View>
                                <View style={styles.barRow}>
                                    <View style={styles.barTrack}><View style={[styles.barFill, { width: `${pct}%` }]} /><SegmentMask /></View>
                                    <Text style={styles.barText}>{pct}%</Text>
                                </View>
                            </View>
                            <Ionicons name="chevron-forward" size={16} color={HC.faint} />
                        </TouchableOpacity>
                    );
                })
            )}

            <MemberDetailModal
                member={selected}
                info={selected ? rankInfoOf(selected) : null}
                avatar={selected ? getFullImageUrl?.(selected.profileImageUrl) : null}
                onClose={() => setSelected(null)}
            />
        </View>
    );
}

function MemberDetailModal({ member, info, avatar, onClose }: any) {
    if (!member) return null;
    const actions = actionsOf(member);
    const isLeader = member.role === 'LEADER';
    const t = todayProgressOf(member);
    const rate = info?.rate ?? t.pct;

    return (
        <Modal visible transparent animationType="fade" onRequestClose={onClose}>
            <Pressable style={styles.backdrop} onPress={onClose}>
                <Pressable style={[styles.sheet, softShadow]} onPress={(e) => e.stopPropagation()}>
                    <View style={styles.sheetHandle} />

                    <View style={styles.profileRow}>
                        {avatar ? (
                            <Image source={{ uri: avatar }} style={styles.bigAvatar} />
                        ) : (
                            <View style={styles.bigAvatarFallback}><Text style={styles.bigAvatarInitial}>{member.name?.slice(0, 1) ?? '?'}</Text></View>
                        )}
                        <View style={{ flex: 1 }}>
                            <View style={styles.nameRow}>
                                <Text style={styles.bigName} numberOfLines={1}>{member.name}</Text>
                                {isLeader ? (
                                    <View style={styles.leaderChip}>
                                        <PixelIcon name="trophy" size={10} />
                                        <Text style={styles.leaderText}>크루장</Text>
                                    </View>
                                ) : null}
                            </View>
                            <Text style={styles.roleText}>{isLeader ? '크루를 이끄는 레이서' : '함께 달리는 레이서'}</Text>
                        </View>
                    </View>

                    <View style={styles.statRow}>
                        <GlassView style={styles.statBox}>
                            <Text style={styles.statValue}>{info?.rank ? `#${info.rank}` : '-'}</Text>
                            <Text style={styles.statLabel}>크루 순위</Text>
                        </GlassView>
                        <GlassView style={styles.statBox}>
                            <Text style={[styles.statValue, { color: HC.red }]}>{rate}%</Text>
                            <Text style={styles.statLabel}>수행률</Text>
                        </GlassView>
                        <GlassView style={styles.statBox}>
                            <Text style={styles.statValue}>{t.done}/{t.total}</Text>
                            <Text style={styles.statLabel}>오늘 체크인</Text>
                        </GlassView>
                    </View>

                    <Text style={styles.sectionTitle}>코스 행동 {actions.length}</Text>
                    <ScrollView style={{ maxHeight: 260 }} showsVerticalScrollIndicator={false}>
                        {actions.length === 0 ? (
                            <Text style={styles.emptyText}>등록된 행동이 없어요.</Text>
                        ) : (
                            actions.map((a: any, idx: number) => {
                                const done = a.isCompleted ?? a.completed;
                                const measurement = a.kind === 'MEASUREMENT';
                                return (
                                    <View key={idx} style={styles.actionRow}>
                                        <View style={[styles.kindChip, measurement ? styles.kindMeasure : styles.kindEffort]}>
                                            <Text style={[styles.kindText, measurement ? styles.kindTextMeasure : styles.kindTextEffort]}>
                                                {measurement ? '측정형' : '노력형'}
                                            </Text>
                                        </View>
                                        <Text style={styles.actionTitle} numberOfLines={2}>{a.title}</Text>
                                        <View style={[styles.todayChip, done ? styles.todayDone : styles.todayWait]}>
                                            <Text style={[styles.todayChipText, done ? styles.todayDoneText : styles.todayWaitText]}>
                                                {done ? '오늘완료' : '대기'}
                                            </Text>
                                        </View>
                                    </View>
                                );
                            })
                        )}
                    </ScrollView>

                    <TouchableOpacity style={styles.closeBtn} onPress={onClose} activeOpacity={0.85}>
                        <Text style={styles.closeBtnText}>닫기</Text>
                    </TouchableOpacity>
                </Pressable>
            </Pressable>
        </Modal>
    );
}

const styles = StyleSheet.create({
    head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, marginHorizontal: 2 },
    headTitle: { fontSize: 12, fontFamily: 'Mona', color: HC.text },
    headSort: { fontSize: 12, color: HC.faint, fontFamily: 'Mona' },

    card: { backgroundColor: HC.card, borderWidth: 1.5, borderColor: HC.cardBorder, borderRadius: 22, padding: 16 },
    empty: { alignItems: 'center', paddingVertical: 30 },
    emptyText: { fontSize: 12, color: HC.sub, fontFamily: 'Mona', marginTop: 12, textAlign: 'center' },

    row: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: HC.card, borderWidth: 1.5, borderColor: HC.cardBorder, borderRadius: 20, paddingVertical: 12, paddingHorizontal: 14, marginBottom: 10 },
    rank: { width: 26, height: 26, borderRadius: 8, backgroundColor: '#EFF3FB', alignItems: 'center', justifyContent: 'center' },
    rankTop: { backgroundColor: '#FFECEF' },
    rankText: { fontSize: 12, fontFamily: 'Mona', color: HC.faint },
    rankTextTop: { color: HC.red },
    avatar: { width: 42, height: 42, borderRadius: 22 },
    avatarFallback: { width: 42, height: 42, borderRadius: 22, backgroundColor: '#E8EEFB', alignItems: 'center', justifyContent: 'center' },
    avatarInitial: { fontSize: 12, fontFamily: 'Mona', color: HC.purple },
    nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    name: { fontSize: 12, fontFamily: 'Mona', color: HC.text },
    leaderChip: { flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: '#E8EEFB', borderRadius: 8, paddingHorizontal: 6, paddingVertical: 2 },
    leaderText: { fontSize: 12, fontFamily: 'Mona', color: '#E08A1E' },
    barRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 7 },
    barTrack: { flex: 1, height: 5, borderRadius: 6, backgroundColor: '#EFF3FB', overflow: 'hidden' },
    barFill: { height: 5, borderRadius: 6, backgroundColor: HC.red },
    barText: { fontSize: 12, fontFamily: 'Mona', color: HC.faint, width: 38, textAlign: 'right' },

    backdrop: { flex: 1, backgroundColor: 'rgba(20,16,30,0.45)', justifyContent: 'flex-end' },
    sheet: { backgroundColor: 'rgba(255, 255, 255, 0.24)', borderTopLeftRadius: 26, borderTopRightRadius: 26, paddingHorizontal: 20, paddingTop: 10, paddingBottom: 26 },
    sheetHandle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 6, backgroundColor: '#D6E0F6', marginBottom: 16 },

    profileRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 16 },
    bigAvatar: { width: 60, height: 60, borderRadius: 26 },
    bigAvatarFallback: { width: 60, height: 60, borderRadius: 26, backgroundColor: '#E8EEFB', alignItems: 'center', justifyContent: 'center' },
    bigAvatarInitial: { fontSize: 24, fontFamily: 'Mona', color: HC.purple },
    bigName: { fontSize: 12, fontFamily: 'Mona', color: HC.text },
    roleText: { fontSize: 12, fontFamily: 'Mona', color: HC.faint, marginTop: 4 },

    statRow: { flexDirection: 'row', gap: 8, marginBottom: 18 },
    statBox: { flex: 1, backgroundColor: 'rgba(255, 255, 255, 0.24)', borderRadius: 18, paddingVertical: 14, alignItems: 'center' },
    statValue: { fontSize: 12, fontFamily: 'Mona', color: HC.text },
    statLabel: { fontSize: 12, fontFamily: 'Mona', color: HC.faint, marginTop: 4 },

    sectionTitle: { fontSize: 12, fontFamily: 'Mona', color: HC.text, marginBottom: 10 },
    actionRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 11, borderTopWidth: 1.5, borderTopColor: '#EFF3FB' },
    kindChip: { borderRadius: 8, paddingHorizontal: 7, paddingVertical: 3 },
    kindMeasure: { backgroundColor: '#E8EEFB' },
    kindEffort: { backgroundColor: '#E8EEFB' },
    kindText: { fontSize: 12, fontFamily: 'Mona' },
    kindTextMeasure: { color: '#1E3F94' },
    kindTextEffort: { color: '#D9772F' },
    actionTitle: { flex: 1, fontSize: 12, fontFamily: 'Mona', color: HC.text, lineHeight: 18 },
    todayChip: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
    todayDone: { backgroundColor: '#E8EEFB' },
    todayWait: { backgroundColor: '#EFF3FB' },
    todayChipText: { fontSize: 12, fontFamily: 'Mona' },
    todayDoneText: { color: '#1E3F94' },
    todayWaitText: { color: HC.faint },

    closeBtn: { marginTop: 18, backgroundColor: HC.text, borderRadius: 18, paddingVertical: 14, alignItems: 'center' },
    closeBtnText: { fontSize: 12, fontFamily: 'Mona', color: '#fff' },
});
