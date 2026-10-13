import React from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Supervisor from '@components/supervisor/Supervisor';
import { useSupervisor } from '@/context/SupervisorContext';
import Aura from '@components/v4/Aura';
import Press from '@components/v4/Press';
import { R4, T, V4 } from '@/constants/v4';

interface AuthScaffoldProps {
    /** 예전 픽셀 캐릭터 이름 — 지금은 감독관이 대신 나와서 쓰지 않는다 */
    character?: string;
    discColor?: string;
    title?: string;
    subtitle?: string;
    showBack?: boolean;
    logoHero?: boolean;
    heroArt?: React.ReactNode;
    footer?: boolean;
    children: React.ReactNode;
}

/**
 * 로그인 · 회원가입 · 계정 찾기의 공통 틀.
 * 첫 화면(logoHero)은 감독관이 크게 나와 맞이하고, 나머지는 작게 나와 제목 옆을 지킨다.
 */
export default function AuthScaffold({
    title,
    subtitle,
    showBack,
    logoHero,
    heroArt,
    footer,
    children,
}: AuthScaffoldProps) {
    const insets = useSafeAreaInsets();
    const { supervisor } = useSupervisor();

    return (
        <View style={styles.root}>
            <Aura height={insets.top + (logoHero ? 460 : 320)} />
            <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
                <ScrollView
                    contentContainerStyle={[styles.scroll, { paddingTop: insets.top + (showBack ? 8 : 28) }]}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    {showBack && (
                        <Press onPress={() => router.back()} scale={0.88} style={styles.back} hitSlop={8}>
                            <Ionicons name="chevron-back" size={22} color={V4.ink} />
                        </Press>
                    )}

                    {logoHero ? (
                        <Animated.View entering={FadeInUp.springify().damping(18)} style={styles.hero}>
                            <Supervisor config={supervisor} size={150} mood="happy" glow={0.8} />
                            <Text style={styles.wordmark}>
                                <Text style={{ color: V4.red }}>CheckIn</Text>Club
                            </Text>
                            {!!subtitle && <Text style={styles.heroSub}>{subtitle}</Text>}
                            {heroArt}
                        </Animated.View>
                    ) : (
                        <Animated.View entering={FadeInUp.springify().damping(18)} style={styles.head}>
                            <View style={styles.flex}>
                                {!!title && <Text style={styles.title}>{title}</Text>}
                                {!!subtitle && <Text style={styles.sub}>{subtitle}</Text>}
                            </View>
                            <Supervisor config={supervisor} size={92} glow={0.5} />
                        </Animated.View>
                    )}

                    <Animated.View entering={FadeInDown.delay(120).springify().damping(18)}>
                        {children}
                    </Animated.View>

                    {footer ? <Text style={styles.footer}>© CheckInClub. All rights reserved.</Text> : null}
                </ScrollView>
            </KeyboardAvoidingView>
        </View>
    );
}

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: V4.bg },
    flex: { flex: 1 },
    scroll: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 48 },

    back: {
        width: 40, height: 40, borderRadius: R4.full, marginLeft: -8, marginBottom: 6,
        alignItems: 'center', justifyContent: 'center',
        backgroundColor: 'rgba(255,255,255,0.7)',
        borderWidth: StyleSheet.hairlineWidth, borderColor: V4.line,
    },

    hero: { alignItems: 'center', marginBottom: 26 },
    wordmark: { ...T.hero, color: V4.ink, marginTop: 4 },
    heroSub: { ...T.body, color: V4.ink2, textAlign: 'center', marginTop: 8 },

    head: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, marginBottom: 22 },
    title: { ...T.hero, color: V4.ink },
    sub: { ...T.body, color: V4.ink2, marginTop: 8 },

    footer: { ...T.caption, color: V4.ink4, textAlign: 'center', marginTop: 28 },
});
