import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import PixelIcon from '@components/pixel/PixelIcon';

const HC = {
    red: '#FF3048',
    purple: '#7E54C9',
    text: '#151A2D',
    sub: '#6F7588',
    faint: '#9A8BB5',
    card: 'rgba(255,255,255,0.9)',
    cardBorder: 'rgba(255,255,255,0.95)',
};

const softShadow = {
    shadowColor: '#9A78AF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 3,
};

function progressOf(member: any) {
    const actions = member.courseActions ?? [];
    const total = actions.length;
    const done = actions.filter((a: any) => a.isCompleted).length;
    return { done, total, pct: total ? Math.round((done / total) * 100) : 0 };
}

export default function CrewMemberTab2(props: any) {
    const members = props.members ?? [];
    const crewId = props.crewId;
    const getFullImageUrl = props.getFullImageUrl;

    const sorted = [...members].sort((a, b) => {
        if ((a.role === 'LEADER') !== (b.role === 'LEADER')) return a.role === 'LEADER' ? -1 : 1;
        return progressOf(b).pct - progressOf(a).pct;
    });

    const openMember = (member: any) => {
        router.push({
            pathname: '/goal/[goalId]/GoalRaceScreen',
            params: {
                goalId: '0',
                readOnly: 'true',
                viewUserId: String(member.id),
                crewId: String(crewId ?? ''),
                viewUserName: member.name,
            },
        });
    };

    return (
        <View>
            <View style={styles.head}>
                <Text style={styles.headTitle}>멤버 <Text style={{ color: HC.red }}>{members.length}</Text></Text>
                <Text style={styles.headSort}>활동 기여순</Text>
            </View>

            {members.length === 0 ? (
                <View style={[styles.card, styles.empty, softShadow]}>
                    <PixelIcon name="people" size={38} />
                    <Text style={styles.emptyText}>아직 멤버가 없어요.</Text>
                </View>
            ) : (
                sorted.map((m, i) => {
                    const p = progressOf(m);
                    const avatar = getFullImageUrl?.(m.profileImageUrl);
                    const isLeader = m.role === 'LEADER';
                    return (
                        <TouchableOpacity key={m.id ?? i} style={[styles.row, softShadow]} onPress={() => openMember(m)} activeOpacity={0.85}>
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
                                    <View style={styles.barTrack}><View style={[styles.barFill, { width: `${p.pct}%` }]} /></View>
                                    <Text style={styles.barText}>{p.done}/{p.total}</Text>
                                </View>
                            </View>
                            <Ionicons name="chevron-forward" size={16} color={HC.faint} />
                        </TouchableOpacity>
                    );
                })
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, marginHorizontal: 2 },
    headTitle: { fontSize: 15, fontFamily: 'SUIT-Bold', color: HC.text },
    headSort: { fontSize: 12, color: HC.faint, fontFamily: 'SUIT-SemiBold' },

    card: { backgroundColor: HC.card, borderWidth: 1, borderColor: HC.cardBorder, borderRadius: 20, padding: 16 },
    empty: { alignItems: 'center', paddingVertical: 30 },
    emptyText: { fontSize: 13, color: HC.sub, fontFamily: 'SUIT', marginTop: 12 },

    row: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: HC.card, borderWidth: 1, borderColor: HC.cardBorder, borderRadius: 18, paddingVertical: 12, paddingHorizontal: 14, marginBottom: 10 },
    rank: { width: 26, height: 26, borderRadius: 9, backgroundColor: '#F1EAF4', alignItems: 'center', justifyContent: 'center' },
    rankTop: { backgroundColor: '#FFE3EC' },
    rankText: { fontSize: 13, fontFamily: 'SUIT-Bold', color: HC.faint },
    rankTextTop: { color: HC.red },
    avatar: { width: 42, height: 42, borderRadius: 21 },
    avatarFallback: { width: 42, height: 42, borderRadius: 21, backgroundColor: '#ECE4FF', alignItems: 'center', justifyContent: 'center' },
    avatarInitial: { fontSize: 16, fontFamily: 'SUIT-Bold', color: HC.purple },
    nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    name: { fontSize: 14, fontFamily: 'SUIT-Bold', color: HC.text },
    leaderChip: { flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: '#FFF0DA', borderRadius: 7, paddingHorizontal: 6, paddingVertical: 2 },
    leaderText: { fontSize: 10, fontFamily: 'SUIT-Bold', color: '#D98A12' },
    barRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 7 },
    barTrack: { flex: 1, height: 5, borderRadius: 3, backgroundColor: '#EFE7F5', overflow: 'hidden' },
    barFill: { height: 5, borderRadius: 3, backgroundColor: HC.red },
    barText: { fontSize: 11, fontFamily: 'SUIT-SemiBold', color: HC.faint, width: 34, textAlign: 'right' },
});
