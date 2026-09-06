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

function TimelineItem({ item, isLast }: { item: CheckInFeedItem; isLast: boolean }) {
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
                <View style={[calStyles.yearBarWrapper, { backgroundColor: C.bg200, borderBottomColor: C.border100 }]}>
                    <ScrollView
                        ref={yearScrollRef}
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={calStyles.yearBarContent}
                    >
                        {YEARS.map(year => {
                            const isSelected = year === currentYear;
                            return (
                                <TouchableOpacity
                                    key={year}
                                    onPress={() => jumpToYear(year)}
                                    style={[
                                        calStyles.yearBtn,
                                        isSelected && { backgroundColor: C.primary, borderColor: C.primary },
                                        !isSelected && { borderColor: C.border100 },
                                    ]}
                                    activeOpacity={0.8}
                                >
                                    <Text style={[
                                        calStyles.yearBtnText,
                                        { color: isSelected ? '#fff' : C.text300 },
                                        isSelected && { fontWeight: '700' },
                                    ]}>
                                        {year}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </ScrollView>
                </View>

                <Calendar
                    key={currentMonth}
                    current={currentMonth}
                    onDayPress={(day: any) => setSelectedDate(day.dateString)}
                    onMonthChange={handleMonthChange}
                    markedDates={markedDates}
                    enableSwipeMonths
                    theme={{
                        backgroundColor: C.bg200,
                        calendarBackground: C.bg200,
                        textSectionTitleColor: C.text300,
                        selectedDayBackgroundColor: C.primary,
                        selectedDayTextColor: '#fff',
                        todayTextColor: C.primary,
                        dayTextColor: C.text100,
                        textDisabledColor: C.text500,
                        dotColor: C.primary,
                        selectedDotColor: '#fff',
                        arrowColor: C.primary,
                        monthTextColor: C.text100,
                        indicatorColor: C.primary,
                        textDayFontWeight: '500',
                        textMonthFontWeight: '700',
                        textDayHeaderFontWeight: '600',
                        textDayFontFamily: 'Maru',
                        textMonthFontFamily: 'Maru',
                        textDayHeaderFontFamily: 'Maru',
                    }}
                    style={[calStyles.calendar, { backgroundColor: C.bg200 }]}
                />

                <View style={[calStyles.sectionHeader, { paddingHorizontal: Spacing.xl, paddingTop: Spacing.xl, borderTopColor: C.border100 }]}>
                    <Text style={[calStyles.dateLabel, { color: C.text100 }]}>
                        {formatSelectedDate(selectedDate)}
                    </Text>
                    <View style={[calStyles.countBadge, {
                        backgroundColor: selectedItems.length > 0 ? C.primaryGlow : C.bg400,
                        borderColor: selectedItems.length > 0 ? C.primaryBorder : C.border100,
                    }]}>
                        <Text style={[calStyles.countText, { color: selectedItems.length > 0 ? C.primary : C.text400 }]}>
                            {selectedItems.length > 0 ? `${selectedItems.length}건` : '없음'}
                        </Text>
                    </View>
                </View>

                <View style={{ paddingHorizontal: Spacing.xl, paddingTop: Spacing.md, paddingBottom: 100 }}>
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
        borderRadius: 11,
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
        borderWidth: 1,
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
        fontSize: 14,
        fontWeight: '700',
        marginBottom: 2,
    },
    cardGoal: {
        fontSize: 11,
    },
    cardTime: {
        fontSize: 12,
        fontWeight: '600',
    },
    badgeRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 6,
        marginTop: 4,
    },
    statusBadge: {
        borderWidth: 1,
        borderRadius: 4,
        paddingHorizontal: 7,
        paddingVertical: 2,
    },
    statusText: {
        fontSize: 10,
        fontWeight: '700',
    },
    measureBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderRadius: 4,
        paddingHorizontal: 6,
        paddingVertical: 2,
        gap: 3,
    },
    badgeText: {
        fontSize: 10,
        fontWeight: '700',
    },
    expandedSection: {
        marginTop: Spacing.md,
        paddingTop: Spacing.md,
        borderTopWidth: 1,
        gap: Spacing.sm,
    },
    noteText: {
        fontSize: 13,
        lineHeight: 19,
    },
    proofImage: {
        width: '100%',
        height: 180,
        borderRadius: Radius.md,
        borderWidth: 1,
    },
    aiFeedbackBox: {
        borderWidth: 1,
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
        fontSize: 11,
        fontWeight: '700',
    },
    aiFeedbackText: {
        fontSize: 13,
        lineHeight: 19,
    },
});

const calStyles = StyleSheet.create({
    yearBarWrapper: {
        borderBottomWidth: 1,
    },
    yearBarContent: {
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.sm,
        gap: Spacing.xs,
    },
    yearBtn: {
        borderWidth: 1,
        borderRadius: Radius.md,
        paddingHorizontal: Spacing.md,
        paddingVertical: 5,
    },
    yearBtnText: {
        fontSize: 13,
        fontWeight: '500',
    },
    calendar: {
        paddingBottom: Spacing.sm,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingBottom: Spacing.md,
        borderTopWidth: 1,
    },
    dateLabel: {
        fontSize: 17,
        fontWeight: '700',
    },
    countBadge: {
        borderWidth: 1,
        borderRadius: Radius.md,
        paddingHorizontal: Spacing.sm,
        paddingVertical: 4,
    },
    countText: {
        fontSize: 12,
        fontWeight: '700',
    },
});
