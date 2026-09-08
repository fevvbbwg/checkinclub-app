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
                    <Text style={[S.bodyS, S.textRed, { fontFamily: 'Mona' }]}>회원가입</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.dividerContainer}>
                <View style={[styles.dividerLine, { backgroundColor: C.border200 }]} />
                <Text style={[styles.dividerText, { color: C.text400 }]}>또는</Text>
                <View style={[styles.dividerLine, { backgroundColor: C.border200 }]} />
            </View>

            <PressableScale style={[styles.socialBtn, styles.kakaoBtn]} onPress={props.handleKakaoLogin}>
                <Ionicons name="chatbubble" size={18} color="#3A1D1D" style={styles.socialIcon} />
                <Text style={[styles.socialLabel, styles.kakaoBtnText]}>카카오로 시작하기</Text>
            </PressableScale>

            <PressableScale style={[styles.socialBtn, styles.googleBtn, { backgroundColor: C.bg300, borderColor: C.border100 }]} onPress={props.handleGoogleLogin}>
                <Ionicons name="logo-google" size={18} color={C.text100} style={styles.socialIcon} />
                <Text style={[styles.socialLabel, { color: C.text100 }]}>Google로 시작하기</Text>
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
        marginTop: 18,
    },
    linkSep: {
        width: 1,
        height: 11,
        marginHorizontal: 10,
        backgroundColor: 'rgba(120, 104, 78, 0.22)',
    },
    dividerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 22,
        marginBottom: 18,
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: 'rgba(120, 104, 78, 0.14)',
    },
    dividerText: {
        marginHorizontal: 12,
        fontSize: 12,
        fontFamily: 'Mona',
        letterSpacing: 0.72,
    },
    socialBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        height: 52,
        borderRadius: 26,
        marginBottom: 9,
    },
    socialIcon: {
        position: 'absolute',
        left: 20,
    },
    kakaoBtn: {
        backgroundColor: '#FEE500',
    },
    socialLabel: {
        fontSize: 12,
        fontFamily: 'Mona',
        letterSpacing: 0.6,
    },
    kakaoBtnText: {
        color: '#3A1D1D',
        fontSize: 12,
        fontFamily: 'Mona',
    },
    googleBtn: {
        borderWidth: 1.5,
    },
    googleBtnText: {
        color: '#3D4A68',
        fontSize: 12,
        fontFamily: 'Mona',
    },
});
