import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { createStyles } from '@/constants/styles';
import { useTheme } from '@/context/ThemeContext';

export type FilterType = 'ALL' | 'EXECUTION' | 'MEASUREMENT';

interface CheckInFilterProps {
    filter: FilterType;
    onFilterChange: (filter: FilterType) => void;
}

export default function CheckInFilter({ filter, onFilterChange }: CheckInFilterProps) {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    const filters: { key: FilterType; label: string }[] = [
        { key: 'ALL', label: '전체' },
        { key: 'EXECUTION', label: '수행형' },
        { key: 'MEASUREMENT', label: '측정형' },
    ];

    return (
        <View style={styles.filterRow}>
            {filters.map((item) => {
                const isActive = filter === item.key;
                return (
                    <TouchableOpacity
                        key={item.key}
                        onPress={() => onFilterChange(item.key)}
                        style={[
                            styles.filterChip,
                            {
                                backgroundColor: isActive ? C.primaryGlow : C.bg400,
                                borderColor: isActive ? C.primaryBorder : C.border100,
                            },
                        ]}
                        activeOpacity={0.85}
                    >
                        <Text
                            style={[
                                S.caption,
                                {
                                    color: isActive ? C.primary : C.text300,
                                    fontWeight: '400',
                                },
                            ]}
                        >
                            {item.label}
                        </Text>
                    </TouchableOpacity>
                );
            })}
        </View>
    );
}

const styles = StyleSheet.create({
    filterRow: {
        flexDirection: 'row',
        marginBottom: 16,
    },
    filterChip: {
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 999,
        marginRight: 8,
        borderWidth: 1.5,
    },
});
