import React from 'react';
import { View, StyleSheet } from 'react-native';
import AppLoadingScreen from '@components/common/AppLoadingScreen';
import { useLogin } from '@hooks/login/useLogin';
import LoginForm from '@components/ui/login/LoginForm';
import AuthScaffold from '@components/ui/auth/AuthScaffold';

export default function LoginScreen() {
    const login = useLogin();

    return (
        <View style={{ flex: 1 }}>
            <AuthScaffold
                logoHero
                subtitle={'AI 감독관이 목표 달성까지\n함께 달려요. 지금 출발해볼까요?'}
            >
                <View style={styles.card}>
                    <LoginForm {...login} onSubmit={login.handleLogin} />
                </View>
            </AuthScaffold>

            {login.transitioning && (
                <View style={StyleSheet.absoluteFill}>
                    <AppLoadingScreen />
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: 'rgba(255,255,255,0.86)',
        borderWidth: 1,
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
