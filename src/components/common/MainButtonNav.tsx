import React, { useState } from 'react';
import {
    Platform,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { Spacing } from '@/constants/theme';
import PixelIcon from '@components/pixel/PixelIcon';
import QuickCheckInSheet from '@/components/common/QuickCheckInSheet';
import GlassView from '@components/common/GlassView';

interface BottomNavProps {
    currentTab: 'home' | 'crew' | 'checkin' | 'ai' | 'profile' | 'dashboard';
}

const TABS = [
    { key: 'home', label: '홈', icon: 'home', onPress: () => router.replace('/main/MainScreen') },
    { key: 'crew', label: '크루', icon: 'people', onPress: () => router.replace('/crew/FindCrewScreen') },
    { key: 'checkin', label: '체크인', icon: 'flag', isCenterAction: true },
    { key: 'ai', label: 'AI 코치', icon: 'robot', onPress: () => router.replace('/aiChat/AIChattingScreen') },
    { key: 'profile', label: '프로필', icon: 'profile', onPress: () => router.replace('/profile/ProfileScreen') },
] as const;


export default function MainBottomNav({ currentTab }: BottomNavProps) {
    const { theme } = useTheme();
    const C = theme.colors;
    const ACCENT = C.primary;
    const MUTED = C.text400;
    const [quickCheckInVisible, setQuickCheckInVisible] = useState(false);

    return (
        <>
            <View style={styles.wrapper}>
                <GlassView intensity={22} style={[styles.container, { backgroundColor: C.bg300, borderColor: C.border100 }, theme.shadows.modal]}>
                    {TABS.map((tab) => {
                        const isActive = currentTab === tab.key;
                        const isCenter = 'isCenterAction' in tab && tab.isCenterAction;

                        if (isCenter) {
                            return (
                                <View key={tab.key} style={styles.centerSlot}>
                                    <TouchableOpacity
                                        style={[styles.centerBtn, { backgroundColor: C.primary, shadowColor: C.primary }]}
                                        onPress={() => setQuickCheckInVisible(true)}
                                        activeOpacity={0.85}
                                    >
                                        <PixelIcon name="flagTall" size={21} tint="#FFFFFF" />
                                    </TouchableOpacity>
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
                                <PixelIcon name={tab.icon} size={24} tint={isActive ? ACCENT : MUTED} />
                                <Text style={[styles.label, { color: isActive ? ACCENT : MUTED }]}>
                                    {tab.label}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </GlassView>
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
        alignItems: 'center',
        borderRadius: 26,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.70)',
        backgroundColor: 'rgba(255, 254, 250, 0.13)',
        paddingVertical: 8,
        paddingHorizontal: 6,
    },
    tab: {
        flex: 1,
        height: 50,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 5,
    },
    label: {
        fontSize: 12,
        fontFamily: 'Mona',
    },
    centerSlot: {
        width: 56,
        alignItems: 'center',
        justifyContent: 'center',
    },
    centerBtn: {
        width: 48,
        height: 48,
        borderRadius: 24,
        alignItems: 'center',
        justifyContent: 'center',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.4,
        shadowRadius: 18,
        elevation: 6,
    },
});
