import React, { useRef, useState } from 'react';
import {
    ActivityIndicator,
    Image,
    RefreshControl,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { Calendar, LocaleConfig } from 'react-native-calendars';
import { Ionicons } from '@expo/vector-icons';
import PixelIcon from '@components/pixel/PixelIcon';
import GlassView from '@components/common/GlassView';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Radius, Spacing } from '@/constants/theme';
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

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: CURRENT_YEAR - 2022 }, (_, i) => 2023 + i);

interface Props {
    loading: boolean;
    loadHistory: () => void;
    markedDates: Record<string, any>;
    selectedDate: string;
    setSelectedDate: (date: string) => void;
    selectedItems: CheckInFeedItem[];
}

function formatTime(time?: string) {
    if (!time) return '';
    const [h, m] = time.split(':').map(Number);
    const ampm = h < 12 ? 'AM' : 'PM';
    const hour = h % 12 || 12;
    return `${hour}:${String(m).padStart(2, '0')} ${ampm}`;
}

function formatSelectedDate(dateStr: string) {
    const d = new Date(dateStr);
    const days = ['일', '월', '화', '수', '목', '금', '토'];
    return `${d.getMonth() + 1}월 ${d.getDate()}일 (${days[d.getDay()]})`;
}

export function TimelineItem({ item, isLast }: { item: CheckInFeedItem; isLast: boolean }) {
    const { theme } = useTheme();
    const C = theme.colors;
    const [expanded, setExpanded] = useState(false);

    const isCompleted = item.status === 'COMPLETED';
    const isMissed = item.status === 'MISSED';
    const dotColor = isCompleted ? C.success : isMissed ? C.warning : C.primary;
    const hasExtra = !!item.proofImageUrl || !!item.aiFeedback || !!item.note;
    const imageUrl = resolveImageUrl(item.proofImageUrl);

    return (
        <View style={timelineStyles.row}>
            <View style={timelineStyles.leftCol}>
                <View style={[timelineStyles.dot, { backgroundColor: dotColor, borderColor: dotColor + '55' }]}>
                    {isCompleted && <Ionicons name="checkmark" size={10} color="#fff" />}
                    {isMissed && <Ionicons name="close" size={10} color="#fff" />}
                </View>
                {!isLast && <View style={[timelineStyles.line, { backgroundColor: C.border200 }]} />}
            </View>

            <TouchableOpacity
                style={[timelineStyles.card, { backgroundColor: C.bg300, borderColor: C.border100 }, theme.shadows.card]}
                onPress={() => hasExtra && setExpanded(v => !v)}
                activeOpacity={hasExtra ? 0.85 : 1}
            >
                <View style={timelineStyles.cardHeader}>
                    <View style={{ flex: 1 }}>
                        <Text style={[timelineStyles.cardTitle, { color: C.text100 }]} numberOfLines={1}>
                            {item.actionTitle}
                        </Text>
                        {!!item.goalTitle && (
                            <Text style={[timelineStyles.cardGoal, { color: C.text400 }]} numberOfLines={1}>
                                {item.goalTitle}
                            </Text>
                        )}
                    </View>
                    <View style={timelineStyles.cardRight}>
                        <Text style={[timelineStyles.cardTime, { color: C.text300 }]}>
                            {formatTime(item.checkinTime)}
                        </Text>
                        {hasExtra && (
                            <Ionicons
                                name={expanded ? 'chevron-up' : 'chevron-down'}
                                size={13}
                                color={C.text400}
                                style={{ marginTop: 4 }}
                            />
                        )}
                    </View>
                </View>

                <View style={timelineStyles.badgeRow}>
                    <View style={[timelineStyles.statusBadge, {
                        backgroundColor: isCompleted ? C.successBg : isMissed ? C.warningBg : C.primaryGlow,
                        borderColor: isCompleted ? C.successBorder : isMissed ? C.warningBorder : C.primaryBorder,
                    }]}>
                        <Text style={[timelineStyles.statusText, {
                            color: isCompleted ? C.success : isMissed ? C.warning : C.primary,
                        }]}>
                            {isCompleted ? '완료' : isMissed ? '미달성' : item.status}
                        </Text>
                    </View>
                    {item.actionKind === 'MEASUREMENT' && item.valueReported != null && (
                        <View style={[timelineStyles.measureBadge, { backgroundColor: C.warningBg, borderColor: C.warningBorder }]}>
                            <Ionicons name="bar-chart-outline" size={10} color={C.warning} />
                            <Text style={[timelineStyles.badgeText, { color: C.warning }]}>
                                {item.valueReported}
                            </Text>
                        </View>
                    )}
                    {!!item.proofImageUrl && (
                        <View style={[timelineStyles.measureBadge, { backgroundColor: C.infoBg, borderColor: C.infoBorder }]}>
                            <Ionicons name="image-outline" size={10} color={C.info} />
                            <Text style={[timelineStyles.badgeText, { color: C.info }]}>사진</Text>
                        </View>
                    )}
                    {!!item.aiFeedback && (
                        <View style={[timelineStyles.measureBadge, { backgroundColor: C.primaryGlow, borderColor: C.primaryBorder }]}>
                            <Ionicons name="sparkles-outline" size={10} color={C.primary} />
                            <Text style={[timelineStyles.badgeText, { color: C.primary }]}>AI</Text>
                        </View>
                    )}
                </View>

                {expanded && (
                    <View style={[timelineStyles.expandedSection, { borderTopColor: C.border100 }]}>
                        {!!item.note && (
                            <Text style={[timelineStyles.noteText, { color: C.text300 }]}>
                                {item.note}
                            </Text>
                        )}
                        {!!imageUrl && (
                            <Image
                                source={{ uri: imageUrl }}
                                style={[timelineStyles.proofImage, { borderColor: C.border100 }]}
                                resizeMode="cover"
                            />
                        )}
                        {!!item.aiFeedback && (
                            <View style={[timelineStyles.aiFeedbackBox, { backgroundColor: C.primaryGlow, borderColor: C.primaryBorder }]}>
                                <View style={timelineStyles.aiFeedbackHeader}>
                                    <Ionicons name="sparkles-outline" size={12} color={C.primary} />
                                    <Text style={[timelineStyles.aiFeedbackLabel, { color: C.primary }]}>AI 피드백</Text>
                                </View>
                                <Text style={[timelineStyles.aiFeedbackText, { color: C.text200 }]}>
                                    {item.aiFeedback}
                                </Text>
                            </View>
                        )}
                    </View>
                )}
            </TouchableOpacity>
        </View>
    );
}

