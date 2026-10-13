import React from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import Press from '@components/v4/Press';
import { R4, T, V4 } from '@/constants/v4';

export type FilterType = 'ALL' | 'EXECUTION' | 'MEASUREMENT';

interface CheckInFilterProps {
    filter: FilterType;
    onFilterChange: (filter: FilterType) => void;
}

const FILTERS: { key: FilterType; label: string }[] = [
    { key: 'ALL', label: '전체' },
    { key: 'EXECUTION', label: '수행형' },
    { key: 'MEASUREMENT', label: '측정형' },
];

/** 가로로 흐르는 알약 필터. 고른 칸만 검게 채운다 — 크루 · 알림 필터와 같은 규칙 */
export default function CheckInFilter({ filter, onFilterChange }: CheckInFilterProps) {
    return (
        <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.scroll}
            contentContainerStyle={styles.row}
        >
            {FILTERS.map((item) => {
                const on = filter === item.key;
                return (
                    <Press
                        key={item.key}
                        scale={0.92}
                        haptic="select"
                        onPress={() => onFilterChange(item.key)}
                        style={[styles.chip, on && styles.chipOn]}
                    >
                        <Text style={[styles.chipText, on && styles.chipTextOn]}>{item.label}</Text>
                    </Press>
                );
            })}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    scroll: { marginHorizontal: -20, flexGrow: 0 },
    row: { paddingHorizontal: 20, gap: 8 },
    chip: { paddingHorizontal: 16, paddingVertical: 9, borderRadius: R4.full, backgroundColor: V4.surface },
    chipOn: { backgroundColor: V4.ink },
    chipText: { ...T.small, color: V4.ink2 },
    chipTextOn: { fontFamily: 'Pretendard-SemiBold', color: V4.bg },
});
