import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { GoalHeatmapDay, GoalHeatmapResponse, HeatmapLevel } from '../../../types/goal';

interface GoalHeatmapProps {
    heatmap: GoalHeatmapResponse | null;
    selectedDate?: string | null;
    onSelectDate?: (day: GoalHeatmapDay) => void;
}

const HC = {
    card: 'rgba(255,255,255,0.84)',
    cardBorder: 'rgba(255,255,255,0.95)',
    text: '#151A2D',
    sub: '#9A8BB5',
    faint: '#B6A8CC',
    today: '#FF3048',
    sel: '#7E54C9',
    futureBorder: '#E7DCF0',
};

const LEVEL_COLOR: Record<HeatmapLevel, string> = {
    NONE: '#EFE3F0',
    LOW: '#FFD0DD',
    MID: '#FF9DBA',
    HIGH: '#FF3048',
    FUTURE: '#F4EEF7',
};

const WEEKDAYS = ['월', '화', '수', '목', '금', '토', '일'];
const CELL = 30;
const GAP = 6;

const mondayIndex = (iso: string) => {
    const d = new Date(`${iso}T00:00:00`).getDay();
    return (d + 6) % 7;
};

export default function GoalHeatmap({ heatmap, selectedDate, onSelectDate }: GoalHeatmapProps) {
    const todayStr = new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);

    const weeks = useMemo(() => {
        if (!heatmap || heatmap.days.length === 0) return [];
        const days = [...heatmap.days].sort((a, b) => a.date.localeCompare(b.date));
        const lead = mondayIndex(days[0].date);
        const cells: (GoalHeatmapDay | null)[] = [...Array(lead).fill(null), ...days];
        while (cells.length % 7 !== 0) cells.push(null);
        const rows: (GoalHeatmapDay | null)[][] = [];
        for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));
        return rows;
    }, [heatmap]);

    if (!heatmap || heatmap.days.length === 0) return null;

    return (
        <View style={styles.wrapper}>
            <View style={styles.headRow}>
                <View style={styles.titleRow}>
                    <View style={styles.dot} />
                    <Text style={styles.title}>체크인 히트맵</Text>
                </View>
                <Text style={styles.count}>{heatmap.completedDays} / {heatmap.totalDays}일 완료</Text>
            </View>

            <View style={styles.labelRow}>
                {WEEKDAYS.map((w) => (
                    <View key={w} style={styles.labelCell}><Text style={styles.labelText}>{w}</Text></View>
                ))}
            </View>

            {weeks.map((week, wi) => (
                <View key={`w-${wi}`} style={styles.weekRow}>
                    {week.map((day, di) => {
                        if (!day) return <View key={`e-${di}`} style={styles.cellEmpty} />;
                        const isToday = day.date === todayStr;
                        const isSelected = selectedDate === day.date;
                        return (
                            <Pressable
                                key={day.date}
                                onPress={() => onSelectDate?.(day)}
                                style={[
                                    styles.cell,
                                    { backgroundColor: LEVEL_COLOR[day.level] },
                                    day.future && !isToday && styles.cellFuture,
                                    isSelected && styles.cellSelected,
                                    isToday && !isSelected && styles.cellToday,
                                ]}
                            >
                                {isToday && (
                                    <Text style={[styles.todayText, { color: day.level === 'HIGH' ? '#fff' : HC.text }]}>오늘</Text>
                                )}
                            </Pressable>
                        );
                    })}
                </View>
            ))}

            <View style={styles.legendRow}>
                <Text style={styles.legendLabel}>적음</Text>
                {(['NONE', 'LOW', 'MID', 'HIGH'] as HeatmapLevel[]).map((lvl) => (
                    <View key={lvl} style={[styles.legendCell, { backgroundColor: LEVEL_COLOR[lvl] }]} />
                ))}
                <Text style={styles.legendLabel}>많음</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    wrapper: {
        backgroundColor: HC.card,
        borderWidth: 1,
        borderColor: HC.cardBorder,
        borderRadius: 20,
        padding: 15,
        marginBottom: 12,
    },
    headRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
    titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    dot: { width: 8, height: 8, borderRadius: 3, backgroundColor: HC.today },
    title: { fontSize: 13, fontFamily: 'Maru', color: HC.text },
    count: { fontSize: 11, color: HC.sub, fontFamily: 'Maru' },

    labelRow: { flexDirection: 'row', gap: GAP, marginBottom: GAP },
    labelCell: { width: CELL, alignItems: 'center' },
    labelText: { fontSize: 10, color: HC.faint, fontFamily: 'Maru' },

    weekRow: { flexDirection: 'row', gap: GAP, marginBottom: GAP },
    cell: { width: CELL, height: CELL, borderRadius: 7, alignItems: 'center', justifyContent: 'center' },
    cellEmpty: { width: CELL, height: CELL },
    cellFuture: { borderWidth: 1, borderColor: HC.futureBorder },
    cellSelected: { borderWidth: 2.5, borderColor: HC.sel },
    cellToday: { borderWidth: 2, borderColor: HC.text },
    todayText: { fontSize: 8, fontFamily: 'Maru', color: '#fff' },

    legendRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 13 },
    legendLabel: { fontSize: 10, color: HC.sub, fontFamily: 'Maru' },
    legendCell: { width: 13, height: 13, borderRadius: 3 },
});