export default function CheckInCalendarView({
    loading,
    loadHistory,
    markedDates,
    selectedDate,
    setSelectedDate,
    selectedItems,
}: Props) {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    const [currentMonth, setCurrentMonth] = useState(() => selectedDate.slice(0, 7) + '-01');
    const yearScrollRef = useRef<ScrollView>(null);

    const currentYear = new Date(currentMonth).getFullYear();
    const currentMonthNum = new Date(currentMonth).getMonth() + 1;
    const monthPrefix = currentMonth.slice(0, 7);
    const checkedDays = Object.keys(markedDates ?? {}).filter((d) => d.startsWith(monthPrefix)).length;

    function jumpToYear(year: number) {
        const newMonth = `${year}-${String(currentMonthNum).padStart(2, '0')}-01`;
        setCurrentMonth(newMonth);
    }

    function handleMonthChange(month: { dateString: string }) {
        setCurrentMonth(month.dateString.slice(0, 7) + '-01');
    }

    return (
        <SafeAreaView style={[S.screen, { flex: 1 }]}>
            <ScrollView
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl refreshing={loading} onRefresh={loadHistory} tintColor={C.primary} />
                }
            >
                <View style={calStyles.metaRow}>
                    <Text style={calStyles.metaLabel}>RECORD</Text>
                    <ScrollView
                        ref={yearScrollRef}
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={calStyles.yearBarContent}
                    >
                        {YEARS.map(year => {
                            const isSelected = year === currentYear;
                            return (
                                <TouchableOpacity key={year} onPress={() => jumpToYear(year)} activeOpacity={0.7}>
                                    <Text style={[calStyles.yearText, isSelected && calStyles.yearTextOn]}>{year}</Text>
                                </TouchableOpacity>
                            );
                        })}
                    </ScrollView>
                </View>

                <View style={calStyles.monthRow}>
                    <Text style={calStyles.monthTitle}>{currentMonthNum}월</Text>
                    <PixelIcon name="cal" size={12} tint="#5C554E" />
                    <Text style={calStyles.monthMeta}>{checkedDays} DAYS CHECKED</Text>
                </View>

                <GlassView intensity={18} style={calStyles.calCard}>
                    <Calendar
                        key={currentMonth}
                        current={currentMonth}
                        onDayPress={(day: any) => setSelectedDate(day.dateString)}
                        onMonthChange={handleMonthChange}
                        markedDates={markedDates}
                        enableSwipeMonths
                        hideExtraDays
                        renderHeader={() => <View />}
                        hideArrows
                        dayComponent={({ date, state }: any) => {
                            const key = date?.dateString ?? '';
                            const marked = !!markedDates?.[key];
                            const selected = key === selectedDate;
                            return (
                                <TouchableOpacity
                                    activeOpacity={0.8}
                                    onPress={() => setSelectedDate(key)}
                                    style={[
                                        calStyles.dayCell,
                                        marked && calStyles.dayCellMarked,
                                        selected && calStyles.dayCellOn,
                                    ]}
                                >
                                    <Text style={[
                                        calStyles.dayText,
                                        state === 'disabled' && calStyles.dayTextDim,
                                        selected && calStyles.dayTextOn,
                                    ]}>
                                        {date?.day}
                                    </Text>
                                    <View style={[
                                        calStyles.dayDot,
                                        marked && calStyles.dayDotOn,
                                        selected && calStyles.dayDotSel,
                                    ]} />
                                </TouchableOpacity>
                            );
                        }}
                        theme={{
                            backgroundColor: 'transparent',
                            calendarBackground: 'transparent',
                            textSectionTitleColor: '#7A6F66',
                            textDayHeaderFontFamily: 'Mona',
                            textDayHeaderFontWeight: '400',
                            textDayHeaderFontSize: 12,
                        }}
                        style={calStyles.calendar}
                    />
                </GlassView>

                <View style={calStyles.sectionHeader}>
                    <Text style={calStyles.dateLabel}>{formatSelectedDate(selectedDate)}</Text>
                    <Text style={calStyles.countText}>
                        {selectedItems.length > 0 ? `${selectedItems.length}건` : '없음'}
                    </Text>
                </View>

                <View style={{ paddingHorizontal: 18, paddingTop: 11, paddingBottom: 120 }}>
                    {loading && selectedItems.length === 0 ? (
                        <View style={[S.loadingBox, { marginTop: Spacing.xl }]}>
                            <ActivityIndicator size="small" color={C.primary} />
                        </View>
                    ) : selectedItems.length === 0 ? (
                        <View style={[S.emptyBox, { marginTop: Spacing.xl }]}>
                            <Ionicons name="calendar-outline" size={36} color={C.text400} />
                            <Text style={[S.emptyText, { marginTop: Spacing.md }]}>이 날은 체크인 기록이 없어요</Text>
                        </View>
                    ) : (
                        selectedItems.map((item, idx) => (
                            <TimelineItem
                                key={item.checkInId}
                                item={item}
                                isLast={idx === selectedItems.length - 1}
                            />
                        ))
                    )}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const timelineStyles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: Spacing.sm,
    },
    leftCol: {
        alignItems: 'center',
        width: 28,
        marginRight: Spacing.md,
        paddingTop: 14,
    },
    dot: {
        width: 22,
        height: 22,
        borderRadius: 18,
        borderWidth: 2,
        alignItems: 'center',
        justifyContent: 'center',
    },
    line: {
        width: 2,
        flex: 1,
        minHeight: 24,
        marginTop: 4,
        borderRadius: 1,
    },
    card: {
        flex: 1,
        borderWidth: 1.5,
        borderRadius: Radius.lg,
        padding: Spacing.md,
        marginBottom: Spacing.sm,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: Spacing.xs,
    },
    cardRight: {
        alignItems: 'flex-end',
        marginLeft: Spacing.sm,
    },
    cardTitle: {
        fontSize: 12,
        fontWeight: '400',
        marginBottom: 2,
    },
    cardGoal: {
        fontSize: 12,
    },
    cardTime: {
        fontSize: 12,
        fontWeight: '400',
    },
    badgeRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 6,
        marginTop: 4,
    },
    statusBadge: {
        borderWidth: 1.5,
        borderRadius: 6,
        paddingHorizontal: 7,
        paddingVertical: 2,
    },
    statusText: {
        fontSize: 12,
        fontWeight: '400',
    },
    measureBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1.5,
        borderRadius: 6,
        paddingHorizontal: 6,
        paddingVertical: 2,
        gap: 3,
    },
    badgeText: {
        fontSize: 12,
        fontWeight: '400',
    },
    expandedSection: {
        marginTop: Spacing.md,
        paddingTop: Spacing.md,
        borderTopWidth: 1.5,
        gap: Spacing.sm,
    },
    noteText: {
        fontSize: 12,
        lineHeight: 18,
    },
    proofImage: {
        width: '100%',
        height: 180,
        borderRadius: Radius.md,
        borderWidth: 1.5,
    },
    aiFeedbackBox: {
        borderWidth: 1.5,
        borderRadius: Radius.md,
        padding: Spacing.md,
    },
    aiFeedbackHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginBottom: 6,
    },
    aiFeedbackLabel: {
        fontSize: 12,
        fontWeight: '400',
    },
    aiFeedbackText: {
        fontSize: 12,
        lineHeight: 18,
    },
});

