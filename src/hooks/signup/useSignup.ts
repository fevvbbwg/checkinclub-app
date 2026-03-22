import { useState } from 'react';
import { Alert, Platform } from 'react-native';
import { router } from 'expo-router';

export const useSignup = () => {
    const [userId, setUserId] = useState('');
    const [password, setPassword] = useState('');
    const [passwordConfirm, setPasswordConfirm] = useState('');
    const [userName, setUserName] = useState('');
    const [phone, setPhone] = useState('');
    const [email, setEmail] = useState('');

    const [birthDate, setBirthDate] = useState(new Date());
    const [birthDateString, setBirthDateString] = useState('');
    const [showDatePicker, setShowDatePicker] = useState(false);

    const validate = () => {
        if (!userId || !password || !passwordConfirm || !userName || !phone || !email || !birthDateString) {
            Alert.alert('알림', '모든 항목을 입력해주세요.');
            return false;
        }

        if (password !== passwordConfirm) {
            Alert.alert('비밀번호 불일치');
            return false;
        }

        if (!/^[0-9]{10,11}$/.test(phone)) {
            Alert.alert('전화번호 형식 오류');
            return false;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            Alert.alert('이메일 형식 오류');
            return false;
        }

        return true;
    };

    const handleSignup = async () => {
        if (!validate()) return;

        try {
            console.log('signup:', {
                userId, password, userName, phone, email, birthDate: birthDateString
            });

            Alert.alert('회원가입 완료', '', [
                { text: '확인', onPress: () => router.replace('/') }
            ]);
        } catch {
            Alert.alert('회원가입 실패');
        }
    };

    const onChangeDate = (event: any, selectedDate?: Date) => {
        const current = selectedDate || birthDate;

        if (Platform.OS === 'android') {
            setShowDatePicker(false);
        }

        setBirthDate(current);

        const y = current.getFullYear();
        const m = String(current.getMonth() + 1).padStart(2, '0');
        const d = String(current.getDate()).padStart(2, '0');

        setBirthDateString(`${y}-${m}-${d}`);
    };

    return {
        userId, password, passwordConfirm, userName, phone, email,
        birthDateString, showDatePicker,

        setUserId, setPassword, setPasswordConfirm, setUserName, setPhone, setEmail,
        setShowDatePicker,

        handleSignup,
        onChangeDate,
        moveToLogin: () => router.replace('/'),
    };
};