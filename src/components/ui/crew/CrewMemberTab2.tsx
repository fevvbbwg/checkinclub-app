import React, { useMemo, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';

import Card from '@components/v4/Card';
import Press from '@components/v4/Press';
import Button from '@components/v4/Button';
import Progress from '@components/v4/Progress';
import MorphText from '@components/v4/MorphText';
import Sheet from '@components/v4/Sheet';
import { R4, T, V4 } from '@/constants/v4';

const rise = (i: number) => FadeInDown.delay(60 + i * 50).springify().damping(18).stiffness(170);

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

function Avatar({ uri, name, size }: { uri?: string | null; name?: string; size: number }) {
    if (uri) return <Image source={{ uri }} style={{ width: size, height: size, borderRadius: size / 2 }} />;
    return (
        <View style={[styles.avatarFallback, { width: size, height: size, borderRadius: size / 2 }]}>
            <Text style={[styles.avatarInitial, size > 50 && styles.avatarInitialLg]}>{name?.slice(0, 1) ?? '?'}</Text>
        </View>
    );
}

function LeaderChip() {
    return (
        <View style={styles.leaderChip}>
            <Ionicons name="star" size={10} color={V4.red} />
            <Text style={styles.leaderText}>크루장</Text>
        </View>
    );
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
                <View style={styles.headLeft}>
                    <Text style={styles.headTitle}>멤버</Text>
                    <Text style={styles.headCount}>{members.length}</Text>
                </View>
                <Text style={styles.headSort}>수행률순</Text>
            </View>

            {members.length === 0 ? (
                <Card style={styles.empty}>
                    <Ionicons name="people-outline" size={30} color={V4.ink4} />
                    <Text style={styles.emptyText}>아직 멤버가 없어요.</Text>
                </Card>
            ) : (
                <Card padding={0}>
                    {sorted.map((m, i) => {
                        const info = rankInfoOf(m);
                        const t = todayProgressOf(m);
                        const pct = info?.rate ?? t.pct;
                        const avatar = getFullImageUrl?.(m.profileImageUrl);
                        const isLeader = m.role === 'LEADER';
                        return (
                            <Animated.View key={m.id ?? i} entering={rise(i)}>
                                <Press
                                    scale={0.98}
                                    onPress={() => setSelected(m)}
                                    style={[styles.row, i > 0 && styles.divider]}
                                >
                                    {/* 1등만 빨강 — 순위가 색으로 먼저 읽힌다 */}
                                    <Text style={[styles.rank, i === 0 && styles.rankTop]}>{i + 1}</Text>
                                    <Avatar uri={avatar} name={m.name} size={40} />
                                    <View style={styles.flex}>
                                        <View style={styles.nameRow}>
                                            <Text style={styles.name} numberOfLines={1}>{m.name}</Text>
                                            {isLeader ? <LeaderChip /> : null}
                                        </View>
                                        <View style={styles.barRow}>
                                            <Progress percent={pct} height={6} delay={120 + i * 60} style={styles.flex} />
                                            <Text style={styles.barText}>{pct}%</Text>
                                        </View>
                                    </View>
                                    <Ionicons name="chevron-forward" size={16} color={V4.ink4} />
                                </Press>
                            </Animated.View>
                        );
                    })}
                </Card>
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
        <Sheet visible onClose={onClose} height={0.74}>
            {(close) => (
                <View style={styles.flex}>
                    <View style={styles.profileRow}>
                        <Avatar uri={avatar} name={member.name} size={60} />
                        <View style={styles.flex}>
                            <View style={styles.nameRow}>
                                <Text style={styles.bigName} numberOfLines={1}>{member.name}</Text>
                                {isLeader ? <LeaderChip /> : null}
                            </View>
                            <Text style={styles.roleText}>{isLeader ? '크루를 이끄는 레이서' : '함께 달리는 레이서'}</Text>
                        </View>
                    </View>

                    <View style={styles.statRow}>
                        <View style={styles.statBox}>
                            <MorphText value={info?.rank ? `#${info.rank}` : '-'} style={styles.statValue} />
                            <Text style={styles.statLabel}>크루 순위</Text>
                        </View>
                        <View style={styles.statBox}>
                            <MorphText value={`${rate}%`} style={[styles.statValue, { color: V4.red }]} />
                            <Text style={styles.statLabel}>수행률</Text>
                        </View>
                        <View style={styles.statBox}>
                            <MorphText value={`${t.done}/${t.total}`} style={styles.statValue} />
                            <Text style={styles.statLabel}>오늘 체크인</Text>
                        </View>
                    </View>

                    <Text style={styles.sectionTitle}>코스 행동 <Text style={styles.sectionCount}>{actions.length}</Text></Text>
                    <ScrollView style={styles.flex} showsVerticalScrollIndicator={false}>
                        {actions.length === 0 ? (
                            <Text style={styles.emptyText}>등록된 행동이 없어요.</Text>
                        ) : (
                            actions.map((a: any, idx: number) => {
                                const done = a.isCompleted ?? a.completed;
                                const measurement = a.kind === 'MEASUREMENT';
                                return (
                                    <Animated.View key={idx} entering={rise(idx)} style={[styles.actionRow, idx > 0 && styles.divider]}>
                                        <View style={styles.kindChip}>
                                            <Text style={styles.kindText}>{measurement ? '측정형' : '노력형'}</Text>
                                        </View>
                                        <Text style={styles.actionTitle} numberOfLines={2}>{a.title}</Text>
                                        {done ? (
                                            <View style={styles.doneChip}>
                                                <Ionicons name="checkmark" size={12} color={V4.onRed} />
                                                <Text style={styles.doneText}>오늘완료</Text>
                                            </View>
                                        ) : (
                                            <Text style={styles.waitText}>대기</Text>
                                        )}
                                    </Animated.View>
                                );
                            })
                        )}
                    </ScrollView>

                    <Button label="닫기" variant="secondary" onPress={close} style={styles.closeBtn} />
                </View>
            )}
        </Sheet>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1 },

    head: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 12 },
    headLeft: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
    headTitle: { ...T.h, color: V4.ink },
    headCount: { ...T.bodyB, color: V4.ink3 },
    headSort: { ...T.caption, color: V4.ink3 },

    empty: { alignItems: 'center', gap: 10, paddingVertical: 32 },
    emptyText: { ...T.body, color: V4.ink3, textAlign: 'center', paddingVertical: 10 },

    row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, paddingHorizontal: 16 },
    divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: V4.line },
    rank: { width: 20, textAlign: 'center', ...T.bodyB, color: V4.ink3 },
    rankTop: { color: V4.red },
    avatarFallback: { backgroundColor: V4.surface, alignItems: 'center', justifyContent: 'center' },
    avatarInitial: { ...T.bodyB, color: V4.ink2 },
    avatarInitialLg: { ...T.title },
    nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    name: { ...T.bodyB, color: V4.ink, flexShrink: 1 },
    leaderChip: {
        flexDirection: 'row', alignItems: 'center', gap: 3,
        backgroundColor: V4.redSoft, borderRadius: R4.full, paddingHorizontal: 7, paddingVertical: 2,
    },
    leaderText: { ...T.caption, fontSize: 11, color: V4.red },
    barRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 },
    barText: { ...T.caption, color: V4.ink2, width: 38, textAlign: 'right' },

    profileRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 18 },
    bigName: { ...T.title, fontSize: 22, lineHeight: 28, color: V4.ink, flexShrink: 1 },
    roleText: { ...T.small, color: V4.ink3, marginTop: 4 },

    statRow: { flexDirection: 'row', gap: 8, marginBottom: 20 },
    statBox: { flex: 1, backgroundColor: V4.surface, borderRadius: R4.md, paddingVertical: 14, alignItems: 'center', gap: 2 },
    statValue: { ...T.num, fontSize: 22, lineHeight: 26, color: V4.ink },
    statLabel: { ...T.caption, color: V4.ink3 },

    sectionTitle: { ...T.bodyB, color: V4.ink, marginBottom: 6 },
    sectionCount: { color: V4.ink3 },
    actionRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12 },
    kindChip: { borderRadius: R4.full, paddingHorizontal: 8, paddingVertical: 3, backgroundColor: V4.surface },
    kindText: { ...T.caption, fontSize: 11, color: V4.ink2 },
    actionTitle: { flex: 1, ...T.small, color: V4.ink },
    doneChip: {
        flexDirection: 'row', alignItems: 'center', gap: 3,
        borderRadius: R4.full, paddingHorizontal: 9, paddingVertical: 4, backgroundColor: V4.red,
    },
    doneText: { ...T.caption, fontSize: 11, color: V4.onRed },
    waitText: { ...T.caption, color: V4.ink4 },

    closeBtn: { marginTop: 14 },
});
