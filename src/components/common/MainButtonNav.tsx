import React, { useState } from 'react';
import {
    Platform,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';
import { Radius, Spacing } from '@/constants/theme';
import QuickCheckInSheet from '@/components/common/QuickCheckInSheet';

interface BottomNavProps {
    currentTab: 'home' | 'crew' | 'checkin' | 'ai' | 'profile' | 'dashboard';
}

const TABS = [
    {
        key: 'home',
        label: '홈',
        icon: 'home-outline' as const,
        iconActive: 'home' as const,
        onPress: () => router.replace('/main/MainScreen'),
    },
    {
        key: 'crew',
        label: '크루',
        icon: 'people-outline' as const,
        iconActive: 'people' as const,
        onPress: () => router.replace('/crew/FindCrewScreen'),
    },
    {
        key: 'checkin',
        label: '체크인',
        icon: 'flash-outline' as const,
        iconActive: 'flash' as const,
        isCenterAction: true,
    },
    {
        key: 'ai',
        label: 'AI 코치',
        icon: 'sparkles-outline' as const,
        iconActive: 'sparkles' as const,
        onPress: () => router.replace('/aiChat/AIChattingScreen'),
    },
    {
        key: 'profile',
        label: '프로필',
        icon: 'person-outline' as const,
        iconActive: 'person' as const,
        onPress: () => router.replace('/profile/ProfileScreen'),
    },
] as const;

export default function MainBottomNav({ currentTab }: BottomNavProps) {
    const { theme } = useTheme();
    const C = theme.colors;
    const [quickCheckInVisible, setQuickCheckInVisible] = useState(false);

    return (
        <>
            <View style={styles.wrapper}>
                <View style={[
                    styles.container,
                    {
                        backgroundColor: C.bg300,
                        borderColor: C.border100,
                        ...theme.shadows.modal,
                    },
                ]}>
                    {TABS.map((tab) => {
                        const isActive = currentTab === tab.key;
                        const isCenter = 'isCenterAction' in tab && tab.isCenterAction;

                        if (isCenter) {
                            return (
                                <View key={tab.key} style={styles.centerWrapper}>
                                    <TouchableOpacity
                                        style={[
                                            styles.centerBtn,
                                            {
                                                backgroundColor: C.primary,
                                                ...theme.shadows.redStrong,
                                            },
                                        ]}
                                        onPress={() => setQuickCheckInVisible(true)}
                                        activeOpacity={0.8}
                                    >
                                        <Ionicons
                                            name="flash"
                                            size={26}
                                            color="#ffffff"
                                        />
                                    </TouchableOpacity>
                                    <Text style={[
                                        styles.centerLabel,
                                        { color: C.text400 },
                                    ]}>
                                        {tab.label}
                                    </Text>
                                </View>
                            );
                        }

                        return (
                            <TouchableOpacity
                                key={tab.key}
                                style={styles.tab}
                                onPress={'onPress' in tab ? tab.onPress : undefined}
                                activeOpacity={0.7}
                            >
                                {isActive && (
                                    <View style={[
                                        styles.activeBackground,
                                        { backgroundColor: C.primaryGlow },
                                    ]} />
                                )}
                                <Ionicons
                                    name={isActive ? tab.iconActive : tab.icon}
                                    size={22}
                                    color={isActive ? C.primary : C.text400}
                                />
                                <Text style={[
                                    styles.label,
                                    { color: isActive ? C.primary : C.text400 },
                                    isActive && { fontWeight: '700' },
                                ]}>
                                    {tab.label}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </View>
            </View>

            <QuickCheckInSheet
                visible={quickCheckInVisible}
                onClose={() => setQuickCheckInVisible(false)}
            />
        </>
    );
}

const styles = StyleSheet.create({
    wrapper: {
        position: 'absolute',
        bottom: Platform.OS === 'ios' ? 24 : 16,
        left: Spacing.xl,
        right: Spacing.xl,
    },
    container: {
        flexDirection: 'row',
        borderRadius: Radius.xxl,
        borderWidth: 1,
        paddingVertical: Spacing.md,
        paddingHorizontal: Spacing.sm,
        alignItems: 'center',
    },
    tab: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: Spacing.sm,
        gap: Spacing.xs,
        borderRadius: Radius.lg,
        overflow: 'hidden',
    },
    activeBackground: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        borderRadius: Radius.lg,
    },
    label: {
        fontSize: 10,
        fontWeight: '600',
    },
    centerWrapper: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: -28,
    },
    centerBtn: {
        width: 56,
        height: 56,
        borderRadius: 28,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: Spacing.xs,
    },
    centerLabel: {
        fontSize: 10,
        fontWeight: '600',
    },
});
