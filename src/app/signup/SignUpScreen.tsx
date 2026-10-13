import React from 'react';
import { View } from 'react-native';
import { useSignup } from '@hooks/signup/useSignup';
import SignupForm from '@components/ui/signup/SignupForm';
import AuthScaffold from '@components/ui/auth/AuthScaffold';

export default function SignUpScreen() {
    const signup = useSignup();

    return (
        <View style={{ flex: 1 }}>
            {/* 칸이 많아 큰 로고 대신 제목 옆에 감독관을 작게 둔다 */}
            <AuthScaffold
                showBack
                title="회원가입"
                subtitle={'정보를 입력하고\n나만의 레이스를 시작해요!'}
            >
                <SignupForm
                    {...signup}
                    onSubmit={signup.handleSignup}
                    onShowDatePicker={() => signup.setShowDatePicker(true)}
                    onCloseDatePicker={() => signup.setShowDatePicker(false)}
                />
            </AuthScaffold>
        </View>
    );
}
