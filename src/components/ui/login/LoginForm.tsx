import React, { useState } from 'react';
import {
    View, Text, TextInput,
    TouchableOpacity, StyleSheet,
} from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Spacing } from '@/constants/theme';
import {Ionicons} from "@expo/vector-icons";

export default function LoginForm(props: any) {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    const [focusedField, setFocusedField] = useState<string | null>(null);

    return (
        <View style={styles.container}>

            <Text style={[styles.title, { color: C.text200 }]}>LOGIN</Text>

            <View style={S.inputWrapper}>
                <Text style={S.inputLabel}>아이디</Text>
                <TextInput
                    style={[S.input, focusedField === 'id' && S.inputFocused]}
                    placeholder="아이디를 입력하세요"
                    placeholderTextColor={C.text500}
                    value={props.userId}
                    onChangeText={props.setUserId}
                    onFocus={() => setFocusedField('id')}
                    onBlur={() => setFocusedField(null)}
                    autoCapitalize="none"
                />
            </View>

            <View style={[S.inputWrapper, { marginBottom: Spacing.xl }]}>
                <Text style={S.inputLabel}>비밀번호</Text>
                <TextInput
                    style={[S.input, focusedField === 'pw' && S.inputFocused]}
                    placeholder="비밀번호를 입력하세요"
                    placeholderTextColor={C.text500}
                    secureTextEntry
                    value={props.password}
                    onChangeText={props.setPassword}
                    onFocus={() => setFocusedField('pw')}
                    onBlur={() => setFocusedField(null)}
                />
            </View>

            <TouchableOpacity
                style={[S.btnPrimary, theme.shadows.red]}
                onPress={props.onSubmit}
                activeOpacity={0.85}
            >
                <Text style={S.btnPrimaryText}>로그인</Text>
            </TouchableOpacity>

            <View style={styles.linkRow}>
                <TouchableOpacity onPress={props.moveToFindId}>
                    <Text style={[S.bodyS, { color: C.text400 }]}>아이디 찾기</Text>
                </TouchableOpacity>
                <View style={[styles.linkSep, { backgroundColor: C.border200 }]} />
                <TouchableOpacity onPress={props.moveToFindPassword}>
                    <Text style={[S.bodyS, { color: C.text400 }]}>비밀번호 찾기</Text>
                </TouchableOpacity>
                <View style={[styles.linkSep, { backgroundColor: C.border200 }]} />
                <TouchableOpacity onPress={props.moveToSignUp}>
                    <Text style={[S.bodyS, S.textRed, { fontWeight: '600' }]}>
                        회원가입
                    </Text>
                </TouchableOpacity>
            </View>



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
    linkRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: Spacing.xl,
    },
    linkSep: {
        width: 1,
        height: 12,
        marginHorizontal: Spacing.sm,
    },

});