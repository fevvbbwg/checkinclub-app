import React, { useState } from 'react';
import {
    View, Text, TextInput,
    TouchableOpacity, StyleSheet,
} from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Spacing } from '@/constants/theme';
import { Ionicons } from "@expo/vector-icons";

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
                onPress={props.handleLogin}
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

            {/* 🔥 소셜 로그인 구분선 추가 */}
            <View style={styles.dividerContainer}>
                <View style={[styles.dividerLine, { backgroundColor: C.border200 }]} />
                <Text style={[styles.dividerText, { color: C.text400 }]}>또는</Text>
                <View style={[styles.dividerLine, { backgroundColor: C.border200 }]} />
            </View>

            {/* 🔥 카카오 로그인 버튼 */}
            <TouchableOpacity
                style={[styles.socialBtn, styles.kakaoBtn]}
                onPress={props.handleKakaoLogin}
                activeOpacity={0.85}
            >
                {/* 카카오 아이콘 (필요시 커스텀 이미지로 교체 가능) */}
                <Ionicons name="chatbubble" size={18} color="#000000" style={styles.socialIcon} />
                <Text style={styles.kakaoBtnText}>카카오로 시작하기</Text>
            </TouchableOpacity>

            {/* 🔥 구글 로그인 버튼 */}
            <TouchableOpacity
                style={[styles.socialBtn, styles.googleBtn, { borderColor: C.border200 }]}
                onPress={props.handleGoogleLogin}
                activeOpacity={0.85}
            >
                <Ionicons name="logo-google" size={18} color="#000000" style={styles.socialIcon} />
                <Text style={styles.googleBtnText}>Google로 시작하기</Text>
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

    dividerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: Spacing.xl,
    },
    dividerLine: {
        flex: 1,
        height: 1,
    },
    dividerText: {
        marginHorizontal: 10,
        fontSize: 14,
    },
    socialBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 14,
        borderRadius: 8,
        marginBottom: Spacing.sm,
    },
    socialIcon: {
        position: 'absolute',
        left: 20,
    },
    kakaoBtn: {
        backgroundColor: '#FEE500',
    },
    kakaoBtnText: {
        color: '#000000',
        fontSize: 16,
        fontWeight: '600',
    },
    googleBtn: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
    },
    googleBtnText: {
        color: '#000000',
        fontSize: 16,
        fontWeight: '600',
    },
});
