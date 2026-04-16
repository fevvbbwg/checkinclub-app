import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Radius, Spacing } from '@/constants/theme';
import { GoalHeatmapDay, GoalHeatmapResponse, HeatmapLevel } from '../../../types/goal';

interface GoalHeatmapProps {
    heatmap: GoalHeatmapResponse | null;
    selectedDate?: string | null;
    onSelectDate?: (day: GoalHeatmapDay) => void;
}

const CELL_SIZE = 14;
const CELL_GAP = 4;
const ROW_COUNT = 7;

function chunkIntoWeeks<T>(items: T[], size: number): T[][] {
    const result: T[][] = [];
    for (let i = 0; i < items.length; i += size) {
        result.push(items.slice(i, i + size));
    }
    return result;
}

export default function GoalHeatmap({
                                        heatmap,
                                        selectedDate,
                                        onSelectDate,
                                    }: GoalHeatmapProps) {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    if (!heatmap || heatmap.days.length === 0) {
        return null;
    }

    const weeks = chunkIntoWeeks(heatmap.days, ROW_COUNT);

    const getCellColor = (level: HeatmapLevel) => {
        switch (level) {
            case 'HIGH':
                return C.primary;
            case 'MID':
                return C.primaryBorder;
            case 'LOW':
                return C.primaryGlow;
            case 'FUTURE':
                return C.bg500;
            case 'NONE':
            default:
                return C.bg400;
        }
    };

    return (
        <View
            style={[
                styles.wrapper,
                { backgroundColor: C.bg300, borderColor: C.border100 },
                theme.shadows.card,
            ]}
        >
            <View style={[S.rowBetween, { marginBottom: Spacing.md }]}>
                <Text style={S.h5}>체크인 HEAT MAP</Text>
                <Text style={[S.caption, { color: C.text400 }]}>
                    {heatmap.completedDays} / {heatmap.totalDays}일
                </Text>
            </View>

            <View style={styles.gridRow}>
                {weeks.map((week, weekIndex) => (
                    <View key={`week-${weekIndex}`} style={styles.weekColumn}>
                        {week.map((day) => {
                            const isSelected = selectedDate === day.date;

                            return (
                                <Pressable
                                    key={day.date}
                                    onPress={() => onSelectDate?.(day)}
                                    style={[
                                        styles.cell,
                                        {
                                            backgroundColor: getCellColor(day.level),
                                            borderColor: isSelected
                                                ? C.text100
                                                : day.level === 'FUTURE'
                                                    ? C.border100
                                                    : 'transparent',
                                            transform: [{ scale: isSelected ? 1.08 : 1 }],
                                        },
                                    ]}
                                />
                            );
                        })}
                    </View>
                ))}
            </View>

            <View style={[S.rowBetween, { marginTop: Spacing.md }]}>
                <Text style={[S.caption, { color: C.text400 }]}>
                    {heatmap.startDate}
                </Text>
                <Text style={[S.caption, { color: C.text400 }]}>
                    {heatmap.endDate}
                </Text>
            </View>

            <View style={styles.legendRow}>
                <Text style={[S.caption, { color: C.text400, marginRight: Spacing.sm }]}>
                    적음
                </Text>

                {(['NONE', 'LOW', 'MID', 'HIGH'] as HeatmapLevel[]).map((level) => (
                    <View
                        key={level}
                        style={[
                            styles.legendCell,
                            { backgroundColor: getCellColor(level) },
                        ]}
                    />
                ))}

                <Text style={[S.caption, { color: C.text400, marginLeft: Spacing.sm }]}>
                    많음
                </Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    wrapper: {
        borderWidth: 1,
        borderRadius: Radius.xl,
        padding: Spacing.lg,
        marginBottom: Spacing.xl,
    },
    gridRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
    },
    weekColumn: {
        marginRight: CELL_GAP,
    },
    cell: {
        width: CELL_SIZE,
        height: CELL_SIZE,
        borderRadius: 4,
        marginBottom: CELL_GAP,
        borderWidth: 1.5,
    },
    legendRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: Spacing.md,
    },
    legendCell: {
        width: 12,
        height: 12,
        borderRadius: 3,
        marginRight: 4,
    },
});