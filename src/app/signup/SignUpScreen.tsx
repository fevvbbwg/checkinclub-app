import React from 'react';
import {
    View, Text, TouchableOpacity,
    StyleSheet, StatusBar, Dimensions, Platform,
} from 'react-native';
import Animated, {
    useSharedValue, useAnimatedScrollHandler,
    useAnimatedStyle, interpolate, Extrapolation,
} from 'react-native-reanimated';
import { KeyboardAvoidingView } from 'react-native';
import { useSignup } from '@hooks/signup/useSignup';
import SignupForm from '@components/ui/signup/SignupForm';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Spacing, Radius } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';

const { height } = Dimensions.get('window');
const FORM_START = height * 0.35;

export default function SignUpScreen() {
    const signup = useSignup();
    const { theme, isDark, toggleTheme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    const scrollY = useSharedValue(0);
    const scrollHandler = useAnimatedScrollHandler((event) => {
        scrollY.value = event.contentOffset.y;
    });

    const logoAnimation = useAnimatedStyle(() => {
        const scale = interpolate(scrollY.value, [0, 150], [1, 0.5], Extrapolation.CLAMP);
        const opacity = interpolate(scrollY.value, [0, 100], [1, 0], Extrapolation.CLAMP);
        const ty = interpolate(scrollY.value, [0, 150], [0, -40], Extrapolation.CLAMP);
        return { transform: [{ scale }, { translateY: ty }], opacity };
    });

    const titleAnimation = useAnimatedStyle(() => {
        const opacity = interpolate(scrollY.value, [0, 120], [1, 0], Extrapolation.CLAMP);
        const ty = interpolate(scrollY.value, [0, 120], [0, -20], Extrapolation.CLAMP);
        return { opacity, transform: [{ translateY: ty }] };
    });

    const taglineAnimation = useAnimatedStyle(() => {
        const opacity = interpolate(scrollY.value, [0, 60], [1, 0], Extrapolation.CLAMP);
        return { opacity };
    });

    const formAnimation = useAnimatedStyle(() => {
        const borderRadius = interpolate(
            scrollY.value, [0, 120], [Radius.xxl, 0], Extrapolation.CLAMP,
        );
        return { borderTopLeftRadius: borderRadius, borderTopRightRadius: borderRadius };
    });

    return (
        <KeyboardAvoidingView
            style={[styles.container, { backgroundColor: C.bg100 }]}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

            <View style={[styles.glow, { backgroundColor: C.primaryGlow }]}>
                <Ionicons
                    name="flag-outline"
                    size={170}
                    color={C.primaryBorder}
                    style={styles.glowIcon}
                />
            </View>

            <TouchableOpacity
                style={[styles.themeBtn, {
                    backgroundColor: C.bg300,
                    borderColor: C.border100,
                }]}
                onPress={toggleTheme}
                activeOpacity={0.8}
            >
                <Ionicons
                    name={isDark ? 'sunny-outline' : 'moon-outline'}
                    size={20}
                    color={C.primaryBorder}
                />
            </TouchableOpacity>

            <View style={styles.logoArea} pointerEvents="none">

                <Animated.View style={[styles.logoRingWrapper, logoAnimation]}>
                    <View style={[styles.logoRing, { borderColor: C.primaryBorder }]}>
                        <View style={[
                            styles.logoCircle,
                            { backgroundColor: C.bg200, borderColor: C.primary },
                            theme.shadows.red,
                        ]}>
                            <Ionicons name="car-sport-outline" size={40} color={C.primary} />
                        </View>
                    </View>
                </Animated.View>

                <Animated.Text style={[S.h1, styles.appName, titleAnimation]}>
                    <Text style={S.textRed}>CHECK-IN</Text>{'\n'}
                    <Text style={{ color: C.text100 }}>CLUB</Text>
                </Animated.Text>

                <Animated.View style={taglineAnimation}>
                    <Text style={[S.body, { color: C.text300, lineHeight: 24 }]}>
                        레이서로 등록하고{'\n'}목표를 달려보세요!
                    </Text>
                </Animated.View>

            </View>

            <Animated.ScrollView
                onScroll={scrollHandler}
                scrollEventThrottle={16}
                showsVerticalScrollIndicator={false}
                bounces={false}
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
            >
                <View style={{ height: FORM_START }} />

                <Animated.View style={[
                    styles.formWrapper,
                    formAnimation,
                    { backgroundColor: C.bg300, borderColor: C.border100 },
                ]}>
                    <SignupForm
                        {...signup}
                        onSubmit={signup.handleSignup}
                        onShowDatePicker={() => signup.setShowDatePicker(true)}
                        onCloseDatePicker={() => signup.setShowDatePicker(false)}
                    />
                </Animated.View>

            </Animated.ScrollView>

        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    glow: {
        position: 'absolute',
        width: 300,
        height: 300,
        borderRadius: 150,
        top: -60,
        right: -80,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
    },
    glowIcon: {
        opacity: 0.5,
        transform: [{ rotate: '-15deg' }],
        marginTop: Spacing.xxl,
    },
    themeBtn: {
        position: 'absolute',
        top: Spacing.xxxl + Spacing.xl,
        right: Spacing.xxl,
        width: 50,
        height: 50,
        borderRadius: 30,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: Spacing.xxl,
        zIndex: 10,
    },
    logoArea: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: FORM_START,
        paddingHorizontal: Spacing.xxl,
        paddingTop: Spacing.xxxl + Spacing.xl,
        alignItems: 'flex-start',
        justifyContent: 'center',
        zIndex: 0,
    },
    logoRingWrapper: {
        marginBottom: Spacing.xl,
    },
    logoRing: {
        width: 80,
        height: 80,
        borderRadius: 40,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    logoCircle: {
        width: 64,
        height: 64,
        borderRadius: 32,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
    },
    appName: {
        letterSpacing: 1.5,
        marginBottom: Spacing.md,
        lineHeight: 38,
    },
    scrollContent: { flexGrow: 1 },
    formWrapper: {
        minHeight: height * 0.75,
        borderTopWidth: 1,
        borderLeftWidth: 1,
        borderRightWidth: 1,
        overflow: 'hidden',
    },
});