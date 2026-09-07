import React, { useMemo, useState } from 'react';
import {
    Image, Modal, ScrollView, StyleSheet, Text,
    TouchableOpacity, View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Radius, Spacing } from '@/constants/theme';

const WEEK_DAYS = ['일', '월', '화', '수', '목', '금', '토'];
const MEMBER_COLORS = [
    '#FF3048', '#5B8DEF', '#27C36A', '#F39B28',
    '#3D6FD1', '#5B8DEF', '#FF3048', '#27C36A',
];

export interface FeedItem {
    checkInId: number;
    nickname: string;
    profileImageUrl: string | null;
    goalTitle: string;
    actionTitle: string;
    proofImageUrl: string | null;
    aiFeedback: string | null;
    note: string | null;
    checkinDate: string;
    likeCount: number;
    isLikedByMe: boolean;
}

export interface MemberInfo {
    id: number;
    name: string;
    profileImageUrl?: string | null;
}

interface Props {
    visible: boolean;
    feeds: FeedItem[];
    members: MemberInfo[];
    getFullImageUrl: (url?: string) => string | null;
    onClose: () => void;
}

type CalendarCell = { day: number; checkIns: FeedItem[] } | null;

function buildCalendar(
    year: number,
    month: number,
    feeds: FeedItem[],
    memberFilter: string | null,
): CalendarCell[][] {
    const firstDay = new Date(year, month - 1, 1).getDay();
    const daysInMonth = new Date(year, month, 0).getDate();
    const pad = (n: number) => String(n).padStart(2, '0');

    const cells: CalendarCell[] = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
        const dateStr = `${year}-${pad(month)}-${pad(d)}`;
        const dayFeeds = feeds.filter((f) => {
            if (!f.checkinDate) return false;
            if (f.checkinDate.slice(0, 10) !== dateStr) return false;
            if (memberFilter !== null && f.nickname !== memberFilter) return false;
            return true;
        });
        cells.push({ day: d, checkIns: dayFeeds });
    }
    while (cells.length % 7 !== 0) cells.push(null);

    const weeks: CalendarCell[][] = [];
    for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
    return weeks;
}

function CheckInCard({
    feed, color, getFullImageUrl, C,
}: {
    feed: FeedItem;
    color: string;
    getFullImageUrl: (url?: string) => string | null;
    C: any;
}) {
    return (
        <View style={[cardStyles.card, { backgroundColor: C.bg300, borderColor: C.border100, borderLeftColor: color }]}>
            <View style={cardStyles.header}>
                <View style={[cardStyles.avatar, { backgroundColor: color + '25' }]}>
                    {feed.profileImageUrl ? (
                        <Image
                            source={{ uri: getFullImageUrl(feed.profileImageUrl) || undefined }}
                            style={{ width: '100%', height: '100%' }}
                        />
                    ) : (
                        <Text style={[cardStyles.avatarText, { color }]}>
                            {feed.nickname?.slice(0, 1) ?? '?'}
                        </Text>
                    )}
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={[cardStyles.nickname, { color: C.text100 }]}>{feed.nickname}</Text>
                    <Text style={[cardStyles.actionTitle, { color }]} numberOfLines={1}>
                        {feed.actionTitle}
                    </Text>
                </View>
                <View style={[cardStyles.badge, { backgroundColor: C.successBg, borderColor: C.successBorder }]}>
                    <Ionicons name="checkmark-circle" size={10} color={C.success} />
                    <Text style={[cardStyles.badgeText, { color: C.success }]}>완주</Text>
                </View>
            </View>

            {!!feed.note && (
                <Text style={[cardStyles.note, { color: C.text300 }]} numberOfLines={2}>
                    {feed.note}
                </Text>
            )}

            {!!feed.proofImageUrl && (
                <Image
                    source={{ uri: getFullImageUrl(feed.proofImageUrl) || undefined }}
                    style={cardStyles.proofImg}
                    resizeMode="cover"
                />
            )}

            {!!feed.aiFeedback && (
                <View style={[cardStyles.aiFeedback, { borderLeftColor: color }]}>
                    <Ionicons name="ribbon" size={11} color={color} />
                    <Text style={[cardStyles.aiFeedbackText, { color: C.text400 }]} numberOfLines={2}>
                        "{feed.aiFeedback}"
                    </Text>
                </View>
            )}
        </View>
    );
}

