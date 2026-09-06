import React from 'react';
import { Dimensions, View, StyleSheet } from 'react-native';
import AppLoadingScreen from '@components/common/AppLoadingScreen';
import { useLogin } from '@hooks/login/useLogin';
import LoginForm from '@components/ui/login/LoginForm';
import AuthScaffold from '@components/ui/auth/AuthScaffold';
import LoginHero from '@components/ui/auth/LoginHero';

const SW = Dimensions.get('window').width;

export default function LoginScreen() {
    const login = useLogin();

    return (
        <View style={{ flex: 1 }}>
            <AuthScaffold
                logoHero
                footer
                subtitle={'AI 감독관이 목표 달성까지\n함께 달려요!'}
                heroArt={<LoginHero width={Math.min(SW - 24, 380)} />}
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
