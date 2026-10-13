import React, { useState } from 'react';
import { Alert } from 'react-native';
import { router } from 'expo-router';
import AuthScaffold from '@components/ui/auth/AuthScaffold';
import AuthInput from '@components/ui/auth/AuthInput';
import Button from '@components/v4/Button';
import authService from '@services/authService';

export default function FindPasswordScreen() {
    const [userId, setUserId] = useState('');
    const [phone, setPhone] = useState('');
    const [newPassword, setNewPassword] = useState('');

    const handleFindPassword = async () => {
        if (!userId || !phone || !newPassword) {
            Alert.alert('알림', '모든 정보를 입력해주세요.');
            return;
        }

        const phoneRegex = /^[0-9]{10,11}$/;
        if (!phoneRegex.test(phone)) {
            Alert.alert('알림', '올바른 전화번호를 입력해주세요. (- 제외)');
            return;
        }

        try {
            const result = await authService.resetPassword({ userId, phone, newPassword });
            if (result) {
                Alert.alert('재설정 완료', '비밀번호가 성공적으로 변경되었습니다.', [
                    { text: '확인', onPress: () => router.replace('/login/LoginScreen') },
                ]);
            }
        } catch (error: any) {
            const msg = error.response?.data?.message || '정보가 일치하지 않습니다.';
            Alert.alert('오류', msg);
        }
    };

    return (
        <AuthScaffold
            title="비밀번호 재설정"
            subtitle={'아이디와 전화번호 확인 후\n새 비밀번호를 설정해주세요.'}
            showBack
        >
            <AuthInput
                icon="profile"
                label="아이디"
                placeholder="가입 시 사용한 아이디"
                value={userId}
                onChangeText={setUserId}
                autoCapitalize="none"
            />

            <AuthInput
                icon="phone"
                label="전화번호"
                placeholder="- 없이 입력"
                keyboardType="phone-pad"
                value={phone}
                onChangeText={setPhone}
            />

            <AuthInput
                icon="lock"
                label="새 비밀번호"
                placeholder="변경할 새 비밀번호"
                secureTextEntry
                value={newPassword}
                onChangeText={setNewPassword}
                containerStyle={{ marginBottom: 20 }}
            />

            <Button label="비밀번호 변경하기" onPress={handleFindPassword} />
        </AuthScaffold>
    );
}
