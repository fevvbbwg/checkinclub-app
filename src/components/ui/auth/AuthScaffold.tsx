import React from 'react';
import { Dimensions, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { router } from 'expo-router';
import AuthMark from './AuthMark';
import Aura from '@components/v4/Aura';
import IconButton from '@components/v4/IconButton';
import { T, V4 } from '@/constants/v4';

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
 * 첫 화면(logoHero)은 체크가 그어지는 배지와 그 둘레를 도는 점, 나머지는 제목 옆에 작은 배지 하나.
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
            <Aura height={insets.top + (logoHero ? 400 : 300)} />
            <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
                <ScrollView
                    contentContainerStyle={[styles.scroll, { paddingTop: insets.top + (showBack ? 8 : 28) }]}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    {showBack && (
                        <IconButton icon="chevron-back" onPress={() => router.back()} style={styles.back} />
                    )}

                    {logoHero ? (
                        <Animated.View entering={FadeInUp.springify().damping(18)} style={styles.hero}>
                            <AuthMark hero size={Math.min(SW * 0.5, 200)} />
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
                            <AuthMark size={56} />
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
    root: { flex: 1, backgroundColor: V4.page },
    flex: { flex: 1 },
    scroll: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 48 },

    back: { alignSelf: 'flex-start', marginLeft: -8, marginBottom: 6 },

    hero: { alignItems: 'center', marginTop: 24, marginBottom: 30 },
    wordmark: { ...T.hero, color: V4.ink, marginTop: 18 },
    heroSub: { ...T.body, color: V4.ink2, textAlign: 'center', marginTop: 8 },

    head: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, marginBottom: 22 },
    title: { ...T.hero, color: V4.ink },
    sub: { ...T.body, color: V4.ink2, marginTop: 8 },

    footer: { ...T.caption, color: V4.ink4, textAlign: 'center', marginTop: 28 },
});
