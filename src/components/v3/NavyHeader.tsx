import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Logo from './Logo';
import { Gap, R, Type, V3, V3Layout } from '@/constants/v3';

interface NavyHeaderProps {
    /** 로고 줄 위/아래의 작은 라벨 — 날짜, 섹션명 */
    eyebrow?: string;
    title?: string;
    subtitle?: string;
    /** 큰 히어로 제목(홈) vs 일반 화면 제목 */
    large?: boolean;
    onBack?: () => void;
    showBack?: boolean;
    showBell?: boolean;
    bellDot?: boolean;
    /** 제목 오른쪽 슬롯 — 캐릭터 · 말풍선 */
    right?: React.ReactNode;
    children?: React.ReactNode;
}

/**
 * 화면 상단 네이비 밴드. 가로 꽉 차고 아래 두 모서리만 둥글다.
 * v3 에서 모든 화면이 이 헤더로 시작한다.
 */
export default function NavyHeader({
    eyebrow,
    title,
    subtitle,
    large = false,
    onBack,
    showBack = false,
    showBell = true,
    bellDot = true,
    right,
    children,
}: NavyHeaderProps) {
    const insets = useSafeAreaInsets();

    const back = onBack ?? (() =>
        router.canGoBack() ? router.back() : router.replace('/main/MainScreen' as any));

    return (
        <View style={[styles.band, { paddingTop: insets.top + 10 }]}>
            <View style={styles.topRow}>
                <View style={styles.side}>
                    {showBack && (
                        <TouchableOpacity onPress={back} hitSlop={12} activeOpacity={0.7}>
                            <Ionicons name="chevron-back" size={24} color={V3.onNavy} />
                        </TouchableOpacity>
                    )}
                </View>

                <Logo size={22} />

                <View style={[styles.side, styles.sideRight]}>
                    {showBell && (
                        <TouchableOpacity
                            onPress={() => router.push('/notification/NotificationScreen' as any)}
                            hitSlop={12}
                            activeOpacity={0.7}
                        >
                            <Ionicons name="notifications-outline" size={23} color={V3.onNavy} />
                            {bellDot && <View style={styles.dot} />}
                        </TouchableOpacity>
                    )}
                </View>
            </View>

            <View style={styles.body}>
                <View style={styles.textCol}>
                    {!!eyebrow && <Text style={styles.eyebrow}>{eyebrow}</Text>}
                    {!!title && (
                        <Text
                            style={[large ? styles.display : styles.title, !!eyebrow && { marginTop: 6 }]}
                            numberOfLines={2}
                        >
                            {title}
                        </Text>
                    )}
                    {!!subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
                </View>
                {right}
            </View>

            {children}
        </View>
    );
}

const styles = StyleSheet.create({
    band: {
        backgroundColor: V3.navy700,
        paddingHorizontal: V3Layout.pad,
        // 캐릭터·말풍선이 들어오는 홈에서 18 은 밴드 아래에 붙어 보였다.
        // 12px 격자로 네 칸.
        paddingBottom: 48,
        borderBottomLeftRadius: R.band,
        borderBottomRightRadius: R.band,
    },
    topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    side: { width: 40, justifyContent: 'center' },
    sideRight: { alignItems: 'flex-end' },
    dot: {
        position: 'absolute',
        top: 1,
        right: 1,
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: V3.red,
        borderWidth: 1.5,
        borderColor: V3.navy700,
    },

    body: { flexDirection: 'row', alignItems: 'flex-end', gap: 12, marginTop: 14 },
    textCol: { flex: 1 },
    eyebrow: { ...Type.pixel, color: V3.onNavyDim },
    display: { ...Type.display, color: V3.onNavy },
    title: { ...Type.title, color: V3.onNavy },
    subtitle: { ...Type.body, color: V3.onNavyDim, marginTop: 6 },
});
