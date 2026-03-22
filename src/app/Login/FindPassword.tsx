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

export default function FindPasswordScreen() {
    const [userId, setUserId] = useState('');
    const [phone, setPhone] = useState('');

    const handleFindPassword = async () => {
        // 1. 유효성 검사
        if (!userId || !phone) {
            Alert.alert('알림', '아이디와 전화번호를 모두 입력해주세요.');
            return;
        }

        const phoneRegex = /^[0-9]{10,11}$/;
        if (!phoneRegex.test(phone)) {
            Alert.alert('알림', '올바른 전화번호를 입력해주세요. (- 제외)');
            return;
        }

        // TODO: 백엔드 비밀번호 찾기 API 연동
        // 예: const response = await api.post('/find-password', { userId, phone });
        console.log('Find Password Request:', { userId, phone });

        // 성공 가정 로직
        Alert.alert('안내', '입력하신 전화번호로 임시 비밀번호가 발송되었습니다.', [
            { text: '확인', onPress: () => router.replace('/Login/Login') }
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
                    <Text style={styles.title}>비밀번호 찾기</Text>
                    <Text style={styles.subtitle}>가입 시 등록한 아이디와 전화번호를 입력해주세요.</Text>
                </View>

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
                        placeholder="전화번호 (- 없이 입력)"
                        placeholderTextColor="#7A879E"
                        keyboardType="phone-pad"
                        value={phone}
                        onChangeText={setPhone}
                    />
                </View>

                <TouchableOpacity style={styles.submitButton} onPress={handleFindPassword}>
                    <Text style={styles.submitButtonText}>임시 비밀번호 발급</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
                    <Text style={styles.backButtonText}>로그인 화면으로 돌아가기</Text>
                </TouchableOpacity>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

// 아이디 찾기와 동일한 스타일을 하단에 추가했습니다!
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
        color: '#FFFFFF',
        fontSize: 16,
        borderRadius: 8,
    },
    submitButton: {
        width: '100%',
        height: 55,
        backgroundColor: '#E53935',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 8,
        marginBottom: 20,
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
