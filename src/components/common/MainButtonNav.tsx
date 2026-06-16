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
    const [quickCheckInVisible, setQuickCheckInVisible] = useState(false);

    return (
        <>
            <View style={styles.wrapper}>
                <View style={[styles.container, theme.shadows.modal]}>
                    {TABS.map((tab) => {
                        const isActive = currentTab === tab.key;
                        const isCenter = 'isCenterAction' in tab && tab.isCenterAction;

                        if (isCenter) {
                            return (
                                <View key={tab.key} style={styles.centerWrapper}>
                                    <TouchableOpacity
                                        style={[styles.centerBtn, { backgroundColor: C.primary }, theme.shadows.redStrong]}
                                        onPress={() => setQuickCheckInVisible(true)}
                                        activeOpacity={0.85}
                                    >
                                        <PixelIcon name="flag" size={26} tint="#ffffff" />
                                    </TouchableOpacity>
                                    <Text style={[styles.centerLabel, { color: C.text400 }]}>{tab.label}</Text>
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
                                {isActive && <View style={[styles.activeBg, { backgroundColor: C.primaryGlow }]} />}
                                <View style={!isActive && styles.iconInactive}>
                                    <PixelIcon name={tab.icon} size={24} />
                                </View>
                                <Text style={[styles.label, { color: isActive ? C.primary : C.text400 }, isActive && styles.labelActive]}>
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
        borderRadius: 28,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.95)',
        backgroundColor: 'rgba(255,255,255,0.92)',
        paddingVertical: 10,
        paddingHorizontal: 8,
        alignItems: 'center',
    },
    tab: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 8,
        gap: 4,
        borderRadius: 16,
        overflow: 'hidden',
    },
    activeBg: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        borderRadius: 16,
    },
    iconInactive: { opacity: 0.45 },
    label: {
        fontSize: 10,
        fontFamily: 'SUIT-Medium',
    },
    labelActive: {
        fontFamily: 'SUIT-Bold',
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
        marginBottom: 2,
        borderWidth: 3,
        borderColor: '#ffffff',
    },
    centerLabel: {
        fontSize: 10,
        fontFamily: 'SUIT-Medium',
    },
});
