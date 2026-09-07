import React, { useState } from 'react';
import {
    Alert,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import AuthScaffold from '@components/ui/auth/AuthScaffold';
import AuthInput from '@components/ui/auth/AuthInput';
import PressableScale from '@components/ui/auth/PressableScale';
import authService from '@services/authService';
import GlassView from '@components/common/GlassView';

export default function FindIdScreen() {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);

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

        try {
            const foundUsername = await authService.findId({ userName, phone });
            Alert.alert('아이디 찾기 성공', `회원님의 아이디는 [ ${foundUsername} ] 입니다.`, [
                { text: '로그인하기', onPress: () => router.replace('/login/LoginScreen') },
            ]);
        } catch (error: any) {
            const msg = error.response?.data?.message || '회원 정보를 찾을 수 없습니다.';
            Alert.alert('오류', msg);
        }
    };

    return (
        <AuthScaffold
            character="profile"
            discColor="#EFE6D3"
            title="아이디 찾기"
            subtitle={'가입 시 등록한 이름과\n전화번호를 입력해주세요.'}
            showBack
        >
            <GlassView style={styles.card}>
                <AuthInput
                    icon="profile"
                    label="이름"
                    placeholder="가입 시 등록한 이름"
                    value={userName}
                    onChangeText={setUserName}
                />

                <AuthInput
                    label="전화번호"
                    placeholder="- 없이 입력"
                    keyboardType="phone-pad"
                    value={phone}
                    onChangeText={setPhone}
                    containerStyle={{ marginBottom: 20 }}
                />

                <PressableScale style={[S.btnPrimary, theme.shadows.red]} onPress={handleFindId}>
                    <Text style={S.btnPrimaryText}>아이디 찾기</Text>
                </PressableScale>
            </GlassView>
        </AuthScaffold>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: 'rgba(255,255,255,0.24)',
        borderWidth: 1.5,
        borderColor: 'rgba(255,255,255,0.95)',
        borderRadius: 26,
        padding: 22,
        shadowColor: '#9A78AF',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.16,
        shadowRadius: 22,
        elevation: 4,
    },
});