export default function CrewCalendarModal({ visible, feeds, members, getFullImageUrl, onClose }: Props) {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    const today = new Date();
    const [year, setYear] = useState(today.getFullYear());
    const [month, setMonth] = useState(today.getMonth() + 1);
    const [selectedDay, setSelectedDay] = useState<number | null>(null);
    const [memberFilter, setMemberFilter] = useState<string | null>(null);

    const memberColorMap = useMemo(() => {
        const map: Record<string, string> = {};
        members.forEach((m, idx) => { map[m.name] = MEMBER_COLORS[idx % MEMBER_COLORS.length]; });
        return map;
    }, [members]);

    const weeks = useMemo(
        () => buildCalendar(year, month, feeds, memberFilter),
        [year, month, feeds, memberFilter],
    );

    const pad = (n: number) => String(n).padStart(2, '0');
    const selectedDayFeeds = useMemo(() => {
        if (selectedDay === null) return [];
        const dateStr = `${year}-${pad(month)}-${pad(selectedDay)}`;
        return feeds.filter((f) => {
            if (!f.checkinDate) return false;
            if (f.checkinDate.slice(0, 10) !== dateStr) return false;
            if (memberFilter !== null && f.nickname !== memberFilter) return false;
            return true;
        });
    }, [selectedDay, year, month, feeds, memberFilter]);

    const prevMonth = () => {
        setSelectedDay(null);
        if (month === 1) { setYear(y => y - 1); setMonth(12); }
        else setMonth(m => m - 1);
    };

    const nextMonth = () => {
        setSelectedDay(null);
        if (month === 12) { setYear(y => y + 1); setMonth(1); }
        else setMonth(m => m + 1);
    };

    const isToday = (d: number) =>
        d === today.getDate() && month === today.getMonth() + 1 && year === today.getFullYear();

    return (
        <Modal visible={visible} animationType="slide" transparent={false} onRequestClose={onClose}>
            <View style={[styles.container, { backgroundColor: C.bg100 }]}>
                <View style={[styles.header, { borderBottomColor: C.border100 }]}>
                    <TouchableOpacity onPress={onClose} style={styles.headerBtn}>
                        <Ionicons name="close" size={24} color={C.text200} />
                    </TouchableOpacity>
                    <Text style={[S.h5, { flex: 1, textAlign: 'center' }]}>체크인 캘린더</Text>
                    <View style={{ width: 44 }} />
                </View>

                <ScrollView showsVerticalScrollIndicator={false}>
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.memberFilter}
                    >
                        <TouchableOpacity
                            style={[
                                styles.chip,
                                { backgroundColor: memberFilter === null ? C.primary : C.bg300, borderColor: memberFilter === null ? C.primary : C.border100 },
                            ]}
                            onPress={() => { setMemberFilter(null); setSelectedDay(null); }}
                        >
                            <Text style={[styles.chipText, { color: memberFilter === null ? '#fff' : C.text300 }]}>전체</Text>
                        </TouchableOpacity>
                        {members.map((m) => {
                            const isSelected = memberFilter === m.name;
                            const color = memberColorMap[m.name];
                            return (
                                <TouchableOpacity
                                    key={m.id}
                                    style={[
                                        styles.chip,
                                        { backgroundColor: isSelected ? color + '20' : C.bg300, borderColor: isSelected ? color : C.border100 },
                                    ]}
                                    onPress={() => { setMemberFilter(isSelected ? null : m.name); setSelectedDay(null); }}
                                >
                                    <View style={[styles.memberDot, { backgroundColor: color }]} />
                                    <Text style={[styles.chipText, { color: isSelected ? color : C.text300 }]}>{m.name}</Text>
                                </TouchableOpacity>
                            );
                        })}
                    </ScrollView>

                    <View style={styles.monthNav}>
                        <TouchableOpacity onPress={prevMonth} style={styles.navBtn}>
                            <Ionicons name="chevron-back" size={22} color={C.text200} />
                        </TouchableOpacity>
                        <Text style={[styles.monthTitle, { color: C.text100 }]}>
                            {year}년 {month}월
                        </Text>
                        <TouchableOpacity onPress={nextMonth} style={styles.navBtn}>
                            <Ionicons name="chevron-forward" size={22} color={C.text200} />
                        </TouchableOpacity>
                    </View>

                    <View style={[styles.calGrid, { backgroundColor: C.bg300, borderColor: C.border100 }]}>
                        <View style={styles.weekRow}>
                            {WEEK_DAYS.map((d, i) => (
                                <View key={d} style={styles.dayHeader}>
                                    <Text style={[
                                        styles.dayHeaderText,
                                        { color: i === 0 ? '#FF3048' : i === 6 ? '#5B8DEF' : C.text400 },
                                    ]}>
                                        {d}
                                    </Text>
                                </View>
                            ))}
                        </View>

                        {weeks.map((week, wi) => (
                            <View key={wi} style={styles.weekRow}>
                                {week.map((cell, di) => {
                                    if (!cell) return <View key={di} style={styles.dayCell} />;
                                    const { day, checkIns } = cell;
                                    const isSelected = selectedDay === day;
                                    const todayMark = isToday(day);
                                    const uniqueNicks = [...new Set(checkIns.map(f => f.nickname))].slice(0, 5);

                                    return (
                                        <TouchableOpacity
                                            key={di}
                                            style={[
                                                styles.dayCell,
                                                isSelected && { backgroundColor: C.primary + '18', borderRadius: Radius.md },
                                                todayMark && !isSelected && { backgroundColor: C.primaryGlow, borderRadius: Radius.md },
                                            ]}
                                            onPress={() => setSelectedDay(isSelected ? null : day)}
                                            activeOpacity={0.7}
                                        >
                                            <Text style={[
                                                styles.dayNum,
                                                {
                                                    color: di === 0 ? '#FF3048' : di === 6 ? '#5B8DEF' : C.text200,
                                                },
                                                (todayMark || isSelected) && { color: C.primary, fontWeight: '400' },
                                            ]}>
                                                {day}
                                            </Text>
                                            {uniqueNicks.length > 0 && (
                                                <View style={styles.dotsRow}>
                                                    {uniqueNicks.map((nick, i) => (
                                                        <View key={i} style={[styles.dot, { backgroundColor: memberColorMap[nick] || C.primary }]} />
                                                    ))}
                                                </View>
                                            )}
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>
                        ))}
                    </View>

                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.legendRow}>
                        {members.map((m) => (
                            <View key={m.id} style={styles.legendItem}>
                                <View style={[styles.dot, { backgroundColor: memberColorMap[m.name] }]} />
                                <Text style={[styles.legendText, { color: C.text400 }]}>{m.name}</Text>
                            </View>
                        ))}
                    </ScrollView>

                    {selectedDay !== null && (
                        <View style={styles.dayDetail}>
                            <View style={[styles.dayDetailHeader, { borderBottomColor: C.border100 }]}>
                                <Ionicons name="calendar" size={16} color={C.primary} />
                                <Text style={[styles.dayDetailTitle, { color: C.text100 }]}>
                                    {month}월 {selectedDay}일 체크인
                                </Text>
                                <View style={[styles.countBadge, { backgroundColor: C.primaryGlow }]}>
                                    <Text style={[styles.countText, { color: C.primary }]}>
                                        {selectedDayFeeds.length}건
                                    </Text>
                                </View>
                            </View>

                            {selectedDayFeeds.length === 0 ? (
                                <View style={[S.emptyBox, { paddingVertical: Spacing.xxl }]}>
                                    <Ionicons name="calendar-outline" size={28} color={C.text400} />
                                    <Text style={[S.emptyText, { marginTop: Spacing.sm }]}>
                                        이 날 체크인 기록이 없어요.
                                    </Text>
                                </View>
                            ) : (
                                selectedDayFeeds.map((f) => (
                                    <CheckInCard
                                        key={f.checkInId}
                                        feed={f}
                                        color={memberColorMap[f.nickname] || C.primary}
                                        getFullImageUrl={getFullImageUrl}
                                        C={C}
                                    />
                                ))
                            )}
                        </View>
                    )}

                    <View style={{ height: 60 }} />
                </ScrollView>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        height: 56,
        paddingHorizontal: Spacing.md,
        borderBottomWidth: 1.5,
    },
    headerBtn: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center' },

    memberFilter: {
        paddingHorizontal: Spacing.xl,
        paddingVertical: Spacing.md,
        gap: Spacing.sm,
        flexDirection: 'row',
    },
    chip: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Spacing.md,
        paddingVertical: 7,
        borderRadius: Radius.full,
        borderWidth: 1.5,
        gap: 5,
    },
    memberDot: { width: 8, height: 8, borderRadius: 6 },
    chipText: { fontSize: 12, fontWeight: '400', fontFamily: 'Mona' },

    monthNav: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: Spacing.md,
        gap: Spacing.xl,
    },
    navBtn: { width: 36, height: 36, justifyContent: 'center', alignItems: 'center' },
    monthTitle: { fontFamily: 'Mona', fontSize: 12, fontWeight: '400', minWidth: 120, textAlign: 'center' },

    calGrid: {
        marginHorizontal: Spacing.xl,
        borderRadius: Radius.xl,
        borderWidth: 1.5,
        overflow: 'hidden',
        paddingHorizontal: Spacing.xs,
        paddingBottom: Spacing.sm,
    },
    weekRow: { flexDirection: 'row' },
    dayHeader: { flex: 1, alignItems: 'center', paddingVertical: Spacing.sm },
    dayHeaderText: { fontSize: 12, fontWeight: '400', fontFamily: 'Mona' },
    dayCell: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: Spacing.sm,
        minHeight: 54,
        gap: 4,
    },
    dayNum: { fontSize: 12, fontWeight: '400', fontFamily: 'Mona' },
    dotsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 2, justifyContent: 'center', maxWidth: 36 },
    dot: { width: 6, height: 6, borderRadius: 6 },

    legendRow: {
        paddingHorizontal: Spacing.xl,
        paddingVertical: Spacing.md,
        gap: Spacing.md,
        flexDirection: 'row',
    },
    legendItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    legendText: { fontSize: 12, fontFamily: 'Mona' },

    dayDetail: {
        marginHorizontal: Spacing.xl,
        marginTop: Spacing.lg,
    },
    dayDetailHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
        paddingBottom: Spacing.md,
        marginBottom: Spacing.md,
        borderBottomWidth: 1.5,
    },
    dayDetailTitle: { fontFamily: 'Mona', fontSize: 12, fontWeight: '400', flex: 1 },
    countBadge: { paddingHorizontal: Spacing.sm, paddingVertical: 3, borderRadius: Radius.full },
    countText: { fontSize: 12, fontWeight: '400', fontFamily: 'Mona' },
});

