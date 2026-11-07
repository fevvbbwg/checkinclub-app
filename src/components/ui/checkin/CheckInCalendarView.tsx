import React, { useEffect, useMemo, useRef } from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, View } from 'react-native';
import { Calendar, LocaleConfig } from 'react-native-calendars';
import Animated, {
    FadeInDown,
    useAnimatedStyle,
    useSharedValue,
    withSequence,
    withSpring,
    withTiming,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';

import Card from '@components/v4/Card';
import DayAgendaCard from '@components/ui/calendar/DayAgendaCard';
import Press from '@components/v4/Press';
import MorphText from '@components/v4/MorphText';
import { R4, Spring, T, V4 } from '@/constants/v4';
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
const CELL = 38;

const rise = (i: number) => FadeInDown.delay(60 + Math.min(i, 8) * 60).springify().damping(18).stiffness(170);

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
    textSectionTitleColor: V4.ink3,
    monthTextColor: V4.ink,
    textMonthFontFamily: 'WantedSans-Bold',
    textMonthFontSize: 18,
    textDayHeaderFontFamily: 'WantedSans-SemiBold',
    textDayHeaderFontSize: 12,
} as const;

type DayKind = 'done' | 'partial' | 'none';

/**
 * 날짜 한 칸. 다 끝낸 날은 빨갛게 채우고, 일부만 한 날은 연한 빨강.
 * 고른 날은 스프링으로 한 번 튀어 오른다.
 */
function DayCell({
    dateString,
    day,
    kind,
    disabled,
    today,
    selected,
    onPress,
}: {
    dateString: string;
    day: number;
    kind: DayKind;
    disabled: boolean;
    today: boolean;
    selected: boolean;
    onPress: (d: string) => void;
}) {
    const s = useSharedValue(1);
    const first = useRef(true);

    useEffect(() => {
        if (first.current) { first.current = false; return; }
        if (selected) s.value = withSequence(withTiming(1.18, { duration: 90 }), withSpring(1, Spring.bouncy));
    }, [selected, s]);

    const style = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));

    return (
        <Press scale={0.88} haptic="select" onPress={() => onPress(dateString)} style={styles.dayHit}>
            <Animated.View
                style={[
                    styles.day,
                    kind === 'done' && styles.dayDone,
                    kind === 'partial' && styles.dayPartial,
                    today && styles.dayToday,
                    selected && styles.daySelected,
                    style,
                ]}
            >
                <Text
                    style={[
                        styles.dayText,
                        disabled && styles.dayTextOff,
                        kind === 'partial' && styles.dayTextPartial,
                        kind === 'done' && styles.dayTextDone,
                    ]}
                >
                    {day}
                </Text>
            </Animated.View>
        </Press>
    );
}

function RecordRow({ item, last, index }: { item: CheckInFeedItem; last: boolean; index: number }) {
    const ok = item.status === 'COMPLETED';
    const missed = item.status === 'MISSED';
    const image = resolveImageUrl(item.proofImageUrl);

    return (
        <Animated.View entering={rise(index)} style={[styles.recRow, !last && styles.recDivider]}>
            <View style={[styles.recDot, missed && styles.recDotMissed, !ok && !missed && styles.recDotPending]}>
                <Ionicons name={ok ? 'checkmark' : missed ? 'close' : 'ellipse'} size={13} color={ok ? V4.onRed : missed ? V4.ink3 : V4.red} />
            </View>

            <View style={styles.flex}>
                <Text style={styles.recDate}>{dateLabel(item.checkinDate)}</Text>
                <Text style={styles.recTitle} numberOfLines={1}>{item.actionTitle}</Text>
                {!!item.note && <Text style={styles.recNote} numberOfLines={1}>{item.note}</Text>}
                {!!item.aiFeedback && (
                    <View style={styles.ai}>
                        <View style={styles.aiHead}>
                            <Ionicons name="sparkles" size={11} color={V4.red} />
                            <Text style={styles.aiLabel}>AI 감독관</Text>
                        </View>
                        <Text style={styles.aiText} numberOfLines={3}>{item.aiFeedback}</Text>
                    </View>
                )}
            </View>

            {image ? <Image source={{ uri: image }} style={styles.recThumb} /> : null}
        </Animated.View>
    );
}

