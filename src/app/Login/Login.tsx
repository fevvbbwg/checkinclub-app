import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Dimensions, Alert } from 'react-native';
import { router } from 'expo-router';

const { width } = Dimensions.get('window');

export default function LoginScreen() {
    const [userId, setUserId] = useState('');
    const [password, setPassword] = useState('');

    const handleLogin = async () => {
        // 1. 빈 값 체크
        if (!userId || !password) {
            Alert.alert('알림', '아이디와 비밀번호를 모두 입력해주세요.');
            return;
        }

        // TODO: 백엔드 로그인 API 연동
        console.log('Login Data:', { userId, password });

        // 2. 로그인 성공 시 메인 화면으로 이동
        // (뒤로가기로 다시 로그인 화면에 오는 것을 막기 위해 replace 사용)
        router.replace('/Main/MainScreen');
    };

    return (
        <View style={styles.container}>
            {/* 상단 로고 및 타이틀 영역 */}
            <View style={styles.headerContainer}>
                <View style={styles.logoPlaceholder}>
                    <Text style={styles.logoPlaceholderText}>로고</Text>
                </View>

                <Text style={styles.title}>
                    CHECK-IN <Text style={styles.titleHighlight}>CLUB</Text>
                </Text>
            </View>

            {/* 입력 폼 영역 */}
            <View style={styles.inputContainer}>
                <TextInput
                    style={styles.input}
                    placeholder="아이디"
                    placeholderTextColor="#7A879E"
                    value={userId}
                    onChangeText={setUserId}
                    autoCapitalize="none"
                />
                <TextInput
                    style={styles.input}
                    placeholder="비밀번호"
                    placeholderTextColor="#7A879E"
                    secureTextEntry={true}
                    value={password}
                    onChangeText={setPassword}
                />
            </View>

            {/* 하단 링크 */}
            <View style={styles.footerLinkContainer}>
                <TouchableOpacity onPress={() => router.push('/Login/FindId')}>
                    <Text style={styles.footerLinkText}>아이디 찾기</Text>
                </TouchableOpacity>

                <Text style={styles.divider}>|</Text>

                <TouchableOpacity onPress={() => router.push('/Login/FindPassword')}>
                    <Text style={styles.footerLinkText}>비밀번호 찾기</Text>
                </TouchableOpacity>

                <Text style={styles.divider}>|</Text>

                <TouchableOpacity onPress={() => router.push('/Login/SignUp')}>
                    <Text style={styles.footerLinkText}>회원가입</Text>
                </TouchableOpacity>
            </View>

            {/* 로그인 버튼 (수정 완료!) */}
            <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
                <Text style={styles.loginButtonText}>로그인</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#11151C',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: width * 0.08,
    },
    headerContainer: {
        width: '100%',
        alignItems: 'center',
        marginBottom: 40,
    },
    logoPlaceholder: {
        width: 140,
        height: 140,
        backgroundColor: '#1A212D',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
        borderWidth: 1,
        borderColor: '#2A3441',
    },
    logoPlaceholderText: {
        color: '#7A879E',
        fontSize: 16,
        fontWeight: 'bold',
    },
    title: {
        color: '#FFFFFF',
        fontSize: 32,
        fontWeight: 'bold',
        letterSpacing: 1,
        textAlign: 'center',
    },
    titleHighlight: {
        color: '#E53935',
    },
    inputContainer: {
        width: '100%',
        marginBottom: 20,
    },
    input: {
        width: '100%',
        height: 55,
        backgroundColor: '#1A212D',
        borderColor: '#2A3441',
        borderWidth: 1,
        paddingHorizontal: 16,
        marginBottom: 16,
        color: '#FFFFFF',
        fontSize: 16,
        borderRadius: 8,
    },
    footerLinkContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%',
        marginBottom: 30,
    },
    footerLinkText: {
        color: '#A0AAB5',
        fontSize: 13,
        paddingHorizontal: 10,
    },
    divider: {
        color: '#2A3441',
        fontSize: 12,
    },
    loginButton: {
        width: '100%',
        height: 55,
        backgroundColor: '#E53935',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 8,
        marginBottom: 20,
    },
    loginButtonText: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: 'bold',
        letterSpacing: 1,
    },
});
