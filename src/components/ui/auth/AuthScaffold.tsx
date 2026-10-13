import React from 'react';
import { Dimensions, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import RaceHero from '@components/race/RaceHero';
import Kart from '@components/race/Kart';
import CheckerFlag from '@components/race/CheckerFlag';
import { RACERS } from '@components/supervisor/config';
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

const SW = Dimensions.get('window').width;

/**
 * 로그인 · 회원가입 · 계정 찾기의 공통 틀.
 * 아직 '내 감독관'이 없는 화면들이라 정해 둔 일반 레이서들이 나온다 —
 * 첫 화면(logoHero)은 카트 셋이 달리는 트랙, 나머지는 제목 옆에 카트 하나와 체커 깃발.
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
                            <RaceHero width={Math.min(SW - 32, 380)} />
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
                            <View style={styles.mini}>
                                <CheckerFlag size={34} style={styles.miniFlag} />
                                <Kart driver={RACERS[0]} width={104} />
                            </View>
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

    hero: { alignItems: 'center', marginBottom: 26, marginHorizontal: -8 },
    mini: { width: 110, alignItems: 'flex-end' },
    miniFlag: { position: 'absolute', right: -6, top: -10 },
    wordmark: { ...T.hero, color: V4.ink, marginTop: 4 },
    heroSub: { ...T.body, color: V4.ink2, textAlign: 'center', marginTop: 8 },

    head: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, marginBottom: 22 },
    title: { ...T.hero, color: V4.ink },
    sub: { ...T.body, color: V4.ink2, marginTop: 8 },

    footer: { ...T.caption, color: V4.ink4, textAlign: 'center', marginTop: 28 },
});
