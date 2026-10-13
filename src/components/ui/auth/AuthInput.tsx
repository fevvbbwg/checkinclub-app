import React, { useState } from 'react';
import {
    StyleProp,
    StyleSheet,
    Text,
    TextInput,
    TextInputProps,
    View,
    ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { R4, T, V4 } from '@/constants/v4';

interface AuthInputProps extends TextInputProps {
    label: string;
    icon?: string;
    containerStyle?: StyleProp<ViewStyle>;
}

type IconName = React.ComponentProps<typeof Ionicons>['name'];

/** 예전 픽셀 아이콘 이름 → Ionicons. 호출부를 안 바꿔도 되게 이름을 옮겨 둔다 */
const ICON: Record<string, IconName> = {
    profile: 'person-outline',
    person: 'person-outline',
    lock: 'lock-closed-outline',
    key: 'key-outline',
    mail: 'mail-outline',
    email: 'mail-outline',
    phone: 'call-outline',
    cal: 'calendar-outline',
    pencil: 'create-outline',
};

/**
 * 계정 화면의 입력 칸. 평소엔 회색 알약이다가 입력 중에만 흰 바탕에 빨간 테두리로 떠오른다.
 * 비밀번호 칸엔 눈 버튼이 붙는다.
 */
export default function AuthInput({ label, icon, containerStyle, onFocus, onBlur, secureTextEntry, ...rest }: AuthInputProps) {
    const [focus, setFocus] = useState(false);
    const [hidden, setHidden] = useState(!!secureTextEntry);
    const name = icon ? ICON[icon] : undefined;

    return (
        <View style={[styles.wrap, containerStyle]}>
            <Text style={styles.label}>{label}</Text>
            <View style={[styles.box, focus && styles.boxFocus]}>
                {name && <Ionicons name={name} size={18} color={focus ? V4.red : V4.ink3} />}
                <TextInput
                    style={styles.input}
                    placeholderTextColor={V4.ink4}
                    secureTextEntry={hidden}
                    onFocus={(e) => { setFocus(true); onFocus?.(e); }}
                    onBlur={(e) => { setFocus(false); onBlur?.(e); }}
                    {...rest}
                />
                {secureTextEntry && (
                    <Ionicons
                        name={hidden ? 'eye-off-outline' : 'eye-outline'}
                        size={18}
                        color={V4.ink3}
                        onPress={() => setHidden((h) => !h)}
                        suppressHighlighting
                    />
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    wrap: { marginBottom: 14 },
    label: { ...T.small, color: V4.ink2, marginBottom: 8, marginLeft: 4 },
    box: {
        height: 54, borderRadius: R4.full, paddingHorizontal: 18,
        flexDirection: 'row', alignItems: 'center', gap: 10,
        backgroundColor: V4.surface, borderWidth: 1.5, borderColor: 'transparent',
    },
    boxFocus: { backgroundColor: V4.bg, borderColor: V4.red },
    input: { flex: 1, ...T.body, color: V4.ink, padding: 0, height: '100%' },
});
