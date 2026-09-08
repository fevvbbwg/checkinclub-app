import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import GlassView from '@components/common/GlassView';
import PixelIcon from '@components/pixel/PixelIcon';
import QuickCheckInSheet from '@components/common/QuickCheckInSheet';
import { Type, V3, V3Glass, V3Layout, V3Shadow } from '@/constants/v3';

export type NavTab = 'home' | 'crew' | 'checkin' | 'ai' | 'profile' | 'dashboard';

const TABS = [
    { key: 'home', label: '홈', icon: 'home', go: () => router.replace('/main/MainScreen' as any) },
    { key: 'crew', label: '크루', icon: 'people', go: () => router.replace('/crew/FindCrewScreen' as any) },
    { key: 'checkin', label: '', icon: 'flagTall', center: true },
    { key: 'ai', label: 'AI 코치', icon: 'robot', go: () => router.replace('/aiChat/AIChattingScreen' as any) },
    { key: 'profile', label: '프로필', icon: 'profile', go: () => router.replace('/profile/ProfileScreen' as any) },
] as const;

/** 화면 하단 고정 바 + 중앙에 솟은 레드 체크인 버튼. */
export default function BottomNav({ currentTab }: { currentTab: NavTab }) {
    const insets = useSafeAreaInsets();
    const [quickVisible, setQuickVisible] = useState(false);

    return (
        <>
            <View style={styles.wrap} pointerEvents="box-none">
                <GlassView
                    intensity={V3Glass.light.intensity}
                    style={[
                        styles.bar,
                        { backgroundColor: V3Glass.light.fill, paddingBottom: Math.max(insets.bottom, 8) },
                        V3Shadow.nav,
                    ]}
                >
                    {TABS.map((tab) => {
                        if ('center' in tab && tab.center) {
                            return <View key={tab.key} style={styles.centerSlot} />;
                        }
                        const on = currentTab === tab.key;
                        return (
                            <TouchableOpacity
                                key={tab.key}
                                style={styles.tab}
                                onPress={'go' in tab ? tab.go : undefined}
                                activeOpacity={0.7}
                            >
                                <PixelIcon name={tab.icon} size={22} tint={on ? V3.navy700 : V3.ink4} />
                                <Text style={[styles.label, { color: on ? V3.navy700 : V3.ink4 }]}>{tab.label}</Text>
                            </TouchableOpacity>
                        );
                    })}
                </GlassView>

                <TouchableOpacity
                    style={[styles.fab, { bottom: Math.max(insets.bottom, 8) + 22 }, V3Shadow.red]}
                    onPress={() => setQuickVisible(true)}
                    activeOpacity={0.88}
                >
                    <PixelIcon name="flagTall" size={24} tint={V3.onNavy} />
                </TouchableOpacity>
            </View>

            <QuickCheckInSheet visible={quickVisible} onClose={() => setQuickVisible(false)} />
        </>
    );
}

const styles = StyleSheet.create({
    wrap: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center', paddingTop: 30, zIndex: 30 },
    bar: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'stretch',
        paddingTop: 10,
        borderTopWidth: 1,
        borderTopColor: V3Glass.light.border,
    },
    tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 5, height: 44 },
    label: { ...Type.pixel },
    centerSlot: { width: V3Layout.navFab + 12 },
    fab: {
        position: 'absolute',
        width: V3Layout.navFab,
        height: V3Layout.navFab,
        borderRadius: V3Layout.navFab / 2,
        backgroundColor: V3.red,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 3,
        borderColor: V3.bg,
    },
});
