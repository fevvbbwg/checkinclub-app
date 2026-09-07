import React from 'react';
import { Dimensions, View, StyleSheet } from 'react-native';
import AppLoadingScreen from '@components/common/AppLoadingScreen';
import { useLogin } from '@hooks/login/useLogin';
import LoginForm from '@components/ui/login/LoginForm';
import AuthScaffold from '@components/ui/auth/AuthScaffold';
import LoginHero from '@components/ui/auth/LoginHero';
import GlassView from '@components/common/GlassView';
import { useTheme } from '@/context/ThemeContext';

const SW = Dimensions.get('window').width;

export default function LoginScreen() {
    const login = useLogin();
    const C = useTheme().theme.colors;

    return (
        <View style={{ flex: 1 }}>
            <AuthScaffold
                logoHero
                footer
                subtitle={'AI 감독관이 목표 달성까지\n함께 달려요!'}
                heroArt={<LoginHero width={Math.min(SW - 24, 380)} />}
            >
                <GlassView style={[styles.card, { backgroundColor: C.bg300, borderColor: C.border100 }]}>
                    <LoginForm {...login} onSubmit={login.handleLogin} />
                </GlassView>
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
        borderWidth: 1.5,
        borderRadius: 26,
        padding: 22,
        shadowColor: '#6E5F45',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.16,
        shadowRadius: 22,
        elevation: 4,
    },
});