/** 나의 기록 — 달력 · 숫자 두 칸 · 기록 목록 · 감독관 한마디 */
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
    const todayStr = ymd(new Date());

    // 날짜마다 다 끝냈는지 · 일부만 했는지
    const kindOf = useMemo(() => {
        const map: Record<string, DayKind> = {};
        for (const [d, items] of Object.entries(itemsByDate)) {
            const done = items.filter((i) => i.status === 'COMPLETED').length;
            map[d] = done === 0 ? 'none' : done === items.length ? 'done' : 'partial';
        }
        return map;
    }, [itemsByDate]);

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

    // 달을 넘기면 달력 판이 넘긴 쪽에서 살짝 밀려 들어온다
    const slide = useSharedValue(0);
    const fade = useSharedValue(1);
    const lastMonth = useRef<number | null>(null);
    const onMonthChange = (m: { year: number; month: number }) => {
        const key = m.year * 12 + m.month;
        const dir = lastMonth.current == null ? 0 : key > lastMonth.current ? 1 : -1;
        lastMonth.current = key;
        if (dir === 0) return;
        slide.value = dir * 18;
        fade.value = 0.3;
        slide.value = withSpring(0, Spring.gentle);
        fade.value = withTiming(1, { duration: 260 });
    };
    const calStyle = useAnimatedStyle(() => ({ opacity: fade.value, transform: [{ translateX: slide.value }] }));

    if (loading && dates.size === 0) {
        return (
            <View style={styles.loading}>
                <ActivityIndicator color={V4.red} />
                <Text style={styles.loadingText}>기록을 불러오는 중...</Text>
            </View>
        );
    }

    return (
        <View style={styles.wrap}>
            <Animated.View entering={rise(0)}>
                <Card padding={10}>
                    <Animated.View style={calStyle}>
                        <Calendar
                            current={selectedDate || undefined}
                            markedDates={markedDates}
                            onDayPress={(day: any) => setSelectedDate(day.dateString)}
                            onMonthChange={onMonthChange}
                            theme={CAL_THEME as any}
                            hideExtraDays
                            enableSwipeMonths
                            renderArrow={(direction: 'left' | 'right') => (
                                <View style={styles.arrow}>
                                    <Ionicons name={direction === 'left' ? 'chevron-back' : 'chevron-forward'} size={18} color={V4.ink} />
                                </View>
                            )}
                            dayComponent={({ date, state }: any) => {
                                if (!date) return <View style={styles.dayHit} />;
                                const ds = date.dateString as string;
                                return (
                                    <DayCell
                                        dateString={ds}
                                        day={date.day}
                                        kind={kindOf[ds] ?? 'none'}
                                        disabled={state === 'disabled'}
                                        today={ds === todayStr}
                                        selected={!!markedDates?.[ds]?.selected}
                                        onPress={setSelectedDate}
                                    />
                                );
                            }}
                        />
                    </Animated.View>
                    <View style={styles.legend}>
                        <View style={[styles.legendDot, styles.dayDone]} />
                        <Text style={styles.legendText}>모두 완료</Text>
                        <View style={[styles.legendDot, styles.dayPartial]} />
                        <Text style={styles.legendText}>일부 완료</Text>
                    </View>
                </Card>
            </Animated.View>

            <Animated.View entering={rise(1)}>
                <DayAgendaCard date={selectedDate || todayStr} />
            </Animated.View>

            <Animated.View entering={rise(1)} style={styles.statRow}>
                <Card tone="soft" style={styles.stat}>
                    <Text style={styles.statLabel}>이번 주</Text>
                    <View style={styles.statValueRow}>
                        <MorphText value={week} style={styles.statNum} />
                        <Text style={styles.statUnit}>회</Text>
                    </View>
                </Card>
                <Card tone="soft" style={styles.stat}>
                    <Text style={styles.statLabel}>연속</Text>
                    <View style={styles.statValueRow}>
                        <MorphText value={streak} style={[styles.statNum, styles.statNumRed]} />
                        <Text style={styles.statUnit}>일</Text>
                    </View>
                </Card>
            </Animated.View>

            <Animated.View entering={rise(2)}>
                <Card padding={0}>
                    <View style={styles.listHead}>
                        <Text style={styles.listTitle}>{listLabel}</Text>
                        {selectedItems.length > 0 && (
                            <Press scale={0.92} onPress={() => setSelectedDate('')}>
                                <Text style={styles.listMore}>전체 보기</Text>
                            </Press>
                        )}
                    </View>

                    {list.length === 0 ? (
                        <Text style={styles.empty}>아직 기록이 없어요. 오늘 첫 체크인을 남겨보세요.</Text>
                    ) : (
                        list.map((item, i) => (
                            <RecordRow key={item.checkInId} item={item} index={i} last={i === list.length - 1} />
                        ))
                    )}
                </Card>
            </Animated.View>

            <Animated.View entering={rise(3)}>
                <Card tone="red" style={styles.coach}>
                    <View style={styles.coachIcon}>
                        <Ionicons name="sparkles" size={18} color={V4.red} />
                    </View>
                    <Text style={styles.coachText}>{coachLine}</Text>
                </Card>
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    wrap: { gap: 12 },
    flex: { flex: 1 },
    loading: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60, gap: 12 },
    loadingText: { ...T.small, color: V4.ink3 },

    arrow: {
        width: 34, height: 34, borderRadius: R4.full, backgroundColor: V4.surface,
        alignItems: 'center', justifyContent: 'center',
    },

    dayHit: { width: CELL + 4, height: CELL + 2, alignItems: 'center', justifyContent: 'center' },
    day: {
        width: CELL, height: CELL, borderRadius: CELL / 2,
        alignItems: 'center', justifyContent: 'center',
        borderWidth: 1.5, borderColor: 'transparent',
    },
    dayDone: { backgroundColor: V4.red },
    dayPartial: { backgroundColor: V4.redSoft },
    dayToday: { borderColor: V4.ink },
    daySelected: { borderColor: V4.red, borderWidth: 2 },
    dayText: { ...T.small, fontFamily: 'WantedSans-SemiBold', color: V4.ink },
    dayTextOff: { color: V4.ink4 },
    dayTextPartial: { color: V4.red },
    dayTextDone: { color: V4.onRed },

    legend: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingTop: 4, paddingBottom: 6 },
    legendDot: { width: 10, height: 10, borderRadius: 5 },
    legendText: { ...T.caption, color: V4.ink3, marginRight: 8 },

    statRow: { flexDirection: 'row', gap: 10 },
    stat: { flex: 1, gap: 4 },
    statLabel: { ...T.caption, color: V4.ink3 },
    statValueRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 2 },
    statNum: { ...T.num, color: V4.ink },
    statNumRed: { color: V4.red },
    statUnit: { ...T.small, color: V4.ink3, marginBottom: 3 },

    listHead: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        paddingHorizontal: 18, paddingTop: 18, paddingBottom: 8,
    },
    listTitle: { ...T.h, color: V4.ink },
    listMore: { ...T.small, color: V4.ink3 },
    empty: { ...T.body, color: V4.ink3, paddingHorizontal: 18, paddingBottom: 20 },

    recRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingHorizontal: 18, paddingVertical: 14 },
    recDivider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: V4.line },
    recDot: {
        width: 26, height: 26, borderRadius: 13, backgroundColor: V4.red,
        alignItems: 'center', justifyContent: 'center', marginTop: 2,
    },
    recDotMissed: { backgroundColor: V4.surface },
    recDotPending: { backgroundColor: V4.redSoft },
    recDate: { ...T.caption, color: V4.ink3 },
    recTitle: { ...T.bodyB, color: V4.ink, marginTop: 2 },
    recNote: { ...T.small, color: V4.ink3, marginTop: 2 },
    recThumb: { width: 44, height: 44, borderRadius: R4.sm, backgroundColor: V4.surface },

    ai: { backgroundColor: V4.redSoft, borderRadius: R4.sm, padding: 10, marginTop: 8, gap: 4 },
    aiHead: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    aiLabel: { ...T.caption, fontSize: 11, color: V4.red },
    aiText: { ...T.small, color: V4.ink2 },

    coach: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    coachIcon: {
        width: 38, height: 38, borderRadius: 19, backgroundColor: V4.bg,
        alignItems: 'center', justifyContent: 'center',
    },
    coachText: { flex: 1, ...T.small, color: V4.ink },
});
