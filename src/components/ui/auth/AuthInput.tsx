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

interface AuthInputProps extends TextInputProps {
    label: string;
    icon?: string;
    containerStyle?: StyleProp<ViewStyle>;
}

export default function AuthInput({ label, icon, containerStyle, onFocus, onBlur, ...rest }: AuthInputProps) {
    const f = useSharedValue(0);

    const boxStyle = useAnimatedStyle(() => ({
        borderColor: interpolateColor(f.value, [0, 1], ['#E7DCF0', '#FF3048']),
        backgroundColor: interpolateColor(f.value, [0, 1], ['#FBF4FA', 'rgba(255,228,233,0.7)']),
        transform: [{ scale: 0.995 + 0.01 * f.value }],
        shadowOpacity: 0.16 * f.value,
    }));

    return (
        <View style={[styles.wrap, containerStyle]}>
            <View style={styles.labelRow}>
                {icon ? <PixelIcon name={icon} size={14} /> : null}
                <Text style={styles.label}>{label}</Text>
            </View>
            <Animated.View style={[styles.box, boxStyle]}>
                <TextInput
                    style={styles.input}
                    placeholderTextColor="#C4B8D4"
                    onFocus={(e) => { f.value = withTiming(1, { duration: 160 }); onFocus?.(e); }}
                    onBlur={(e) => { f.value = withTiming(0, { duration: 160 }); onBlur?.(e); }}
                    {...rest}
                />
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    wrap: { marginBottom: 16 },
    labelRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
    label: { fontSize: 12, fontFamily: 'SUIT-SemiBold', color: '#6F7588' },
    box: {
        height: 50,
        borderRadius: 14,
        borderWidth: 1.5,
        paddingHorizontal: 16,
        justifyContent: 'center',
        shadowColor: '#FF3048',
        shadowOffset: { width: 0, height: 4 },
        shadowRadius: 10,
    },
    input: {
        fontSize: 15,
        color: '#151A2D',
        fontFamily: 'SUIT',
        padding: 0,
        height: '100%',
    },
});
