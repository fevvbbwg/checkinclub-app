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
import DateTimePicker from '@react-native-community/datetimepicker';

const { width } = Dimensions.get('window');

export default function SignupScreen() {
    // 상태 관리
    const [userId, setUserId] = useState('');
    const [password, setPassword] = useState('');
    const [passwordConfirm, setPasswordConfirm] = useState('');
    const [userName, setUserName] = useState('');
    const [phone, setPhone] = useState('');
    const [email, setEmail] = useState('');

    // 생년월일 관련 상태
    const [birthDate, setBirthDate] = useState(new Date());
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [birthDateString, setBirthDateString] = useState(''); // 화면에 보여줄 문자열

    const handleSignup = async () => {
        // 1. 빈 값 체크
        if (!userId || !password || !passwordConfirm || !userName || !phone || !email || !birthDateString) {
            Alert.alert('알림', '모든 항목을 빠짐없이 입력해주세요.');
            return;
        }

        // 2. 비밀번호 확인
        if (password !== passwordConfirm) {
            Alert.alert('알림', '비밀번호가 일치하지 않습니다.');
            return;
        }

        // 3. 전화번호 형식 체크 (숫자만 10~11자리)
        const phoneRegex = /^[0-9]{10,11}$/;
        if (!phoneRegex.test(phone)) {
            Alert.alert('알림', '올바른 전화번호를 입력해주세요. (- 제외)');
            return;
        }

        // 4. 이메일 형식 체크
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            Alert.alert('알림', '올바른 이메일 형식을 입력해주세요.');
            return;
        }

        // TODO: 백엔드 회원가입 API 연동
        console.log('Signup Data:', {
            userId, password, userName, phone, email, birthDate: birthDateString
        });

        // API 호출 성공 가정
        Alert.alert('환영합니다!', '회원가입이 정상적으로 완료되었습니다.', [
            { text: '확인', onPress: () => router.replace('/Login/Login') }
        ]);
    };

    const onChangeDate = (event: any, selectedDate?: Date) => {
        const currentDate = selectedDate || birthDate;
        // Android에서는 날짜 선택 후 창을 바로 닫아줍니다.
        if (Platform.OS === 'android') {
            setShowDatePicker(false);
        }
        setBirthDate(currentDate);

        // YYYY-MM-DD 형식으로 포맷팅
        const year = currentDate.getFullYear();
        const month = String(currentDate.getMonth() + 1).padStart(2, '0');
        const day = String(currentDate.getDate()).padStart(2, '0');
        setBirthDateString(`${year}-${month}-${day}`);
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 40 : 0}
        >
            <ScrollView
                contentContainerStyle={styles.scrollContainer}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled" // 키보드 밖 터치 시 키보드 닫힘
            >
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
                    <TextInput
                        style={styles.input}
                        placeholder="비밀번호 확인"
                        placeholderTextColor="#7A879E"
                        secureTextEntry={true}
                        value={passwordConfirm}
                        onChangeText={setPasswordConfirm}
                    />
                    <TextInput
                        style={styles.input}
                        placeholder="이름"
                        placeholderTextColor="#7A879E"
                        value={userName}
                        onChangeText={setUserName}
                    />
                    <TextInput
                        style={styles.input}
                        placeholder="전화번호 (- 없이 입력)"
                        placeholderTextColor="#7A879E"
                        keyboardType="phone-pad"
                        value={phone}
                        onChangeText={setPhone}
                    />
                    <TextInput
                        style={styles.input}
                        placeholder="이메일"
                        placeholderTextColor="#7A879E"
                        keyboardType="email-address"
                        value={email}
                        onChangeText={setEmail}
                        autoCapitalize="none"
                    />

                    {/* 생년월일 입력 캘린더 트리거 */}
                    <TouchableOpacity
                        style={styles.input}
                        onPress={() => setShowDatePicker(true)}
                        activeOpacity={0.8}
                    >
                        <Text style={{ color: birthDateString ? '#FFFFFF' : '#7A879E', fontSize: 16 }}>
                            {birthDateString ? birthDateString : '생년월일 선택'}
                        </Text>
                    </TouchableOpacity>

                    {showDatePicker && (
                        <DateTimePicker
                            value={birthDate}
                            mode="date"
                            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                            onChange={onChangeDate}
                            maximumDate={new Date()} // 미래 날짜 선택 방지
                        />
                    )}

                    {/* iOS 전용 확인 버튼 (spinner 모드일 때 필요) */}
                    {Platform.OS === 'ios' && showDatePicker && (
                        <TouchableOpacity
                            style={styles.iosDatePickerButton}
                            onPress={() => setShowDatePicker(false)}
                        >
                            <Text style={styles.iosDatePickerButtonText}>완료</Text>
                        </TouchableOpacity>
                    )}
                </View>

                {/* 하단 링크 */}
                <View style={styles.footerLinkContainer}>
                    <TouchableOpacity onPress={() => router.replace('/Login/Login')}>
                        <Text style={styles.footerLinkText}>
                            이미 계정이 있나요? <Text style={styles.linkHighlight}>로그인</Text>
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* 회원가입 버튼 */}
                <TouchableOpacity style={styles.signupButton} onPress={handleSignup}>
                    <Text style={styles.signupButtonText}>회원가입</Text>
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
        marginTop: 20,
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
        justifyContent: 'center',
    },
    iosDatePickerButton: {
        backgroundColor: '#2A3441',
        padding: 10,
        borderRadius: 8,
        alignItems: 'center',
        marginBottom: 16,
    },
    iosDatePickerButtonText: {
        color: '#FFFFFF',
        fontWeight: 'bold',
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
        fontSize: 14,
    },
    linkHighlight: {
        color: '#E53935',
        fontWeight: 'bold',
    },
    signupButton: {
        width: '100%',
        height: 55,
        backgroundColor: '#E53935',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 8,
        marginBottom: 20,
    },
    signupButtonText: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: 'bold',
        letterSpacing: 1,
    },
});
