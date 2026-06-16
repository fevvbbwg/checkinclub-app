import React from 'react';
import {
    View, Text,
    TouchableOpacity, StyleSheet,
} from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Spacing } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import AuthInput from '@components/ui/auth/AuthInput';
import PressableScale from '@components/ui/auth/PressableScale';

export default function LoginForm(props: any) {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    return (
        <View style={styles.container}>
            <AuthInput
                icon="profile"
                label="아이디"
                placeholder="아이디를 입력하세요"
                value={props.userId}
                onChangeText={props.setUserId}
                autoCapitalize="none"
            />

            <AuthInput
                icon="lock"
                label="비밀번호"
                placeholder="비밀번호를 입력하세요"
                secureTextEntry
                value={props.password}
                onChangeText={props.setPassword}
                containerStyle={{ marginBottom: Spacing.xl }}
            />

            <PressableScale style={[S.btnPrimary, theme.shadows.red]} onPress={props.handleLogin}>
                <Text style={S.btnPrimaryText}>로그인</Text>
            </PressableScale>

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
                    <Text style={[S.bodyS, S.textRed, { fontFamily: 'SUIT-SemiBold' }]}>회원가입</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.dividerContainer}>
                <View style={[styles.dividerLine, { backgroundColor: C.border200 }]} />
                <Text style={[styles.dividerText, { color: C.text400 }]}>또는</Text>
                <View style={[styles.dividerLine, { backgroundColor: C.border200 }]} />
            </View>

            <PressableScale style={[styles.socialBtn, styles.kakaoBtn]} onPress={props.handleKakaoLogin}>
                <Ionicons name="chatbubble" size={18} color="#3A1D1D" style={styles.socialIcon} />
                <Text style={styles.kakaoBtnText}>카카오로 시작하기</Text>
            </PressableScale>

            <PressableScale style={[styles.socialBtn, styles.googleBtn, { borderColor: C.border200 }]} onPress={props.handleGoogleLogin}>
                <Ionicons name="logo-google" size={18} color="#4A3D63" style={styles.socialIcon} />
                <Text style={styles.googleBtnText}>Google로 시작하기</Text>
            </PressableScale>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        paddingTop: Spacing.sm,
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
        fontSize: 13,
        fontFamily: 'SUIT',
    },
    socialBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 14,
        borderRadius: 14,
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
        color: '#3A1D1D',
        fontSize: 15,
        fontFamily: 'SUIT-SemiBold',
    },
    googleBtn: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
    },
    googleBtnText: {
        color: '#4A3D63',
        fontSize: 15,
        fontFamily: 'SUIT-SemiBold',
    },
});
