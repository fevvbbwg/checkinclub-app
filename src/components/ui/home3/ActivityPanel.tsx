import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import Card from '@components/v3/Card';
import CarSpinner from '@components/common/CarSpinner';
import PixelIcon from '@components/pixel/PixelIcon';
import checkInService from '@services/checkinService';
import crewService from '@services/CrewService';
import notificationService from '@services/notificationService';
import type { CheckInFeedItem } from '@/types/goal';
import { R, Type, V3, V3Shadow } from '@/constants/v3';

const ACTIVITY_EVENT_TYPES = ['GOAL_CREATED', 'CREW_CREATED', 'COURSE_DESIGNED'];
const DONE_ST = ['COMPLETED', 'SUCCESS', 'VERIFIED'];

function fmtDate(s?: string) {
    if (!s) return '';
    const d = new Date(s);
    if (isNaN(d.getTime())) return s;
    return `${d.getMonth() + 1}월 ${d.getDate()}일`;
}

function eventIcon(type: string) {
    if (type === 'CREW_CREATED') return 'people';
    if (type === 'COURSE_DESIGNED') return 'bolt';
    return 'flag';
}

/** 활동 탭 — 내 활동 내역 + 크루 최근 활동. */
export default function ActivityPanel() {
    const [feed, setFeed] = useState<CheckInFeedItem[]>([]);
    const [events, setEvents] = useState<any[]>([]);
    const [crewActs, setCrewActs] = useState<any[]>([]);
    const [busy, setBusy] = useState(true);

    useEffect(() => {
        let alive = true;
        (async () => {
            setBusy(true);
            try {
                const f = await checkInService.getCheckInFeed('ALL');
                if (alive) setFeed(Array.isArray(f) ? f : []);
            } catch { if (alive) setFeed([]); }

            try {
                const ns = await notificationService.getNotifications();
                const evs = (Array.isArray(ns) ? ns : []).filter((n: any) => ACTIVITY_EVENT_TYPES.includes(n.type));
                if (alive) setEvents(evs);
            } catch { if (alive) setEvents([]); }

            try {
                const crews = await crewService.getMyCrews();
                if (crews && crews.length > 0) {
                    const feeds = await Promise.all(
                        crews.slice(0, 5).map((c: any) => crewService.getCrewFeed(c.crewId).catch(() => [])),
                    );
                    const merged = feeds.flat().filter(Boolean);
                    merged.sort((a: any, b: any) =>
                        String(b?.checkinTime ?? b?.checkinDate ?? '').localeCompare(
                            String(a?.checkinTime ?? a?.checkinDate ?? ''),
                        ),
                    );
                    if (alive) setCrewActs(merged.slice(0, 8));
                } else if (alive) {
                    setCrewActs([]);
                }
            } catch { if (alive) setCrewActs([]); }

            if (alive) setBusy(false);
        })();
        return () => { alive = false; };
    }, []);

    const recent = useMemo(() => {
        const checkins = feed.map((it) => ({
            key: `c${it.checkInId}`,
            done: DONE_ST.includes(it.status),
            tone: 'red' as const,
            title: it.actionTitle,
            meta: `${it.goalTitle ? `${it.goalTitle} · ` : ''}${fmtDate(it.checkinDate)}`,
            dist: it.distanceEarned > 0 ? it.distanceEarned : 0,
            time: String(it.checkinDate ?? ''),
            icon: DONE_ST.includes(it.status) ? 'check' : 'bolt',
        }));
        const evs = events.map((n: any) => ({
            key: `n${n.id}`,
            done: true,
            tone: 'navy' as const,
            title: n.title,
            meta: n.body ?? '',
            dist: 0,
            time: String(n.createdAt ?? ''),
            icon: eventIcon(n.type),
        }));
        return [...checkins, ...evs].sort((a, b) => b.time.localeCompare(a.time)).slice(0, 8);
    }, [feed, events]);

    if (busy) {
        return (
            <Card style={styles.busy}>
                <CarSpinner size="small" label="활동을 불러오는 중..." labelColor={V3.ink3} />
            </Card>
        );
    }

    return (
        <>
            <Card padding={0}>
                <View style={styles.head}>
                    <Text style={styles.title}>최근 활동 내역</Text>
                </View>

                {recent.length === 0 ? (
                    <Text style={styles.empty}>아직 활동 내역이 없어요. 첫 체크인을 시작해보세요!</Text>
                ) : (
                    recent.map((it, i) => (
                        <View key={it.key} style={[styles.row, i > 0 && styles.divider]}>
                            <View style={[styles.dot, it.tone === 'navy' && styles.dotNavy, !it.done && styles.dotOff]}>
                                <PixelIcon name={it.icon} size={13} tint={V3.onNavy} />
                            </View>
                            <View style={styles.flex}>
                                <Text style={styles.rowTitle} numberOfLines={1}>{it.title}</Text>
                                {!!it.meta && <Text style={styles.rowMeta} numberOfLines={1}>{it.meta}</Text>}
                            </View>
                            {it.dist > 0 && <Text style={styles.dist}>+{it.dist}m</Text>}
                        </View>
                    ))
                )}
            </Card>

            <Card padding={0}>
                <View style={styles.head}>
                    <Text style={styles.title}>크루 최근 활동</Text>
                    <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={() => router.push('/crew/FindCrewScreen' as any)}
                        style={styles.moreRow}
                    >
                        <Text style={styles.more}>크루 보기</Text>
                        <Ionicons name="chevron-forward" size={14} color={V3.ink4} />
                    </TouchableOpacity>
                </View>

                {crewActs.length === 0 ? (
                    <Text style={styles.empty}>크루 활동 소식이 아직 없어요.</Text>
                ) : (
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.hScroll}
                    >
                        {crewActs.map((c, i) => {
                            const done = DONE_ST.includes(c.status);
                            return (
                                <View key={i} style={[styles.crewCard, V3Shadow.card]}>
                                    <View style={styles.crewHead}>
                                        <View style={styles.avatar}>
                                            <PixelIcon name="profile" size={15} tint={V3.navy700} />
                                        </View>
                                        <Text style={styles.crewName} numberOfLines={1}>
                                            {c.nickname || c.username || '멤버'}
                                        </Text>
                                        <View style={[styles.dot, styles.dotSm, !done && styles.dotOff]}>
                                            <PixelIcon name={done ? 'check' : 'bolt'} size={10} tint={V3.onNavy} />
                                        </View>
                                    </View>
                                    <Text style={styles.crewAction} numberOfLines={2}>
                                        {c.actionTitle || c.goalTitle || '체크인'}
                                    </Text>
                                    <Text style={styles.crewMeta} numberOfLines={1}>{fmtDate(c.checkinDate)}</Text>
                                </View>
                            );
                        })}
                    </ScrollView>
                )}
            </Card>
        </>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1 },
    busy: { alignItems: 'center', paddingVertical: 30 },

    head: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        paddingHorizontal: 16, paddingTop: 16, paddingBottom: 10,
    },
    title: { ...Type.h, color: V3.navy800 },
    moreRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
    more: { ...Type.small, color: V3.ink3 },
    empty: { ...Type.body, color: V3.ink3, paddingHorizontal: 16, paddingBottom: 18 },

    row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 13 },
    divider: { borderTopWidth: 1, borderTopColor: V3.line },
    dot: {
        width: 26, height: 26, borderRadius: 13, backgroundColor: V3.red,
        alignItems: 'center', justifyContent: 'center',
    },
    dotSm: { width: 20, height: 20, borderRadius: 10 },
    dotNavy: { backgroundColor: V3.navy700 },
    dotOff: { backgroundColor: V3.ink4 },
    rowTitle: { ...Type.bodyB, color: V3.ink },
    rowMeta: { ...Type.small, color: V3.ink3, marginTop: 2 },
    dist: { ...Type.pixel, color: V3.navy700 },

    hScroll: { paddingHorizontal: 16, paddingBottom: 16, gap: 10 },
    crewCard: {
        width: 168, backgroundColor: V3.cardAlt, borderWidth: 1, borderColor: V3.line,
        borderRadius: R.md, padding: 12, gap: 8,
    },
    crewHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    avatar: {
        width: 26, height: 26, borderRadius: 13, backgroundColor: '#E8EEFB',
        borderWidth: 1, borderColor: '#D6E0F6', alignItems: 'center', justifyContent: 'center',
    },
    crewName: { flex: 1, ...Type.bodyB, color: V3.navy800 },
    crewAction: { ...Type.body, color: V3.ink2 },
    crewMeta: { ...Type.small, color: V3.ink4 },
});
