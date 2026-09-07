import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useSignup } from '@hooks/signup/useSignup';
import SignupForm from '@components/ui/signup/SignupForm';
import AuthScaffold from '@components/ui/auth/AuthScaffold';
import GlassView from '@components/common/GlassView';

export default function SignUpScreen() {
    const signup = useSignup();

    return (
        <View style={{ flex: 1 }}>
            <AuthScaffold
                logoHero
                showBack
                subtitle={'정보를 입력하고\n나만의 레이스를 시작해요!'}
            >
                <GlassView style={styles.card}>
                    <SignupForm
                        {...signup}
                        onSubmit={signup.handleSignup}
                        onShowDatePicker={() => signup.setShowDatePicker(true)}
                        onCloseDatePicker={() => signup.setShowDatePicker(false)}
                    />
                </GlassView>
            </AuthScaffold>
        </View>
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
