import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View, ViewStyle } from 'react-native';
import PixelIcon from '@components/pixel/PixelIcon';
import { R, Type, V3, V3Shadow } from '@/constants/v3';

interface PillButtonProps {
    label: string;
    onPress?: () => void;
    /** 왼쪽 픽셀 아이콘 이름. null 이면 아이콘 없음 */
    icon?: string | null;
    variant?: 'red' | 'navy' | 'ghost';
    disabled?: boolean;
    loading?: boolean;
    style?: ViewStyle | ViewStyle[];
}

export default function PillButton({
    label,
    onPress,
    icon = 'flag',
    variant = 'red',
    disabled,
    loading,
    style,
}: PillButtonProps) {
    const bg = variant === 'red' ? V3.red : variant === 'navy' ? V3.navy700 : V3.card;
    const fg = variant === 'ghost' ? V3.ink2 : V3.onNavy;
    const off = disabled || loading;

    return (
        <TouchableOpacity
            activeOpacity={0.88}
            onPress={off ? undefined : onPress}
            style={[
                styles.btn,
                { backgroundColor: bg },
                variant === 'red' && V3Shadow.red,
                variant === 'ghost' && styles.ghost,
                off && styles.off,
                style as ViewStyle,
            ]}
        >
            {loading ? (
                <ActivityIndicator color={fg} />
            ) : (
                <View style={styles.row}>
                    {icon ? <PixelIcon name={icon} size={15} tint={fg} /> : null}
                    <Text style={[styles.label, { color: fg }]}>{label}</Text>
                </View>
            )}
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    btn: {
        height: 54,
        borderRadius: R.card,
        alignItems: 'center',
        justifyContent: 'center',
    },
    ghost: { borderWidth: 1, borderColor: V3.line },
    off: { opacity: 0.45 },
    row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    label: { ...Type.btn },
});
