import React, { useMemo } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Calendar, LocaleConfig } from 'react-native-calendars';
import { Ionicons } from '@expo/vector-icons';

import Card from '@components/v3/Card';
import PixelIcon from '@components/pixel/PixelIcon';
import CarSpinner from '@components/common/CarSpinner';
import { R, Type, V3 } from '@/constants/v3';
import { CheckInFeedItem } from '@/types/goal';
import { resolveImageUrl } from '@/utils/image';

LocaleConfig.locales['ko'] = {
    monthNames: ['1월','2월','3월','4월','5월','6월','7월','8월','9월','10월','11월','12월'],
    monthNamesShort: ['1','2','3','4','5','6','7','8','9','10','11','12'],
    dayNames: ['일요일','월요일','화요일','수요일','목요일','금요일','토요일'],
    dayNamesShort: ['일','월','화','수','목','금','토'],
    today: '오늘',
};
LocaleConfig.defaultLocale = 'ko';

interface Props {
    loading: boolean;
    loadHistory: () => void;
    markedDates: Record<string, any>;
    selectedDate: string;
    setSelectedDate: (date: string) => void;
    selectedItems: CheckInFeedItem[];
    itemsByDate?: Record<string, CheckInFeedItem[]>;
}

const WDAY = ['일', '월', '화', '수', '목', '금', '토'];

function ymd(d: Date) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function dateLabel(s: string) {
    const d = new Date(s);
    return `${d.getMonth() + 1}월 ${d.getDate()}일 (${WDAY[d.getDay()]})`;
}

/** 이번 주(일요일 시작) 체크인한 날 수 */
function weekCount(dates: Set<string>) {
    const now = new Date();
    const start = new Date(now);
    start.setDate(now.getDate() - now.getDay());
    let n = 0;
    for (let i = 0; i < 7; i += 1) {
        const d = new Date(start);
        d.setDate(start.getDate() + i);
        if (dates.has(ymd(d))) n += 1;
    }
    return n;
}

/** 오늘(또는 어제)부터 거슬러 이어진 연속 일수 */
function streakCount(dates: Set<string>) {
    const cursor = new Date();
    if (!dates.has(ymd(cursor))) cursor.setDate(cursor.getDate() - 1);
    let n = 0;
    while (dates.has(ymd(cursor))) {
        n += 1;
        cursor.setDate(cursor.getDate() - 1);
    }
    return n;
}

const CAL_THEME = {
    calendarBackground: 'transparent',
    textSectionTitleColor: V3.ink3,
    monthTextColor: V3.ink,
    arrowColor: V3.ink2,
    dayTextColor: V3.ink,
    textDisabledColor: V3.ink4,
    todayTextColor: V3.red,
    selectedDayBackgroundColor: V3.navy700,
    selectedDayTextColor: '#FFFFFF',
    dotColor: V3.red,
    selectedDotColor: '#FFFFFF',
    textMonthFontFamily: 'Mona',
    textDayFontFamily: 'Mona',
    textDayHeaderFontFamily: 'Mona',
    textMonthFontSize: 12,
    textDayFontSize: 12,
    textDayHeaderFontSize: 12,
} as const;

function RecordRow({ item, last, onPress }: { item: CheckInFeedItem; last: boolean; onPress?: () => void }) {
    const ok = item.status === 'COMPLETED';
    const missed = item.status === 'MISSED';
    const image = resolveImageUrl(item.proofImageUrl);

    return (
        <TouchableOpacity
            activeOpacity={0.75}
            onPress={onPress}
            style={[styles.recRow, !last && styles.recDivider]}
        >
            <View style={[styles.recDot, missed && styles.recDotMissed, !ok && !missed && styles.recDotPending]}>
                <Ionicons name={ok ? 'checkmark' : missed ? 'close' : 'ellipse'} size={13} color="#FFFFFF" />
            </View>

            <View style={styles.flex}>
                <Text style={styles.recDate}>{dateLabel(item.checkinDate)}</Text>
                <Text style={styles.recTitle} numberOfLines={1}>{item.actionTitle}</Text>
                {!!item.note && <Text style={styles.recNote} numberOfLines={1}>{item.note}</Text>}
            </View>

            {image ? <Image source={{ uri: image }} style={styles.recThumb} /> : null}
            <Ionicons name="chevron-forward" size={16} color={V3.ink4} />
        </TouchableOpacity>
    );
}

