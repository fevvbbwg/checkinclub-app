import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Dimensions,
    KeyboardAvoidingView,
    ScrollView,
    Platform,
    Alert
} from 'react-native';
import { router } from 'expo-router';

const { width } = Dimensions.get('window');

export default function FindIdScreen() {
    const [userName, setUserName] = useState('');
    const [phone, setPhone] = useState('');

    const handleFindId = async () => {
        if (!userName || !phone) {
            Alert.alert('알림', '이름과 전화번호를 모두 입력해주세요.');
            return;
        }

        const phoneRegex = /^[0-9]{10,11}$/;
        if (!phoneRegex.test(phone)) {
            Alert.alert('알림', '올바른 전화번호를 입력해주세요. (- 제외)');
            return;
        }

        // TODO: 백엔드 아이디 찾기 API 연동
        console.log('Find ID Request:', { userName, phone });

        Alert.alert('아이디 찾기 성공', '회원님의 아이디는 [ user123 ] 입니다.', [
            // 💡 파일명에 맞게 LoginScreen으로 경로 수정 완료!
            { text: '로그인하기', onPress: () => router.replace('/Login/LoginScreen') }
        ]);
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 40 : 0}
        >
            <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
                <View style={styles.headerContainer}>
                    <Text style={styles.title}>아이디 찾기</Text>
                    <Text style={styles.subtitle}>가입 시 등록한 이름과 전화번호를 입력해주세요.</Text>
                </View>

                <View style={styles.inputContainer}>
                    <TextInput
                        style={styles.input}
                        placeholder="이름"
                        placeholderTextColor="#7A879E"
                        value={userName}
                        onChangeText={setUserName}
                        // color="#FFFFFF" 속성 제거 (style로 이동)
                    />
                    <TextInput
                        style={styles.input}
                        placeholder="전화번호 (- 없이 입력)"
                        placeholderTextColor="#7A879E"
                        keyboardType="phone-pad"
                        value={phone}
                        onChangeText={setPhone}
                        // color="#FFFFFF" 속성 제거 (style로 이동)
                    />
                </View>

                <TouchableOpacity style={styles.submitButton} onPress={handleFindId}>
                    <Text style={styles.submitButtonText}>아이디 찾기</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
                    <Text style={styles.backButtonText}>로그인 화면으로 돌아가기</Text>
                </TouchableOpacity>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#11151C',
    },
    scrollContainer: {
        flexGrow: 1,
        justifyContent: 'center',
        paddingHorizontal: width * 0.08,
        paddingVertical: 40,
    },
    headerContainer: {
        width: '100%',
        alignItems: 'center',
        marginBottom: 40,
    },
    title: {
        color: '#FFFFFF',
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 10,
        textShadowColor: '#E53935',
        textShadowOffset: { width: 0, height: 0 },
        textShadowRadius: 8,
    },
    subtitle: {
        color: '#A0AAB5',
        fontSize: 14,
        textAlign: 'center',
        lineHeight: 20,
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
        fontSize: 16,
        borderRadius: 8,
        color: '#FFFFFF', // 💡 타이핑할 때 글자색이 하얗게 나오도록 이곳으로 이동 완료!
    },
    submitButton: {
        width: '100%',
        height: 55,
        backgroundColor: '#E53935',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 8,
        marginBottom: 20,
        ...Platform.select({
            ios: {
                shadowColor: '#E53935',
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: 0.8,
                shadowRadius: 10,
            },
            android: {
                elevation: 5,
            },
        }),
    },
    submitButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
    backButton: {
        alignItems: 'center',
        paddingVertical: 10,
    },
    backButtonText: {
        color: '#A0AAB5',
        fontSize: 14,
        textDecorationLine: 'underline',
    },
});
