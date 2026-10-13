import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AuthInput from '@components/ui/auth/AuthInput';
import Button from '@components/v4/Button';
import Press from '@components/v4/Press';
import { R4, T, V4 } from '@/constants/v4';

export default function LoginForm(props: any) {
    return (
        <View>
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
                containerStyle={styles.lastInput}
            />

            <Button label="로그인" onPress={props.handleLogin} />

            <View style={styles.linkRow}>
                <Press scale={0.94} haptic="none" onPress={props.moveToFindId}>
                    <Text style={styles.link}>아이디 찾기</Text>
                </Press>
                <View style={styles.linkSep} />
                <Press scale={0.94} haptic="none" onPress={props.moveToFindPassword}>
                    <Text style={styles.link}>비밀번호 찾기</Text>
                </Press>
                <View style={styles.linkSep} />
                <Press scale={0.94} haptic="none" onPress={props.moveToSignUp}>
                    <Text style={[styles.link, styles.linkRed]}>회원가입</Text>
                </Press>
            </View>

            <View style={styles.divider}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>또는</Text>
                <View style={styles.dividerLine} />
            </View>

            {/* 소셜 버튼은 각 서비스의 색을 지킨다 — 카카오 노랑은 바꾸면 못 알아본다 */}
            <Press scale={0.97} onPress={props.handleKakaoLogin} style={[styles.social, styles.kakao]}>
                <Ionicons name="chatbubble" size={18} color="#191600" style={styles.socialIcon} />
                <Text style={[styles.socialLabel, { color: '#191600' }]}>카카오로 시작하기</Text>
            </Press>

            <Press scale={0.97} onPress={props.handleGoogleLogin} style={[styles.social, styles.google]}>
                <Ionicons name="logo-google" size={18} color={V4.ink} style={styles.socialIcon} />
                <Text style={styles.socialLabel}>Google로 시작하기</Text>
            </Press>
        </View>
    );
}

const styles = StyleSheet.create({
    lastInput: { marginBottom: 22 },

    linkRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 18 },
    link: { ...T.small, color: V4.ink3, paddingVertical: 4 },
    linkRed: { fontFamily: 'WantedSans-SemiBold', color: V4.red },
    linkSep: { width: 1, height: 11, marginHorizontal: 12, backgroundColor: V4.line },

    divider: { flexDirection: 'row', alignItems: 'center', marginTop: 22, marginBottom: 16 },
    dividerLine: { flex: 1, height: StyleSheet.hairlineWidth, backgroundColor: V4.line },
    dividerText: { ...T.caption, color: V4.ink4, marginHorizontal: 12 },

    social: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        height: 54, borderRadius: R4.full, marginBottom: 10,
    },
    socialIcon: { position: 'absolute', left: 22 },
    kakao: { backgroundColor: '#FEE500' },
    google: { backgroundColor: V4.bg, borderWidth: 1, borderColor: V4.line },
    socialLabel: { ...T.btn, fontSize: 15, color: V4.ink },
});
