import React from 'react';
import {
    StyleProp,
    StyleSheet,
    Text,
    TextInput,
    TextInputProps,
    View,
    ViewStyle,
} from 'react-native';
import Animated, {
    interpolateColor,
    useAnimatedStyle,
    useSharedValue,
    withTiming,
} from 'react-native-reanimated';
import PixelIcon from '@components/pixel/PixelIcon';
import { useTheme } from '@/context/ThemeContext';

interface AuthInputProps extends TextInputProps {
    label: string;
    icon?: string;
    containerStyle?: StyleProp<ViewStyle>;
}

export default function AuthInput({ label, icon, containerStyle, onFocus, onBlur, ...rest }: AuthInputProps) {
    const { theme } = useTheme();
    const C = theme.colors;
    const f = useSharedValue(0);

    const idle = C.bg400;
    const focus = C.primaryGlow;
    const idleBorder = C.border200;

    const boxStyle = useAnimatedStyle(() => ({
        borderColor: interpolateColor(f.value, [0, 1], [idleBorder, C.primary]),
        backgroundColor: interpolateColor(f.value, [0, 1], [idle, focus]),
        transform: [{ scale: 0.995 + 0.01 * f.value }],
        shadowOpacity: 0.16 * f.value,
    }));

    return (
        <View style={[styles.wrap, containerStyle]}>
            <View style={styles.labelRow}>
                {icon ? <PixelIcon name={icon} size={14} tint={C.text300} /> : null}
                <Text style={[styles.label, { color: C.text300 }]}>{label}</Text>
            </View>
            <Animated.View style={[styles.box, boxStyle]}>
                <TextInput
                    style={[styles.input, { color: C.text100 }]}
                    placeholderTextColor={C.text500}
                    onFocus={(e) => { f.value = withTiming(1, { duration: 160 }); onFocus?.(e); }}
                    onBlur={(e) => { f.value = withTiming(0, { duration: 160 }); onBlur?.(e); }}
                    {...rest}
                />
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    wrap: { marginBottom: 14 },
    labelRow: { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 9, paddingLeft: 4 },
    label: { fontSize: 12, fontFamily: 'Mona', letterSpacing: 0.72 },
    box: {
        height: 52,
        borderRadius: 26,
        borderWidth: 1.5,
        paddingHorizontal: 18,
        justifyContent: 'center',
        shadowColor: '#FF3048',
        shadowOffset: { width: 0, height: 4 },
        shadowRadius: 10,
    },
    input: {
        fontSize: 12,
        fontFamily: 'Mona',
        padding: 0,
        height: '100%',
    },
});