const calStyles = StyleSheet.create({
    metaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 22, paddingTop: 6 },
    metaLabel: { fontSize: 12, fontFamily: 'Mona', color: '#58514B', letterSpacing: 0.72 },
    yearBarContent: { gap: 10, paddingLeft: 12, alignItems: 'center' },
    yearText: { fontSize: 12, fontFamily: 'Mona', color: '#8B8177', letterSpacing: 0.72 },
    yearTextOn: { color: '#191511' },

    monthRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 18, paddingHorizontal: 22 },
    monthTitle: { fontSize: 24, fontFamily: 'Mona', color: '#191511', letterSpacing: -0.72 },
    monthMeta: { fontSize: 12, fontFamily: 'Mona', color: '#5C554E', letterSpacing: 0.6 },

    calCard: {
        marginTop: 16, marginHorizontal: 18, borderRadius: 26,
        backgroundColor: 'rgba(255, 254, 250, 0.19)',
        borderWidth: 1.5, borderColor: 'rgba(255, 255, 255, 0.82)',
        paddingVertical: 12, paddingHorizontal: 8,
        shadowColor: '#6E5F45', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.13, shadowRadius: 30, elevation: 3,
    },
    calendar: { backgroundColor: 'transparent' },

    dayCell: { width: 40, height: 40, borderRadius: 11, alignItems: 'center', justifyContent: 'center', gap: 3 },
    dayCellMarked: { backgroundColor: 'rgba(255, 48, 72, 0.10)' },
    dayCellOn: { backgroundColor: '#FF3048' },
    dayText: { fontSize: 12, fontFamily: 'Mona', color: '#2B2520' },
    dayTextDim: { color: '#B0A897' },
    dayTextOn: { color: '#FFFFFF' },
    dayDot: { width: 5, height: 5, borderRadius: 2, backgroundColor: 'transparent' },
    dayDotOn: { backgroundColor: '#FF3048' },
    dayDotSel: { backgroundColor: '#FFFFFF' },

    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'baseline',
        gap: 9,
        marginTop: 22,
        paddingHorizontal: 24,
    },
    dateLabel: { fontSize: 24, fontFamily: 'Mona', color: '#191511', letterSpacing: -0.48 },
    countText: { fontSize: 12, fontFamily: 'Mona', color: '#645C56' },
});
