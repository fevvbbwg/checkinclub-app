import DateTimePicker from '@react-native-community/datetimepicker';
import React, { useState } from 'react';
import {
    View, Text, TextInput,
    TouchableOpacity, StyleSheet, Platform,
} from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Spacing } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';

export default function SignupForm(props: any) {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    const [focusedField, setFocusedField] = useState<string | null>(null);

    return (
        <View style={styles.container}>

            <Text style={[styles.title, { color: C.text200 }]}>REGISTER</Text>

            <View style={S.inputWrapper}>
                <Text style={S.inputLabel}>아이디</Text>
                <TextInput
                    style={[S.input, focusedField === 'id' && S.inputFocused]}
                    placeholder="사용할 아이디"
                    placeholderTextColor={C.text500}
                    value={props.userId}
                    onChangeText={props.setUserId}
                    onFocus={() => setFocusedField('id')}
                    onBlur={() => setFocusedField(null)}
                    autoCapitalize="none"
                />
            </View>

            <View style={S.inputWrapper}>
                <Text style={S.inputLabel}>비밀번호</Text>
                <TextInput
                    style={[S.input, focusedField === 'pw' && S.inputFocused]}
                    placeholder="8자 이상"
                    placeholderTextColor={C.text500}
                    secureTextEntry
                    value={props.password}
                    onChangeText={props.setPassword}
                    onFocus={() => setFocusedField('pw')}
                    onBlur={() => setFocusedField(null)}
                    textContentType="none"
                    autoComplete="off"
                />
            </View>

            <View style={S.inputWrapper}>
                <Text style={S.inputLabel}>비밀번호 확인</Text>
                <TextInput
                    style={[S.input, focusedField === 'pwc' && S.inputFocused]}
                    placeholder="비밀번호 재입력"
                    placeholderTextColor={C.text500}
                    secureTextEntry
                    value={props.passwordConfirm}
                    onChangeText={props.setPasswordConfirm}
                    onFocus={() => setFocusedField('pwc')}
                    onBlur={() => setFocusedField(null)}
                    textContentType="none"
                    autoComplete="off"
                />
            </View>

            <View style={styles.rowInputs}>
                <View style={[S.inputWrapper, { flex: 1, marginRight: Spacing.sm }]}>
                    <Text style={S.inputLabel}>이름</Text>
                    <TextInput
                        style={[S.input, focusedField === 'name' && S.inputFocused]}
                        placeholder="실명"
                        placeholderTextColor={C.text500}
                        value={props.userName}
                        onChangeText={props.setUserName}
                        onFocus={() => setFocusedField('name')}
                        onBlur={() => setFocusedField(null)}
                    />
                </View>
                <View style={[S.inputWrapper, { flex: 1.6 }]}>
                    <Text style={S.inputLabel}>전화번호</Text>
                    <TextInput
                        style={[S.input, focusedField === 'phone' && S.inputFocused]}
                        placeholder="010-0000-0000"
                        placeholderTextColor={C.text500}
                        value={props.phone}
                        onChangeText={props.setPhone}
                        onFocus={() => setFocusedField('phone')}
                        onBlur={() => setFocusedField(null)}
                        keyboardType="phone-pad"
                    />
                </View>
            </View>

            <View style={S.inputWrapper}>
                <Text style={S.inputLabel}>이메일</Text>
                <TextInput
                    style={[S.input, focusedField === 'email' && S.inputFocused]}
                    placeholder="example@email.com"
                    placeholderTextColor={C.text500}
                    value={props.email}
                    onChangeText={props.setEmail}
                    onFocus={() => setFocusedField('email')}
                    onBlur={() => setFocusedField(null)}
                    keyboardType="email-address"
                    autoCapitalize="none"
                />
            </View>

            <View style={S.inputWrapper}>
                <Text style={S.inputLabel}>생년월일</Text>
                <TouchableOpacity
                    style={[
                        S.input,
                        styles.datePicker,
                        { borderColor: C.border100 },
                    ]}
                    onPress={props.onShowDatePicker}
                >
                    <Text style={{
                        color: props.birthDateString ? C.text100 : C.text500,
                        fontSize: 15,
                    }}>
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

            <TouchableOpacity
                style={[S.btnPrimary, theme.shadows.red, { marginTop: Spacing.sm }]}
                onPress={props.onSubmit}
                activeOpacity={0.85}
            >
                <Text style={S.btnPrimaryText}>회원가입</Text>
            </TouchableOpacity>

            <TouchableOpacity
                style={styles.loginLink}
                onPress={props.moveToLogin}
            >
                <Text style={[S.bodyS, { color: C.text400 }]}>
                    이미 계정이 있나요?{'  '}
                    <Text style={[S.textRed, { fontWeight: '600' }]}>로그인</Text>
                </Text>
            </TouchableOpacity>

        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        paddingHorizontal: Spacing.xxl,
        paddingTop: Spacing.lg,
        paddingBottom: Spacing.huge,
    },
    title: {
        fontSize: 30,
        fontWeight: '600',
        alignSelf: 'center',
        marginTop: Spacing.xl,
        marginBottom: Spacing.xxl,
    },
    rowInputs: {
        flexDirection: 'row',
    },
    datePicker: {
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
        fontWeight: '600',
    },
    loginLink: {
        alignItems: 'center',
        marginTop: Spacing.xl,
    },
});