/** 나의 기록 — design v3 03번 화면 본문. */
export default function CheckInCalendarView({
    loading,
    markedDates,
    selectedDate,
    setSelectedDate,
    selectedItems,
    itemsByDate = {},
}: Props) {
    const dates = useMemo(() => new Set(Object.keys(itemsByDate)), [itemsByDate]);
    const week = useMemo(() => weekCount(dates), [dates]);
    const streak = useMemo(() => streakCount(dates), [dates]);

    const recent = useMemo(() => {
        const all = Object.values(itemsByDate).flat();
        return all
            .sort((a, b) => `${b.checkinDate}${b.checkinTime ?? ''}`.localeCompare(`${a.checkinDate}${a.checkinTime ?? ''}`))
            .slice(0, 5);
    }, [itemsByDate]);

    const list = selectedItems.length > 0 ? selectedItems : recent;
    const listLabel = selectedItems.length > 0 ? `${dateLabel(selectedDate)} 기록` : '최근 기록';

    const coachLine =
        streak >= 3
            ? `${streak}일 연속 멋져요!\n지금처럼 꾸준히 해봐요. 😊`
            : week > 0
                ? `이번 주 ${week}번 체크인했어요.\n한 번만 더 채워볼까요?`
                : '아직 이번 주 기록이 없어요.\n오늘 하나만 시작해 봐요!';

    if (loading && dates.size === 0) {
        return (
            <View style={styles.loading}>
                <CarSpinner size="large" label="기록을 불러오는 중..." labelColor={V3.ink3} />
            </View>
        );
    }

    return (
        <View style={styles.wrap}>
            <Card padding={8}>
                <Calendar
                    current={selectedDate}
                    markedDates={markedDates}
                    onDayPress={(day: any) => setSelectedDate(day.dateString)}
                    theme={CAL_THEME as any}
                    hideExtraDays
                    enableSwipeMonths
                />
            </Card>

            <View style={styles.statRow}>
                <Card style={styles.stat}>
                    <Text style={styles.statLabel}>이번 주</Text>
                    <Text style={[styles.statNum, styles.statNumNavy]}>{week}회</Text>
                </Card>
                <Card style={styles.stat}>
                    <Text style={styles.statLabel}>연속</Text>
                    <Text style={styles.statNum}>{streak}일</Text>
                </Card>
            </View>

            <Card padding={0}>
                <View style={styles.listHead}>
                    <Text style={styles.listTitle}>{listLabel}</Text>
                    {selectedItems.length > 0 && (
                        <TouchableOpacity onPress={() => setSelectedDate('')} activeOpacity={0.7}>
                            <Text style={styles.listMore}>전체 보기</Text>
                        </TouchableOpacity>
                    )}
                </View>

                {list.length === 0 ? (
                    <Text style={styles.empty}>아직 기록이 없어요. 오늘 첫 체크인을 남겨보세요.</Text>
                ) : (
                    list.map((item, i) => (
                        <RecordRow key={item.checkInId} item={item} last={i === list.length - 1} />
                    ))
                )}
            </Card>

            <Card style={styles.coach}>
                <PixelIcon name="aiBuddy" size={38} />
                <Text style={styles.coachText}>{coachLine}</Text>
            </Card>
        </View>
    );
}

const styles = StyleSheet.create({
    wrap: { paddingHorizontal: 16, paddingTop: 16, gap: 12, paddingBottom: 132 },
    flex: { flex: 1 },
    loading: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 60 },

    statRow: { flexDirection: 'row', gap: 12 },
    stat: { flex: 1, alignItems: 'center', gap: 6, paddingVertical: 16 },
    statLabel: { ...Type.bodyB, color: V3.navy700 },
    statNum: { ...Type.num, color: V3.red },
    statNumNavy: { color: V3.navy700 },

    listHead: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        paddingHorizontal: 16, paddingTop: 16, paddingBottom: 10,
    },
    listTitle: { ...Type.h, color: V3.navy800 },
    listMore: { ...Type.small, color: V3.ink3 },
    empty: { ...Type.body, color: V3.ink3, paddingHorizontal: 16, paddingBottom: 18 },

    recRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 13 },
    recDivider: { borderBottomWidth: 1, borderBottomColor: V3.line },
    recDot: {
        width: 26, height: 26, borderRadius: 13, backgroundColor: V3.navy700,
        alignItems: 'center', justifyContent: 'center',
    },
    recDotMissed: { backgroundColor: V3.ink4 },
    recDotPending: { backgroundColor: V3.red },
    recDate: { ...Type.small, color: V3.ink3 },
    recTitle: { ...Type.bodyB, color: V3.navy800, marginTop: 2 },
    recNote: { ...Type.small, color: V3.ink3, marginTop: 2 },
    recThumb: { width: 38, height: 38, borderRadius: R.sm, backgroundColor: V3.cardAlt },

    coach: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#E8EEFB' },
    coachText: { flex: 1, ...Type.bodyM, color: V3.navy800 },
});