const cardStyles = StyleSheet.create({
    card: {
        borderRadius: Radius.lg,
        borderWidth: 1.5,
        borderLeftWidth: 3,
        padding: Spacing.md,
        marginBottom: Spacing.md,
        gap: Spacing.sm,
    },
    header: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
    avatar: {
        width: 36, height: 36, borderRadius: 20,
        justifyContent: 'center', alignItems: 'center', overflow: 'hidden',
    },
    avatarText: { fontSize: 12, fontWeight: '400', fontFamily: 'Mona' },
    nickname: { fontSize: 12, fontWeight: '400', fontFamily: 'Mona' },
    actionTitle: { fontSize: 12, fontWeight: '400', marginTop: 1, fontFamily: 'Mona' },
    badge: {
        flexDirection: 'row', alignItems: 'center', gap: 3,
        paddingHorizontal: 7, paddingVertical: 3, borderRadius: 6, borderWidth: 1.5,
    },
    badgeText: { fontSize: 12, fontWeight: '400', fontFamily: 'Mona' },
    note: { fontSize: 12, lineHeight: 18, fontFamily: 'Mona' },
    proofImg: { width: '100%', aspectRatio: 4 / 3, borderRadius: Radius.md },
    aiFeedback: {
        flexDirection: 'row', alignItems: 'flex-start',
        gap: 5, paddingLeft: Spacing.sm, borderLeftWidth: 2,
    },
    aiFeedbackText: { fontSize: 12, lineHeight: 18, fontStyle: 'italic', flex: 1, fontFamily: 'Mona' },
});
