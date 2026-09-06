import React, { useEffect } from 'react';
import {
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    ViewStyle,
} from 'react-native';
import Animated, {
    Easing,
    FadeInDown,
    FadeInUp,
    useAnimatedStyle,
    useSharedValue,
    withDelay,
    withRepeat,
    withTiming,
} from 'react-native-reanimated';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import PixelIcon from '@components/pixel/PixelIcon';

interface AuthScaffoldProps {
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

const HC = { red: '#FF3048', text: '#151A2D', sub: '#6F7588', faint: '#9A8BB5' };

function Deco({ icon, size, position, delay = 0, duration = 1700 }: { icon: string; size: number; position: ViewStyle; delay?: number; duration?: number }) {
    const v = useSharedValue(0);
    useEffect(() => {
        v.value = withDelay(delay, withRepeat(withTiming(1, { duration, easing: Easing.inOut(Easing.quad) }), -1, true));
    }, []);
    const st = useAnimatedStyle(() => ({
        transform: [{ translateY: -5 * v.value }, { scale: 0.85 + 0.2 * v.value }],
        opacity: 0.4 + 0.4 * v.value,
    }));
    return (
        <Animated.View style={[styles.deco, position, st]} pointerEvents="none">
            <PixelIcon name={icon} size={size} />
        </Animated.View>
    );
}

function LogoHero({ subtitle, heroArt }: { subtitle?: string; heroArt?: React.ReactNode }) {
    const float = useSharedValue(0);
    useEffect(() => {
        float.value = withRepeat(withTiming(1, { duration: 2600, easing: Easing.inOut(Easing.quad) }), -1, true);
    }, []);
    const floatStyle = useAnimatedStyle(() => ({ transform: [{ translateY: -4 * float.value }] }));

    return (
        <Animated.View entering={FadeInUp.duration(600)} style={styles.heroLogo}>
            <Animated.View style={[floatStyle, styles.logoBlock]}>
                <PixelIcon name="flag" size={52} />
                <Text style={styles.wordmark}>CheckIn<Text style={{ color: HC.red }}>Club</Text></Text>
                {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
            </Animated.View>
            {heroArt ? <View style={styles.heroArtWrap}>{heroArt}</View> : null}
        </Animated.View>
    );
}

function CharacterHero({ character, discColor, title, subtitle }: { character: string; discColor: string; title?: string; subtitle?: string }) {
    const bob = useSharedValue(0);
    useEffect(() => {
        bob.value = withRepeat(withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.quad) }), -1, true);
    }, []);
    const bobStyle = useAnimatedStyle(() => ({ transform: [{ translateY: -6 * bob.value }] }));

    return (
        <Animated.View entering={FadeInUp.duration(500)} style={styles.hero}>
            <View style={styles.logoRow}>
                <View style={styles.logoFlag}><PixelIcon name="flag" size={24} /></View>
                <Text style={styles.logoText}>CheckIn<Text style={{ color: HC.red }}>Club</Text></Text>
            </View>

            <View style={styles.charZone}>
                <Deco icon="star" size={14} position={{ top: 10, left: 30 }} delay={0} duration={1800} />
                <Deco icon="bolt" size={13} position={{ bottom: 14, right: 26 }} delay={400} duration={2000} />

                <Animated.View style={[styles.charDisc, { backgroundColor: discColor }, bobStyle]}>
                    <PixelIcon name={character} size={54} />
                </Animated.View>
            </View>

            {title ? <Text style={styles.title}>{title}</Text> : null}
            {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </Animated.View>
    );
}

export default function AuthScaffold({
    character = 'car',
    discColor = '#ECE4FF',
    title,
    subtitle,
    showBack,
    logoHero,
    heroArt,
    footer,
    children,
}: AuthScaffoldProps) {
    return (
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <ScrollView
                contentContainerStyle={styles.scroll}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                bounces={false}
            >
                {showBack && (
                    <TouchableOpacity style={styles.back} onPress={() => router.back()} activeOpacity={0.7}>
                        <Ionicons name="chevron-back" size={18} color={HC.red} />
                        <Text style={styles.backText}>돌아가기</Text>
                    </TouchableOpacity>
                )}

                {logoHero
                    ? <LogoHero subtitle={subtitle} heroArt={heroArt} />
                    : <CharacterHero character={character} discColor={discColor} title={title} subtitle={subtitle} />}

                <Animated.View entering={FadeInDown.delay(150).duration(500)}>
                    {children}
                </Animated.View>

                {footer ? (
                    <Text style={styles.footer}>© CheckInClub. All rights reserved.</Text>
                ) : null}
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    scroll: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 64, paddingBottom: 56 },
    back: { flexDirection: 'row', alignItems: 'center', gap: 2, marginBottom: 8 },
    backText: { fontSize: 13, color: HC.red, fontFamily: 'Maru' },

    heroLogo: { alignItems: 'center', marginTop: 14, marginBottom: 18 },
    logoBlock: { alignItems: 'center', zIndex: 2 },
    wordmark: { fontSize: 34, fontFamily: 'Maru', color: HC.text, letterSpacing: 0, marginTop: 8 },
    heroArtWrap: { alignItems: 'center', marginTop: -10, zIndex: 1 },
    footer: { textAlign: 'center', fontSize: 12, color: HC.faint, fontFamily: 'Maru', marginTop: 28 },

    hero: { alignItems: 'center', marginBottom: 24 },
    logoRow: { flexDirection: 'row', alignItems: 'center', gap: 9, marginBottom: 16 },
    logoFlag: { width: 38, height: 38, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.8)', alignItems: 'center', justifyContent: 'center' },
    logoText: { fontSize: 22, fontFamily: 'Maru', color: HC.text, letterSpacing: -0.4 },
    charZone: { width: 200, height: 120, alignItems: 'center', justifyContent: 'center', alignSelf: 'center' },
    deco: { position: 'absolute' },
    charDisc: { width: 92, height: 92, borderRadius: 46, alignItems: 'center', justifyContent: 'center' },
    title: { fontSize: 21, fontFamily: 'Pretendard-SemiBold', color: HC.text, letterSpacing: -0.4, marginTop: 4 },

    subtitle: { fontSize: 14, color: HC.sub, textAlign: 'center', lineHeight: 22, marginTop: 10, fontFamily: 'Maru' },
});
