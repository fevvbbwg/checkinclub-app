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
import { useTheme } from '@/context/ThemeContext';
import GlassView from '@components/common/GlassView';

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

const HC = { red: '#FF3048', text: '#2B2520', sub: '#736A5F', faint: '#7E7568' };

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
    const C = useTheme().theme.colors;
    const float = useSharedValue(0);
    useEffect(() => {
        float.value = withRepeat(withTiming(1, { duration: 2600, easing: Easing.inOut(Easing.quad) }), -1, true);
    }, []);
    const floatStyle = useAnimatedStyle(() => ({ transform: [{ translateY: -4 * float.value }] }));

    return (
        <Animated.View entering={FadeInUp.duration(600)} style={styles.heroLogo}>
            <Animated.View style={[floatStyle, styles.logoBlock]}>
                <PixelIcon name="flag" size={52} tint={C.text100} />
                <Text style={[styles.wordmark, { color: C.text100 }]}><Text style={{ color: C.primary }}>CheckIn</Text>Club</Text>
                {subtitle ? <Text style={[styles.subtitle, { color: C.text300 }]}>{subtitle}</Text> : null}
            </Animated.View>
            {heroArt ? <View style={styles.heroArtWrap}>{heroArt}</View> : null}
        </Animated.View>
    );
}

function CharacterHero({ character, discColor, title, subtitle }: { character: string; discColor: string; title?: string; subtitle?: string }) {
    const C = useTheme().theme.colors;
    const bob = useSharedValue(0);
    useEffect(() => {
        bob.value = withRepeat(withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.quad) }), -1, true);
    }, []);
    const bobStyle = useAnimatedStyle(() => ({ transform: [{ translateY: -6 * bob.value }] }));

    return (
        <Animated.View entering={FadeInUp.duration(500)} style={styles.hero}>
            <View style={styles.logoRow}>
                <GlassView style={styles.logoFlag}><PixelIcon name="flag" size={24} tint={C.text100} /></GlassView>
                <Text style={[styles.logoText, { color: C.text100 }]}><Text style={{ color: C.primary }}>CheckIn</Text>Club</Text>
            </View>

            <View style={styles.charZone}>
                <Deco icon="star" size={14} position={{ top: 10, left: 30 }} delay={0} duration={1800} />
                <Deco icon="bolt" size={13} position={{ bottom: 14, right: 26 }} delay={400} duration={2000} />

                <Animated.View style={[styles.charDisc, { backgroundColor: discColor }, bobStyle]}>
                    <PixelIcon name={character} size={54} />
                </Animated.View>
            </View>

            {title ? <Text style={[styles.title, { color: C.text100 }]}>{title}</Text> : null}
            {subtitle ? <Text style={[styles.subtitle, { color: C.text300 }]}>{subtitle}</Text> : null}
        </Animated.View>
    );
}

export default function AuthScaffold({
    character = 'car',
    discColor = '#EFE6D3',
    title,
    subtitle,
    showBack,
    logoHero,
    heroArt,
    footer,
    children,
}: AuthScaffoldProps) {
    const C = useTheme().theme.colors;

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
                        <Ionicons name="chevron-back" size={18} color={C.primary} />
                        <Text style={[styles.backText, { color: C.primary }]}>돌아가기</Text>
                    </TouchableOpacity>
                )}

                {logoHero
                    ? <LogoHero subtitle={subtitle} heroArt={heroArt} />
                    : <CharacterHero character={character} discColor={discColor} title={title} subtitle={subtitle} />}

                <Animated.View entering={FadeInDown.delay(150).duration(500)}>
                    {children}
                </Animated.View>

                {footer ? (
                    <Text style={[styles.footer, { color: C.text500 }]}>© CheckInClub. All rights reserved.</Text>
                ) : null}
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    scroll: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 64, paddingBottom: 56 },
    back: { flexDirection: 'row', alignItems: 'center', gap: 2, marginBottom: 8 },
    backText: { fontSize: 12, fontFamily: 'Mona' },

    heroLogo: { alignItems: 'center', marginTop: 14, marginBottom: 18 },
    logoBlock: { alignItems: 'center', zIndex: 2 },
    wordmark: { fontSize: 36, fontFamily: 'Mona', letterSpacing: 0, marginTop: 8 },
    heroArtWrap: { alignItems: 'center', marginTop: -10, zIndex: 1 },
    footer: { textAlign: 'center', fontSize: 12, fontFamily: 'Mona', marginTop: 28 },

    hero: { alignItems: 'center', marginBottom: 24 },
    logoRow: { flexDirection: 'row', alignItems: 'center', gap: 9, marginBottom: 16 },
    logoFlag: { width: 38, height: 38, borderRadius: 18, backgroundColor: 'rgba(255, 255, 255, 0.24)', alignItems: 'center', justifyContent: 'center' },
    logoText: { fontSize: 24, fontFamily: 'Mona', letterSpacing: -0.4 },
    charZone: { width: 200, height: 120, alignItems: 'center', justifyContent: 'center', alignSelf: 'center' },
    deco: { position: 'absolute' },
    charDisc: { width: 92, height: 92, borderRadius: 46, alignItems: 'center', justifyContent: 'center' },
    title: { fontSize: 24, fontFamily: 'Mona', letterSpacing: -0.4, marginTop: 4 },

    subtitle: { fontSize: 12, textAlign: 'center', lineHeight: 18, marginTop: 10, fontFamily: 'Mona' },
});
