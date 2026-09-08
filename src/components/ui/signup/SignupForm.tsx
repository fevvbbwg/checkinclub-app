import DateTimePicker from '@react-native-community/datetimepicker';
import React from 'react';
import {
    View, Text,
    TouchableOpacity, StyleSheet, Platform,
} from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Spacing } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import PixelIcon from '@components/pixel/PixelIcon';
import AuthInput from '@components/ui/auth/AuthInput';
import PressableScale from '@components/ui/auth/PressableScale';

export default function SignupForm(props: any) {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    return (
        <View style={styles.container}>
            <AuthInput
                icon="profile"
                label="아이디"
                placeholder="사용할 아이디"
                value={props.userId}
                onChangeText={props.setUserId}
                autoCapitalize="none"
            />

            <AuthInput
                icon="lock"
                label="비밀번호"
                placeholder="8자 이상"
                secureTextEntry
                value={props.password}
                onChangeText={props.setPassword}
                textContentType="none"
                autoComplete="off"
            />

            <AuthInput
                icon="key"
                label="비밀번호 확인"
                placeholder="비밀번호 재입력"
                secureTextEntry
                value={props.passwordConfirm}
                onChangeText={props.setPasswordConfirm}
                textContentType="none"
                autoComplete="off"
            />

            <View style={styles.rowInputs}>
                <AuthInput
                    icon="profile"
                    label="이름"
                    placeholder="실명"
                    value={props.userName}
                    onChangeText={props.setUserName}
                    containerStyle={{ flex: 1, marginRight: Spacing.sm }}
                />
                <AuthInput
                    label="전화번호"
                    placeholder="010-0000-0000"
                    value={props.phone}
                    onChangeText={props.setPhone}
                    keyboardType="phone-pad"
                    containerStyle={{ flex: 1.6 }}
                />
            </View>

            <AuthInput
                icon="mail"
                label="이메일"
                placeholder="example@email.com"
                value={props.email}
                onChangeText={props.setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
            />

            <View style={styles.dateField}>
                <View style={styles.labelRow}>
                    <PixelIcon name="cal" size={14} />
                    <Text style={styles.label}>생년월일</Text>
                </View>
                <TouchableOpacity style={styles.dateBox} onPress={props.onShowDatePicker} activeOpacity={0.8}>
                    <Text style={{ color: props.birthDateString ? '#183472' : '#9AA5BD', fontSize: 12, fontFamily: 'Mona' }}>
                        {props.birthDateString || '날짜를 선택하세요'}
                    </Text>
                    <Ionicons name="calendar-outline" size={18} color={C.text400} />
                </TouchableOpacity>
            </View>

            {props.showDatePicker && (
                <DateTimePicker
                    value={props.birthDate}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={props.onChangeDate}
                />
            )}

            {Platform.OS === 'ios' && props.showDatePicker && (
                <TouchableOpacity
                    style={[styles.iosConfirmBtn, { backgroundColor: C.border100 }]}
                    onPress={props.onCloseDatePicker}
                >
                    <Text style={[styles.iosConfirmText, { color: C.text100 }]}>완료</Text>
                </TouchableOpacity>
            )}

            <PressableScale style={[S.btnPrimary, theme.shadows.red, { marginTop: Spacing.sm }]} onPress={props.onSubmit}>
                <Text style={S.btnPrimaryText}>회원가입</Text>
            </PressableScale>

            <TouchableOpacity style={styles.loginLink} onPress={props.moveToLogin}>
                <Text style={[S.bodyS, { color: C.text400 }]}>
                    이미 계정이 있나요?{'  '}
                    <Text style={[S.textRed, { fontFamily: 'Mona' }]}>로그인</Text>
                </Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        paddingTop: Spacing.sm,
    },
    rowInputs: {
        flexDirection: 'row',
    },
    dateField: { marginBottom: 16 },
    labelRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
    label: { fontSize: 12, fontFamily: 'Mona', color: '#6B7897' },
    dateBox: {
        height: 50,
        borderRadius: 18,
        borderWidth: 1.5,
        borderColor: 'rgba(255, 255, 255, 0.78)',
        backgroundColor: 'rgba(255, 255, 255, 0.24)',
        paddingHorizontal: 16,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    iosConfirmBtn: {
        borderRadius: 8,
        padding: Spacing.sm,
        alignItems: 'center',
        marginBottom: Spacing.lg,
    },
    iosConfirmText: {
        fontFamily: 'Mona',
    },
    loginLink: {
        alignItems: 'center',
        marginTop: Spacing.xl,
    },
});
